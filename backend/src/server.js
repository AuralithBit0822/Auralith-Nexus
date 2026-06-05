require("dotenv").config()

const express = require("express")
const cors = require("cors")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcryptjs")
const { z } = require("zod")
const { createPool, migrate } = require("./db")
const { PISAdapter, PISUnavailableError } = require("./pis")
const fs = require("fs")
const path = require("path")

const PORT = Number(process.env.PORT || 8787)
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret"
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5173"

const pis = PISAdapter.create(process.env)

const UPLOADS_DIR = path.join(__dirname, "..", "uploads")
fs.mkdirSync(UPLOADS_DIR, { recursive: true })

const ROLES = { CITIZEN: "citizen", ADMIN: "admin", OFFICER: "officer", HEAD: "head", SA: "sysadmin" }
const DEPARTMENTS = ["finance", "co-operative", "education"]

const ST = {
  SUBMITTED: "Pesh Gariyeko",
  INCOMPLETE: "Adhuro",
  REGISTERED: "Darta Bhayeko",
  FORWARDED_O: "Pathayeko",
  UNDER_REVIEW: "Samikshyadhin",
  RETURNED_FROM_OFFICER: "Adhikrit bata Pharkayeko",
  RETURNED_FROM_HEAD: "Head bata Pharkayeko",
  RETURNED_FROM_ADMIN: "Admin bata Citizen ma Pharkayeko",
  RETURNED: "Citizen ma Pharkayeko",
  FORWARDED_H: "Head ko lagi Pathayeko",
  APPROVED: "Swikrit",
  REJECTED: "Aswikrit",
}

const pool = createPool()
migrate(pool).catch((e) => {
  console.error("DB migrate failed", e)
  process.exit(1)
})

const app = express()
app.use(express.json({ limit: "50mb" }))
const allowedOrigins = ["http://localhost:5173", "http://localhost:5174", FRONTEND_ORIGIN];
app.use(cors({
  origin: function(origin, callback) {
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true
}))

function nowIso() {
  return new Date().toISOString()
}

function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, deptId: user.deptId || null, department: user.department || null },
    JWT_SECRET,
    { expiresIn: user.role === ROLES.CITIZEN ? "24h" : "30m" },
  )
}

function authRequired(req, res, next) {
  const h = req.headers.authorization || ""
  const m = h.match(/^Bearer\s+(.+)$/i)
  if (!m) return res.status(401).json({ error: "Missing bearer token" })
  try {
    const payload = jwt.verify(m[1], JWT_SECRET)
    req.auth = payload
    return next()
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" })
  }
}

async function loadUser(userId) {
  const r = await pool.query("SELECT * FROM users WHERE id = $1", [userId])
  return r.rows[0] || null
}

async function loadApp(appId) {
  const r = await pool.query("SELECT * FROM applications WHERE id = $1", [appId])
  const row = r.rows[0]
  if (!row) return null
  return { ...row, data: row.data_json }
}

async function saveApp(appId, newData, newStatus) {
  await pool.query(
    "UPDATE applications SET status = $1, data_json = $2::jsonb WHERE id = $3",
    [newStatus, JSON.stringify(newData), appId],
  )
}

async function addAudit({ appId, actor, action, oldStatus, newStatus, meta }) {
  await pool.query(
    `
      INSERT INTO audit_logs
        (app_id, actor_id, actor_name, actor_role, action, timestamp, old_status, new_status, meta_json)
      VALUES
        ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb)
    `,
    [
      appId,
      actor.id,
      actor.name,
      actor.role,
      action,
      nowIso(),
      oldStatus || null,
      newStatus || null,
      meta ? JSON.stringify(meta) : null,
    ],
  )
}

app.get("/health", (req, res) => res.json({ ok: true }))

app.post("/auth/login", async (req, res) => {
  const schema = z.object({
    role: z.enum([ROLES.CITIZEN, ROLES.ADMIN, ROLES.OFFICER, ROLES.HEAD, ROLES.SA]),
    cred: z.string().min(1),
    pass: z.string().optional().default(""),
    province: z.string().optional().default(""),
    district: z.string().optional().default(""),
    municipality: z.string().optional().default(""),
    ward: z.string().optional().default(""),
    department: z.string().optional().default(""),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: "Invalid payload" })

  const { role, cred, pass, province, district, municipality, ward, department } = parsed.data

  console.log("Login attempt:", { role, cred, pass, province, district, municipality, ward });
  let user
  if (role === ROLES.CITIZEN) {
    user = (await pool.query("SELECT * FROM users WHERE role = $1 AND phone = $2", [role, cred])).rows[0]
    if (!user) { console.log("User not found for citizen role"); return res.status(401).json({ error: "Invalid credentials" }) }
    if (user.active === false) return res.status(403).json({ error: "Account deactivated. Contact system admin." })
    if (!pass || pass !== user.otp_code) { console.log("OTP mismatch"); return res.status(401).json({ error: "Invalid credentials" }) }
  } else if (role === ROLES.SA) {
    user = (await pool.query("SELECT * FROM users WHERE role = $1 AND id = $2", [role, cred])).rows[0]
    if (!user) { console.log("User not found for sysadmin role"); return res.status(401).json({ error: "Invalid credentials" }) }
    if (user.active === false) return res.status(403).json({ error: "Account deactivated. Contact system admin." })
    if (!user.password_hash) { console.log("No password hash for user"); return res.status(401).json({ error: "Invalid credentials" }) }
    const ok = await bcrypt.compare(pass, user.password_hash)
    if (!ok) { console.log("Password mismatch"); return res.status(401).json({ error: "Invalid credentials" }) }
  } else {
    let pisResult
    try {
      pisResult = await pis.verifyCredentials(cred, pass)
    } catch (e) {
      if (e instanceof PISUnavailableError) {
        console.log("PIS unavailable for staff login:", e.message)
        return res.status(e.statusCode).json({ error: e.message })
      }
      console.log("PIS error:", e.message)
      return res.status(503).json({ error: "PIS authentication service unavailable. Contact system administrator." })
    }
    if (!pisResult) { console.log("PIS auth failed for staff:", { role, cred }); return res.status(401).json({ error: "Invalid credentials" }) }
    const pisProfile = pisResult.profile
    const now = new Date().toISOString()
    user = (await pool.query("SELECT * FROM users WHERE role = $1 AND id = $2", [role, cred])).rows[0] || null
    if (user && user.active === false) return res.status(403).json({ error: "Account deactivated. Contact system admin." })
    if (user) {
      await pool.query(
        "UPDATE users SET name = $1, name_np = $2, username = $3, designation = $4, department = $5, dept_id = $6, dept = $7, province = $8, district = $9, municipality = $10, ward = $11, pis_synced_at = $12 WHERE id = $13",
        [pisProfile.name, pisProfile.nameNp || null, pisProfile.username || null, pisProfile.designation || null, pisProfile.department || null, pisProfile.deptId || null, pisProfile.dept || null, pisProfile.province || null, pisProfile.district || null, pisProfile.municipality || null, pisProfile.ward || null, now, user.id],
      )
    } else {
      const result = await pool.query(
        "INSERT INTO users (id, role, name, name_np, username, designation, department, dept_id, dept, province, district, municipality, ward, pis_synced_at, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *",
        [cred, role, pisProfile.name, pisProfile.nameNp || null, pisProfile.username || null, pisProfile.designation || null, pisProfile.department || null, pisProfile.deptId || null, pisProfile.dept || null, pisProfile.province || null, pisProfile.district || null, pisProfile.municipality || null, pisProfile.ward || null, now, now],
      )
      user = result.rows[0]
    }
    console.log("PIS login successful for:", cred)
  }
  console.log("Login successful for:", user.id);

  const selectedDeptId = `LOCAL-${district}-${municipality}-${ward || "0"}`
  const selectedDept = ward
    ? `${municipality} Ward ${ward} Office, ${district}`
    : `${municipality} Office, ${district}`

  const selectedDepartment = department || user.department || null

  await pool.query(
    "UPDATE users SET dept_id = $1, dept = $2, province = $3, district = $4, municipality = $5, ward = $6, department = $7 WHERE id = $8",
    [selectedDeptId, selectedDept, province, district, municipality, ward, selectedDepartment, user.id],
  )

  const loginUser = {
    id: user.id,
    role: user.role,
    name: user.name,
    name_np: user.name_np,
    phone: user.phone,
    deptId: selectedDeptId,
    dept: selectedDept,
    department: selectedDepartment,
    designation: user.designation,
    province, district, municipality, ward,
    pisSyncedAt: user.pis_synced_at || null,
  }

  const token = signToken(loginUser)
  return res.json({
    token,
    user: loginUser,
  })
})

app.post("/user/settings", authRequired, async (req, res) => {
  const { sub: userId } = req.auth
  const { username, oldPassword, newPassword } = req.body

  if (username !== undefined) {
    await pool.query("UPDATE users SET username = $1 WHERE id = $2", [username, userId])
  }
  if (newPassword) {
    if (!oldPassword) return res.status(400).json({ error: "Current password is required to set a new password." })
    const user = await loadUser(userId)
    if (!user || !user.password_hash) return res.status(400).json({ error: "No password set for this account." })
    const ok = await bcrypt.compare(oldPassword, user.password_hash)
    if (!ok) return res.status(401).json({ error: "Current password is incorrect." })
    const hash = await bcrypt.hash(newPassword, 10)
    await pool.query("UPDATE users SET password_hash = $1 WHERE id = $2", [hash, userId])
  }

  return res.json({ ok: true })
})

app.get("/apps", authRequired, async (req, res) => {
  const { sub: userId, role, deptId } = req.auth
  if (role === ROLES.CITIZEN) {
    const rows = (await pool.query("SELECT data_json FROM applications WHERE citizen_id = $1 ORDER BY id", [userId])).rows
    return res.json(rows.map(r => r.data_json))
  }
  if (role === ROLES.SA) {
    const rows = (await pool.query("SELECT data_json FROM applications ORDER BY id")).rows
    return res.json(rows.map(r => r.data_json))
  }
  if (role === ROLES.ADMIN) {
    const rows = (await pool.query("SELECT data_json FROM applications WHERE dept_id = $1 ORDER BY id", [deptId])).rows
    return res.json(rows.map(r => r.data_json))
  }
  if (role === ROLES.OFFICER) {
    const { department } = req.auth
    if (department) {
      const rows = (await pool.query(
        "SELECT data_json FROM applications WHERE dept_id = $1 AND (data_json->'assignedDepartments' ? $2 OR data_json->>'assignedDepartment' = $2) ORDER BY id",
        [deptId, department]
      )).rows
      return res.json(rows.map(r => r.data_json))
    }
    const rows = (await pool.query("SELECT data_json FROM applications WHERE dept_id = $1 ORDER BY id", [deptId])).rows
    return res.json(rows.map(r => r.data_json))
  }
  const rows = (await pool.query("SELECT data_json FROM applications WHERE dept_id = $1 ORDER BY id", [deptId])).rows
  return res.json(rows.map(r => r.data_json))
})

app.get("/apps/:id", authRequired, async (req, res) => {
  const appId = req.params.id
  const row = await loadApp(appId)
  if (!row) return res.status(404).json({ error: "Not found" })

  const { sub: userId, role, deptId, department } = req.auth
  if (role === ROLES.CITIZEN && row.citizen_id !== userId) return res.status(403).json({ error: "Forbidden" })
  if ([ROLES.ADMIN, ROLES.OFFICER, ROLES.HEAD].includes(role) && row.dept_id !== deptId) return res.status(403).json({ error: "Forbidden" })
  if (role === ROLES.OFFICER && department && !(row.data?.assignedDepartments || [row.data?.assignedDepartment]).includes(department)) return res.status(403).json({ error: "Forbidden" })

  return res.json(row.data)
})

app.post("/apps", authRequired, async (req, res) => {
  const { sub: userId, role } = req.auth
  if (role !== ROLES.CITIZEN) return res.status(403).json({ error: "Forbidden" })

  const schema = z.object({
    serviceId: z.string().min(1),
    service: z.string().min(1),
    subject: z.string().min(1),
    tier: z.string().min(1),
    province: z.string().min(1),
    district: z.string().min(1),
    municipality: z.string().min(1),
    officeName: z.string().min(1),
    ward: z.string().optional().default(""),
    citizenshipNo: z.string().optional().default(""),
    fatherName: z.string().optional().default(""),
    motherName: z.string().optional().default(""),
    grandfatherName: z.string().optional().default(""),
    citizenName: z.string().optional(),
    firstName: z.string().min(1),
    middleName: z.string().optional().default(""),
    lastName: z.string().min(1),
    dob: z.string().min(1),
    dobAd: z.string().optional().default(""),
    gender: z.string().min(1),
    docs: z.array(z.object({ name: z.string(), size: z.string(), url: z.string().optional() })).max(10).default([]),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: "Invalid payload", details: parsed.error.errors.map(e => `${e.path.join(".")}: ${e.message}`) })

  const citizen = await loadUser(userId)
  if (!citizen) return res.status(401).json({ error: "Invalid user" })

  const seq = Number((await pool.query("SELECT COUNT(1) AS c FROM applications")).rows[0]?.c || 0) + 1
  const wardMatch = parsed.data.officeName.match(/Ward\s+(\d+)/i)
  const extractedWard = wardMatch ? wardMatch[1] : "0"
  const localDeptId = `LOCAL-${parsed.data.district}-${parsed.data.municipality}-${extractedWard}`
  const localDeptName = parsed.data.officeName
  const prefix = parsed.data.municipality ? parsed.data.municipality.substring(0,3).toUpperCase() : "APP"
  const id = `${prefix}-2081-${String(seq).padStart(6, "0")}`

  const submittedDate = new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
  const newApp = {
    id,
    seq,
    citizenId: citizen.id,
    citizenName: parsed.data.citizenName || citizen.name,
    citizenPhone: citizen.phone,
    service: parsed.data.service,
    serviceId: parsed.data.serviceId,
    department: localDeptName,
    deptId: localDeptId,
    status: ST.SUBMITTED,
    submittedDate,
    tier: parsed.data.tier,
    province: parsed.data.province,
    district: parsed.data.district,
    municipality: parsed.data.municipality,
    ward: parsed.data.ward || "",
    officeName: parsed.data.officeName,
    firstName: parsed.data.firstName,
    middleName: parsed.data.middleName,
    lastName: parsed.data.lastName,
    citizenshipNo: parsed.data.citizenshipNo,
    fatherName: parsed.data.fatherName,
    motherName: parsed.data.motherName,
    grandfatherName: parsed.data.grandfatherName,
    dob: parsed.data.dob,
    dobAd: parsed.data.dobAd,
    gender: parsed.data.gender,
    subject: parsed.data.subject,
    docs: parsed.data.docs,
    timeline: [{ date: submittedDate, action: "Application submitted online", actor: citizen.name, role: "Citizen" }],
    remarks: [],
    adminNotes: "",
    officerNotes: "",
    headNotes: "",
  }

  await pool.query(
    `
      INSERT INTO applications (id, citizen_id, dept_id, status, submitted_date, data_json)
      VALUES ($1,$2,$3,$4,$5,$6::jsonb)
    `,
    [id, citizen.id, localDeptId, ST.SUBMITTED, submittedDate, JSON.stringify(newApp)],
  )

  await addAudit({ appId: id, actor: citizen, action: "citizen_submit", oldStatus: null, newStatus: ST.SUBMITTED, meta: { serviceId: parsed.data.serviceId } })
  return res.status(201).json(newApp)
})

app.post("/apps/:id/actions", authRequired, async (req, res) => {
  const appId = req.params.id
  const schema = z.object({
    action: z.enum(["admin_approve", "admin_register_forward", "admin_incomplete", "admin_forward", "admin_return_citizen", "admin_return_rejected", "admin_update", "admin_resubmit", "admin_finalize", "officer_action", "officer_return_admin", "head_approve", "head_reject", "head_return_officer", "citizen_resubmit", "citizen_update"]),
    data: z.any().default({}),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: "Invalid payload" })

  const actor = await loadUser(req.auth.sub)
  if (!actor) return res.status(401).json({ error: "Invalid user" })

  const current = await loadApp(appId)
  if (!current) return res.status(404).json({ error: "Not found" })

  const { action, data } = parsed.data

  if (actor.role !== ROLES.CITIZEN && actor.role !== ROLES.SA && req.auth.deptId && req.auth.deptId !== current.dept_id) return res.status(403).json({ error: "Forbidden" })
  if (actor.role === ROLES.OFFICER && req.auth.department && !(current.data?.assignedDepartments || [current.data?.assignedDepartment]).includes(req.auth.department)) return res.status(403).json({ error: "Forbidden" })
  if (actor.role === ROLES.CITIZEN && action !== "citizen_resubmit" && action !== "citizen_update") return res.status(403).json({ error: "Forbidden" })

  const appData = current.data
  const oldStatus = appData.status
  const nowDate = new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })

  let newStatus = oldStatus
  let timelineEvent = null
  let remarkToAdd = null

  if (action === "admin_approve") {
    if (actor.role !== ROLES.ADMIN || oldStatus !== ST.SUBMITTED) return res.status(409).json({ error: "Invalid transition" })
    if (!String(data.notes || "").trim()) return res.status(400).json({ error: "Admin notes required" })
    newStatus = ST.REGISTERED
    appData.adminNotes = data.notes
    remarkToAdd = { by: "Admin", text: data.notes }
    timelineEvent = { date: nowDate, action: "Documents verified and registered (Darta)", actor: actor.name, role: "Admin" }
  }
  else if (action === "admin_register_forward") {
    if (actor.role !== ROLES.ADMIN || oldStatus !== ST.SUBMITTED) return res.status(409).json({ error: "Invalid transition" })
    if (!String(data.notes || "").trim()) return res.status(400).json({ error: "Admin notes required" })
    const depts = Array.isArray(data.departments) ? data.departments : []
    if (!depts.length) return res.status(400).json({ error: "Select at least one department to forward" })
    if (depts.some(d => !DEPARTMENTS.includes(d))) return res.status(400).json({ error: "Invalid department(s)" })
    newStatus = ST.FORWARDED_O
    appData.adminNotes = data.notes
    appData.assignedDepartments = depts
    appData.assignedDepartment = depts[0]
    remarkToAdd = { by: "Admin", text: data.notes }
    const deptLabels = depts.join(", ")
    timelineEvent = { date: nowDate, action: `Documents verified, registered, and forwarded to ${deptLabels} departments`, actor: actor.name, role: "Admin" }
  }
  else if (action === "admin_incomplete") {
    if (actor.role !== ROLES.ADMIN || oldStatus !== ST.SUBMITTED) return res.status(409).json({ error: "Invalid transition" })
    if (!String(data.notes || "").trim()) return res.status(400).json({ error: "Missing documents required" })
    newStatus = ST.INCOMPLETE
    appData.adminNotes = data.notes
    appData.missingDocs = [data.notes]
    remarkToAdd = { by: "Admin", text: data.notes }
    timelineEvent = { date: nowDate, action: "Marked Incomplete — citizen notified", actor: actor.name, role: "Admin" }
  }
  else if (action === "admin_forward") {
    if (actor.role !== ROLES.ADMIN || oldStatus !== ST.REGISTERED) return res.status(409).json({ error: "Invalid transition" })
    const depts = Array.isArray(data.departments) ? data.departments : (data.department ? [data.department] : [])
    if (!depts.length || depts.some(d => !DEPARTMENTS.includes(d))) return res.status(400).json({ error: "Invalid department(s)" })
    newStatus = ST.FORWARDED_O
    appData.assignedDepartments = depts
    appData.assignedDepartment = depts[0]
    appData.assignedOfficer = data.assignedOfficer || "Assigned Officer"
    const deptLabels = depts.map(d => DEPARTMENTS.includes(d) ? d : d).join(", ")
    timelineEvent = { date: nowDate, action: `Forwarded to ${deptLabels} departments for Ruju`, actor: actor.name, role: "Admin" }
  }
  else if (action === "admin_return_citizen") {
    if (actor.role !== ROLES.ADMIN || ![ST.RETURNED_FROM_ADMIN, ST.RETURNED_FROM_OFFICER].includes(oldStatus)) return res.status(409).json({ error: "Invalid transition" })
    if (!String(data.notes || "").trim()) return res.status(400).json({ error: "Notes required" })
    newStatus = ST.RETURNED
    remarkToAdd = { by: "Admin (Returned to Citizen)", text: data.notes }
    timelineEvent = { date: nowDate, action: "Returned to Citizen for correction — error/issue found by Officer/Head", actor: actor.name, role: "Admin" }
  }
  else if (action === "officer_action") {
    if (actor.role !== ROLES.OFFICER || ![ST.FORWARDED_O, ST.UNDER_REVIEW].includes(oldStatus)) return res.status(409).json({ error: "Invalid transition" })
    const outcome = String(data.outcome || "")
    const remark = String(data.remark || "")
    if (!remark.trim() || !outcome) return res.status(400).json({ error: "Remark and outcome required" })

    appData.officerNotes = remark
    remarkToAdd = { by: "Officer (Tipanni)", text: remark }
    if (outcome === "forward") {
      newStatus = ST.FORWARDED_H
      timelineEvent = { date: nowDate, action: "Ruju complete — forwarded to Head Officer", actor: actor.name, role: "Officer" }
    } else if (outcome === "return_admin") {
      newStatus = ST.RETURNED_FROM_OFFICER
      appData.returnedByOfficer = true
      timelineEvent = { date: nowDate, action: "Returned to Admin for correction — error/mistake found", actor: actor.name, role: "Officer" }
    } else {
      return res.status(400).json({ error: "Invalid outcome" })
    }
  }
  else if (action === "officer_return_admin") {
    if (actor.role !== ROLES.OFFICER || oldStatus !== ST.RETURNED_FROM_HEAD) return res.status(409).json({ error: "Invalid transition" })
    if (!String(data.notes || "").trim()) return res.status(400).json({ error: "Notes required" })
    newStatus = ST.RETURNED_FROM_ADMIN
    appData.returnedByHead = true
    remarkToAdd = { by: "Officer (Returned to Admin)", text: data.notes }
    timelineEvent = { date: nowDate, action: "Returned to Admin for correction — error found by Head Officer", actor: actor.name, role: "Officer" }
  }
  else if (action === "head_approve") {
    if (actor.role !== ROLES.HEAD || oldStatus !== ST.FORWARDED_H) return res.status(409).json({ error: "Invalid transition" })
    const reason = String(data.reason || "")
    if (!reason.trim()) return res.status(400).json({ error: "Remarks required" })
    newStatus = ST.APPROVED
    appData.headNotes = reason
    appData.approvalDate = nowDate
    appData.approvedBy = actor.name
    appData.finalDocument = ""
    remarkToAdd = { by: "Head Officer", text: reason }
    timelineEvent = { date: nowDate, action: "APPROVED (Swikrit) — Awaiting final document upload by Computer Operator", actor: actor.name, role: "Head Officer" }
  }
  else if (action === "head_reject") {
    if (actor.role !== ROLES.HEAD || oldStatus !== ST.FORWARDED_H) return res.status(409).json({ error: "Invalid transition" })
    const reason = String(data.reason || "")
    if (!reason.trim()) return res.status(400).json({ error: "Rejection reason required" })
    newStatus = ST.REJECTED
    appData.headNotes = reason
    appData.rejectionReason = reason
    appData.rejectedBy = actor.name
    appData.rejectionDate = nowDate
    remarkToAdd = { by: "Head Officer (Rejected)", text: reason }
    timelineEvent = { date: nowDate, action: "REJECTED (Aswikrit) — Application rejected", actor: actor.name, role: "Head Officer" }
  }
  else if (action === "head_return_officer") {
    if (actor.role !== ROLES.HEAD || oldStatus !== ST.FORWARDED_H) return res.status(409).json({ error: "Invalid transition" })
    const reason = String(data.reason || "")
    if (!reason.trim()) return res.status(400).json({ error: "Rejection reason required" })
    newStatus = ST.RETURNED_FROM_HEAD
    appData.headNotes = reason
    appData.returnedToOfficer = true
    remarkToAdd = { by: "Head Officer (Returned to Officer)", text: reason }
    timelineEvent = { date: nowDate, action: "Returned to Officer for correction — error/mistake found", actor: actor.name, role: "Head Officer" }
  }
  else if (action === "admin_finalize") {
    if (actor.role !== ROLES.ADMIN || oldStatus !== ST.APPROVED) return res.status(409).json({ error: "Invalid transition" })
    const docs = appData.finalDocuments || []
    if (docs.length === 0) return res.status(400).json({ error: "Upload at least one final document before sending" })
    appData.finalDocsSent = true
    appData.finalizedDate = nowDate
    remarkToAdd = { by: "Computer Operator (Finalized)", text: "Final documents sent to citizen" }
    timelineEvent = { date: nowDate, action: "Final documents sent to citizen by Computer Operator", actor: actor.name, role: "Admin" }
  }
  else if (action === "admin_return_rejected") {
    if (actor.role !== ROLES.ADMIN || oldStatus !== ST.REJECTED) return res.status(409).json({ error: "Invalid transition" })
    if (!String(data.notes || "").trim()) return res.status(400).json({ error: "Notes required" })
    newStatus = ST.RETURNED
    appData.rejectionReason = ""
    remarkToAdd = { by: "Admin (Returned from Rejection)", text: data.notes }
    timelineEvent = { date: nowDate, action: "Rejected application returned to Citizen for correction", actor: actor.name, role: "Admin" }
  }
  else if (action === "admin_update") {
    if (![ROLES.ADMIN, ROLES.OFFICER, ROLES.HEAD, ROLES.SA].includes(actor.role)) return res.status(409).json({ error: "Only staff can update" })
    if (oldStatus === ST.APPROVED) return res.status(409).json({ error: "Cannot update an approved application" })
    if (!data.updatedData || typeof data.updatedData !== "object") return res.status(400).json({ error: "updatedData required" })
    const allowed = ["firstName","middleName","lastName","dob","dobAd","gender","citizenshipNo","fatherName","motherName","grandfatherName","subject","province","district","municipality","ward","officeName","docs","serviceId","service","tier"]
    for (const k of allowed) {
      if (data.updatedData[k] !== undefined) appData[k] = data.updatedData[k]
    }
    if (data.updatedData.officeName) {
      const wardMatch = data.updatedData.officeName.match(/Ward\s+(\d+)/i)
      const extractedWard = wardMatch ? wardMatch[1] : "0"
      appData.deptId = `LOCAL-${data.updatedData.district || appData.district}-${data.updatedData.municipality || appData.municipality}-${extractedWard}`
      appData.department = data.updatedData.officeName
    }
    const roleLabel = actor.role === ROLES.ADMIN ? "Admin" : actor.role === ROLES.OFFICER ? "Officer" : actor.role === ROLES.HEAD ? "Head" : "SysAdmin"
    remarkToAdd = { by: `${roleLabel} (Data Edit)`, text: "Application data updated" }
    timelineEvent = { date: nowDate, action: `Application data edited by ${roleLabel}`, actor: actor.name, role: roleLabel }
  }
  else if (action === "admin_resubmit") {
    if (![ROLES.ADMIN, ROLES.OFFICER, ROLES.HEAD, ROLES.SA].includes(actor.role)) return res.status(409).json({ error: "Only staff can resubmit" })
    if (oldStatus === ST.APPROVED) return res.status(409).json({ error: "Cannot resubmit an approved application" })
    const forwardDepts = Array.isArray(data.departments) ? data.departments : (appData.assignedDepartments || (appData.assignedDepartment ? [appData.assignedDepartment] : []))
    if (!forwardDepts.length) return res.status(400).json({ error: "No departments to forward to. Assign departments first." })
    newStatus = ST.FORWARDED_O
    appData.assignedDepartments = forwardDepts
    appData.assignedDepartment = forwardDepts[0]
    appData.rejectionReason = ""
    appData.rejectedBy = ""
    appData.rejectionDate = ""
    if (data.updatedData) {
      const allowed = ["firstName","middleName","lastName","dob","dobAd","gender","citizenshipNo","fatherName","motherName","grandfatherName","subject","province","district","municipality","ward","officeName","docs","serviceId","service","tier"]
      for (const k of allowed) {
        if (data.updatedData[k] !== undefined) appData[k] = data.updatedData[k]
      }
      if (data.updatedData.officeName) {
        const wardMatch = data.updatedData.officeName.match(/Ward\s+(\d+)/i)
        const extractedWard = wardMatch ? wardMatch[1] : "0"
        appData.deptId = `LOCAL-${data.updatedData.district || appData.district}-${data.updatedData.municipality || appData.municipality}-${extractedWard}`
        appData.department = data.updatedData.officeName
      }
    }
    const roleLabel = actor.role === ROLES.ADMIN ? "Admin" : actor.role === ROLES.OFFICER ? "Officer" : actor.role === ROLES.HEAD ? "Head" : "SysAdmin"
    const deptLabels = forwardDepts.join(", ")
    remarkToAdd = { by: `${roleLabel} (Resubmit & Forward)`, text: `Application edited and forwarded to ${deptLabels}` }
    timelineEvent = { date: nowDate, action: `Application edited and forwarded to ${deptLabels} by ${roleLabel}`, actor: actor.name, role: roleLabel }
  }
  else if (action === "citizen_resubmit") {
    if (actor.role !== ROLES.CITIZEN) return res.status(409).json({ error: "Only citizens can resubmit" })
    if (oldStatus === ST.APPROVED) return res.status(409).json({ error: "Cannot resubmit an approved application" })
    newStatus = ST.SUBMITTED
    appData.rejectionReason = ""
    appData.rejectedBy = ""
    appData.rejectionDate = ""
    if (data.updatedData) {
      const allowed = ["firstName","middleName","lastName","dob","dobAd","gender","citizenshipNo","fatherName","motherName","grandfatherName","subject","province","district","municipality","ward","officeName","docs","serviceId","service","tier"]
      for (const k of allowed) {
        if (data.updatedData[k] !== undefined) appData[k] = data.updatedData[k]
      }
      if (data.updatedData.officeName) {
        const wardMatch = data.updatedData.officeName.match(/Ward\s+(\d+)/i)
        const extractedWard = wardMatch ? wardMatch[1] : "0"
        appData.deptId = `LOCAL-${data.updatedData.district || appData.district}-${data.updatedData.municipality || appData.municipality}-${extractedWard}`
        appData.department = data.updatedData.officeName
      }
      appData.submittedDate = new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
    }
    timelineEvent = { date: nowDate, action: "Application resubmitted after correction", actor: actor.name, role: "Citizen" }
  }
  else if (action === "citizen_update") {
    if (actor.role !== ROLES.CITIZEN) return res.status(409).json({ error: "Only citizens can update" })
    if (oldStatus === ST.APPROVED) return res.status(409).json({ error: "Cannot update an approved application" })
    if (!data.updatedData || typeof data.updatedData !== "object") return res.status(400).json({ error: "updatedData required" })
    const allowed = ["firstName","middleName","lastName","dob","dobAd","gender","citizenshipNo","fatherName","motherName","grandfatherName","subject","province","district","municipality","ward","officeName","docs","serviceId","service","tier"]
    for (const k of allowed) {
      if (data.updatedData[k] !== undefined) appData[k] = data.updatedData[k]
    }
    if (data.updatedData.officeName) {
      const wardMatch = data.updatedData.officeName.match(/Ward\s+(\d+)/i)
      const extractedWard = wardMatch ? wardMatch[1] : "0"
      appData.deptId = `LOCAL-${data.updatedData.district || appData.district}-${data.updatedData.municipality || appData.municipality}-${extractedWard}`
      appData.department = data.updatedData.officeName
    }
    remarkToAdd = { by: "Citizen (Data Edit)", text: "Application data updated by citizen" }
    timelineEvent = { date: nowDate, action: "Application data edited by Citizen", actor: actor.name, role: "Citizen" }
  }

  if (remarkToAdd) appData.remarks = [...(appData.remarks || []), remarkToAdd]
  if (timelineEvent) appData.timeline = [...(appData.timeline || []), timelineEvent]
  appData.status = newStatus

  await saveApp(appId, appData, newStatus)
  await addAudit({ appId, actor, action, oldStatus, newStatus, meta: { data } })

  return res.json(appData)
})

app.post("/apps/:id/upload-final", authRequired, async (req, res) => {
  const appId = req.params.id
  if (req.auth.role !== ROLES.ADMIN) return res.status(403).json({ error: "Forbidden" })

  const current = await loadApp(appId)
  if (!current) return res.status(404).json({ error: "Not found" })
  if (current.data?.status !== ST.APPROVED) return res.status(409).json({ error: "Can only upload final document for approved applications" })
  if (req.auth.deptId && req.auth.deptId !== current.dept_id) return res.status(403).json({ error: "Forbidden" })

  const schema = z.object({
    fileData: z.string().min(1),
    fileName: z.string().min(1),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: "fileData (base64) and fileName required" })

  const { fileData, fileName } = parsed.data
  const matches = fileData.match(/^data:(.+);base64,(.+)$/)
  if (!matches) return res.status(400).json({ error: "Invalid fileData format. Expected data:...;base64,..." })

  const mimeType = matches[1]
  const base64Content = matches[2]
  const buffer = Buffer.from(base64Content, "base64")
  const safeName = `${appId}_${Date.now()}_${fileName.replace(/[^a-zA-Z0-9._-]/g, "_")}`
  const filePath = path.join(UPLOADS_DIR, safeName)
  fs.writeFileSync(filePath, buffer)

  const actor = await loadUser(req.auth.sub)
  const appData = current.data
  const docEntry = {
    url: `/apps/${appId}/download-final/${safeName}`,
    name: fileName,
    mime: mimeType,
    uploadedAt: nowIso(),
  }
  appData.finalDocuments = [...(appData.finalDocuments || []), docEntry]
  appData.finalDocument = fileName

  const nowDate = new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
  const timelineEvent = { date: nowDate, action: "Final document uploaded by Computer Operator", actor: actor.name, role: "Admin" }
  appData.timeline = [...(appData.timeline || []), timelineEvent]

  await saveApp(appId, appData, appData.status)
  await addAudit({ appId, actor, action: "admin_upload_final", oldStatus: ST.APPROVED, newStatus: ST.APPROVED, meta: { fileName } })

  return res.json(appData)
})

app.get("/apps/:id/download-final/:filename", authRequired, async (req, res) => {
  const appId = req.params.id
  const filename = req.params.filename
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_")

  const row = await loadApp(appId)
  if (!row) return res.status(404).json({ error: "Not found" })

  const { sub: userId, role, deptId } = req.auth
  if (role === ROLES.CITIZEN && row.citizen_id !== userId) return res.status(403).json({ error: "Forbidden" })
  if ([ROLES.ADMIN, ROLES.OFFICER, ROLES.HEAD].includes(role) && row.dept_id !== deptId) return res.status(403).json({ error: "Forbidden" })

  const filePath = path.join(UPLOADS_DIR, safeName)
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: "File not found" })

  const doc = (row.data?.finalDocuments || []).find(d => d.url && d.url.endsWith(safeName))
  const mime = doc?.mime || "application/octet-stream"
  const displayName = doc?.name || safeName
  res.setHeader("Content-Disposition", `attachment; filename="${displayName}"`)
  res.setHeader("Content-Type", mime)
  fs.createReadStream(filePath).pipe(res)
})

app.patch("/users/:id", authRequired, async (req, res) => {
  if (req.auth.role !== ROLES.SA) return res.status(403).json({ error: "Forbidden" })

  const schema = z.object({
    name: z.string().optional(),
    name_np: z.string().optional(),
    designation: z.string().optional(),
    department: z.string().optional(),
    dept_id: z.string().optional(),
    deptId: z.string().optional(),
    dept: z.string().optional(),
    province: z.string().optional(),
    district: z.string().optional(),
    municipality: z.string().optional(),
    ward: z.string().optional(),
    password: z.string().optional(),
    active: z.boolean().optional(),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: "Invalid payload" })

  const userId = req.params.id
  const existing = await loadUser(userId)
  if (!existing) return res.status(404).json({ error: "User not found" })

  const keyMap = { name_np: "name_np", dept_id: "dept_id", deptId: "dept_id" }
  const updates = parsed.data
  const fields = []
  const values = []
  let idx = 1

  for (const [key, val] of Object.entries(updates)) {
    if (val === undefined) continue
    if (key === "password") {
      const hash = await bcrypt.hash(val, 10)
      fields.push(`password_hash = $${idx++}`)
      values.push(hash)
    } else if (key === "active") {
      fields.push(`active = $${idx++}`)
      values.push(val)
    } else {
      const dbKey = keyMap[key] || key
      fields.push(`${dbKey} = $${idx++}`)
      values.push(val === "" ? null : val)
    }
  }

  if (fields.length === 0) return res.json({ ok: true })

  values.push(userId)
  await pool.query(`UPDATE users SET ${fields.join(", ")} WHERE id = $${idx}`, values)
  return res.json({ ok: true })
})

app.get("/audit", authRequired, async (req, res) => {
  const { role, deptId, sub: userId } = req.auth
  if (role === ROLES.CITIZEN) return res.status(403).json({ error: "Forbidden" })

  if (role === ROLES.SA) {
    const rows = (await pool.query("SELECT * FROM audit_logs ORDER BY id DESC LIMIT 200")).rows
    return res.json(rows.map(r => ({ ...r, meta: r.meta_json || null })))
  }

  const rows = (await pool.query(
    `
      SELECT a.* FROM audit_logs a
      JOIN applications app ON app.id = a.app_id
      WHERE app.dept_id = $1
      ORDER BY a.id DESC
      LIMIT 200
    `,
    [deptId],
  )).rows
  return res.json(rows.map(r => ({ ...r, meta: r.meta_json || null })))
})

app.listen(PORT, () => {
  console.log(`ABN backend listening on http://localhost:${PORT}`)
})

require("dotenv").config()

const bcrypt = require("bcryptjs")
const { createPool, migrate } = require("./db")

const ROLES = { CITIZEN: "citizen", ADMIN: "admin", OFFICER: "officer", HEAD: "head", SA: "sysadmin" }

const ST = {
  SUBMITTED: "Pesh Gariyeko",
  INCOMPLETE: "Adhuro",
  REGISTERED: "Darta Bhayeko",
  FORWARDED_O: "Pathayeko",
  UNDER_REVIEW: "Samikshyadhin",
  RETURNED: "Pharkayeko",
  FORWARDED_H: "Head ko lagi Pathayeko",
  APPROVED: "Swikrit",
  REJECTED: "Aswikrit",
}

const d = (n) => {
  const dt = new Date()
  dt.setDate(dt.getDate() - n)
  return dt.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
}

const USERS = [
  { id: "C001", role: ROLES.CITIZEN, name: "Ramesh Prasad Sharma", nameNp: "रमेश प्रसाद शर्मा", phone: "9841234567", otpCode: "1234" },
  { id: "A001", role: ROLES.ADMIN, name: "Sita Devi Adhikari", nameNp: "सीता देवी अधिकारी", username: "sita.adhikari", password: "Pass@1234", dept: "Kathmandu Metropolitan City Ward 10 Office, Kathmandu", deptId: "LOCAL-Kathmandu-Kathmandu-10", designation: "Computer Operator", province: "Bagmati Province", district: "Kathmandu", municipality: "Kathmandu", ward: "10", department: "" },
  { id: "A002", role: ROLES.ADMIN, name: "Hari Prasad Ghimire", nameNp: "हरि प्रसाद घिमिरे", username: "hari.ghimire", password: "Pass@1234", dept: "Kathmandu Metropolitan City Ward 3 Office, Kathmandu", deptId: "LOCAL-Kathmandu-Kathmandu-3", designation: "Computer Operator", province: "Bagmati Province", district: "Kathmandu", municipality: "Kathmandu", ward: "3", department: "" },
  { id: "O001", role: ROLES.OFFICER, name: "Rajesh Sharma", nameNp: "राजेश शर्मा", username: "rajesh.sharma", password: "Pass@1234", dept: "Kathmandu Metropolitan City Ward 10 Office, Kathmandu", deptId: "LOCAL-Kathmandu-Kathmandu-10", designation: "Finance Officer", province: "Bagmati Province", district: "Kathmandu", municipality: "Kathmandu", ward: "10", department: "finance" },
  { id: "O002", role: ROLES.OFFICER, name: "Mina Thapa", nameNp: "मिना थापा", username: "mina.thapa", password: "Pass@1234", dept: "Kathmandu Metropolitan City Ward 10 Office, Kathmandu", deptId: "LOCAL-Kathmandu-Kathmandu-10", designation: "Co-operative Officer", province: "Bagmati Province", district: "Kathmandu", municipality: "Kathmandu", ward: "10", department: "co-operative" },
  { id: "O003", role: ROLES.OFFICER, name: "Krishna Aryal", nameNp: "कृष्ण अर्याल", username: "krishna.aryal", password: "Pass@1234", dept: "Kathmandu Metropolitan City Ward 10 Office, Kathmandu", deptId: "LOCAL-Kathmandu-Kathmandu-10", designation: "Education Officer", province: "Bagmati Province", district: "Kathmandu", municipality: "Kathmandu", ward: "10", department: "education" },
  { id: "H001", role: ROLES.HEAD, name: "Dr. Laxmi Prasad Bhattarai", nameNp: "डा. लक्ष्मी प्रसाद भट्टराई", username: "laxmi.bhattarai", password: "Pass@1234", dept: "Kathmandu Metropolitan City Ward 10 Office, Kathmandu", deptId: "LOCAL-Kathmandu-Kathmandu-10", designation: "Chief District Officer", province: "Bagmati Province", district: "Kathmandu", municipality: "Kathmandu", ward: "10", department: "" },
  { id: "A003", role: ROLES.ADMIN, name: "Bishnu Maya Karki", nameNp: "विष्णु माया कार्की", username: "bishnu.karki", password: "Pass@1234", dept: "Kathmandu Metropolitan City Office, Kathmandu", deptId: "LOCAL-Kathmandu-Kathmandu-0", designation: "Computer Operator", province: "Bagmati Province", district: "Kathmandu", municipality: "Kathmandu", ward: "0", department: "" },
  { id: "O004", role: ROLES.OFFICER, name: "Prakash Neupane", nameNp: "प्रकाश न्यौपाने", username: "prakash.neupane", password: "Pass@1234", dept: "Kathmandu Metropolitan City Office, Kathmandu", deptId: "LOCAL-Kathmandu-Kathmandu-0", designation: "General Officer", province: "Bagmati Province", district: "Kathmandu", municipality: "Kathmandu", ward: "0", department: "finance" },
  { id: "H002", role: ROLES.HEAD, name: "Gyanu Kumari Poudel", nameNp: "ज्ञानु कुमारी पौडेल", username: "gyanu.poudel", password: "Pass@1234", dept: "Kathmandu Metropolitan City Office, Kathmandu", deptId: "LOCAL-Kathmandu-Kathmandu-0", designation: "Chief Administrative Officer", province: "Bagmati Province", district: "Kathmandu", municipality: "Kathmandu", ward: "0", department: "" },
  { id: "SA01", role: ROLES.SA, name: "IT Administrator", nameNp: "IT प्रशासक", username: "sysadmin", password: "SysAdmin@2082", designation: "System Administrator" },
]

const SEED_APPS = []

async function main() {
  const pool = createPool()
  await migrate(pool)

  await pool.query("TRUNCATE TABLE audit_logs, applications, users RESTART IDENTITY;")

  for (const u of USERS) {
    const passwordHash = u.password ? await bcrypt.hash(u.password, 10) : null
    await pool.query(
      `
        INSERT INTO users
          (id, role, name, name_np, phone, username, password_hash, otp_code, dept_id, dept, designation, province, district, municipality, ward, department, created_at)
        VALUES
          ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
      `,
      [
        u.id,
        u.role,
        u.name,
        u.nameNp || null,
        u.phone || null,
        u.username || null,
        passwordHash,
        u.otpCode || null,
        u.deptId || null,
        u.dept || null,
        u.designation || null,
        u.province || null,
        u.district || null,
        u.municipality || null,
        u.ward || null,
        u.department || null,
        new Date().toISOString(),
      ],
    )
  }

  for (const a of SEED_APPS) {
    await pool.query(
      `
        INSERT INTO applications
          (id, citizen_id, dept_id, status, submitted_date, data_json)
        VALUES
          ($1,$2,$3,$4,$5,$6::jsonb)
      `,
      [a.id, a.citizenId, a.deptId, a.status, a.submittedDate, JSON.stringify(a)],
    )
  }

  await pool.end()
  console.log(`Seeded: ${USERS.length} users, ${SEED_APPS.length} applications`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})

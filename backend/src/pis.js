const { MOCK_EMPLOYEES } = require("./pis-mock-data")

class PISAdapter {
  constructor(config) {
    this.config = config
    this.adapterType = config.PIS_ADAPTER || "mock"
    this.apiUrl = config.PIS_API_URL || ""
    this.apiKey = config.PIS_API_KEY || ""
  }

  async verifyCredentials(employeeId, password) {
    if (this.adapterType === "live") {
      return this._liveVerify(employeeId, password)
    }
    return this._mockVerify(employeeId, password)
  }

  async getEmployeeProfile(employeeId) {
    if (this.adapterType === "live") {
      return this._liveGetProfile(employeeId)
    }
    return this._mockGetProfile(employeeId)
  }

  async _mockVerify(employeeId, password) {
    const emp = MOCK_EMPLOYEES.find(e => e.employeeId === employeeId)
    if (!emp) return null
    if (emp.password !== password) return null
    const { password: _, ...profile } = emp
    return { verified: true, profile }
  }

  async _mockGetProfile(employeeId) {
    const emp = MOCK_EMPLOYEES.find(e => e.employeeId === employeeId)
    if (!emp) return null
    const { password: _, ...profile } = emp
    return profile
  }

  async _liveVerify(employeeId, password) {
    try {
      const res = await fetch(`${this.apiUrl}/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": this.apiKey,
        },
        body: JSON.stringify({ employeeId, password }),
      })
      if (!res.ok) return null
      const data = await res.json()
      return data
    } catch {
      throw new PISUnavailableError("PIS server unreachable. Staff login is unavailable.")
    }
  }

  async _liveGetProfile(employeeId) {
    try {
      const res = await fetch(`${this.apiUrl}/employees/${employeeId}`, {
        headers: { "X-API-Key": this.apiKey },
      })
      if (!res.ok) return null
      return await res.json()
    } catch {
      throw new PISUnavailableError("PIS server unreachable. Cannot fetch employee profile.")
    }
  }

  static create(config) {
    return new PISAdapter(config)
  }
}

class PISUnavailableError extends Error {
  constructor(message) {
    super(message)
    this.name = "PISUnavailableError"
    this.statusCode = 503
  }
}

module.exports = { PISAdapter, PISUnavailableError }

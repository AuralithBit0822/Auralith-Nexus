require("dotenv").config()
const { createPool } = require("./db")

const pool = createPool()

async function clearData() {
  try {
    await pool.query("DELETE FROM audit_logs")
    console.log("Cleared audit_logs")
    await pool.query("DELETE FROM applications")
    console.log("Cleared applications")
    console.log("All application data has been deleted successfully.")
    await pool.end()
  } catch (e) {
    console.error("Failed to clear data:", e.message)
    await pool.end()
    process.exit(1)
  }
}

clearData()

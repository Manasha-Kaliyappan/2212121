import axios from "axios";
const LOG_URL = process.env.REACT_APP_LOG_URL;
const TOKEN = process.env.REACT_APP_LOG_TOKEN;
export async function Log(level, pkg, message) {
  try {
    if (!LOG_URL || !TOKEN) return;
 const body = {
    stack: "frontend",
    level,
 package: pkg,
     message: typeof message === "string" ? message : JSON.stringify(message)
    };
await axios.post(LOG_URL, body, {
    headers: {"Content-Type": "application/json",Authorization: `Bearer ${TOKEN}`},
timeout: 3000
    });
  } catch (err) {
  }
}

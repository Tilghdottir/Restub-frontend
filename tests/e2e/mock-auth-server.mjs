import http from "node:http"

const PORT = Number(process.env.MOCK_AUTH_PORT ?? 3012)
const COOKIE_NAME = "restub_access_token"

function readCookie(cookieHeader, name) {
  if (!cookieHeader) return null
  for (const part of cookieHeader.split(";")) {
    const [key, ...rest] = part.trim().split("=")
    if (key === name) return decodeURIComponent(rest.join("="))
  }
  return null
}

function decodeJwtPayload(token) {
  if (!token) return null
  const parts = token.split(".")
  if (parts.length !== 3) return null
  try {
    const json = Buffer.from(parts[1], "base64url").toString("utf8")
    const parsed = JSON.parse(json)
    return parsed && typeof parsed === "object" ? parsed : null
  } catch {
    return null
  }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url ?? "/", `http://127.0.0.1:${PORT}`)
  if (req.method === "GET" && url.pathname === "/health") {
    res.writeHead(200, { "content-type": "application/json" })
    res.end(JSON.stringify({ ok: true }))
    return
  }

  if (req.method === "GET" && url.pathname === "/api/auth/me") {
    const token = readCookie(req.headers.cookie, COOKIE_NAME)
    const user = decodeJwtPayload(token)
    if (!user) {
      res.writeHead(401, { "content-type": "application/json" })
      res.end(JSON.stringify({ success: false, message: "Unauthorized" }))
      return
    }
    res.writeHead(200, { "content-type": "application/json" })
    res.end(JSON.stringify({ success: true, data: user }))
    return
  }

  res.writeHead(404, { "content-type": "application/json" })
  res.end(JSON.stringify({ success: false, message: "Not mocked" }))
})

server.listen(PORT, "127.0.0.1")

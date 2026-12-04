import net from 'node:net'
import fs from 'node:fs'

// Development transport for networks that block PostgreSQL port 5432.
// Database protocol bytes travel inside a certificate-validated TLS WebSocket.
const [host, portFile] = process.argv.slice(2)
if (!host || !/^[a-z0-9.-]+\.neon\.tech$/i.test(host) || !portFile) process.exit(1)
const server = net.createServer((socket) => {
  const ws = new WebSocket(`wss://${host}/v2`)
  ws.binaryType = 'arraybuffer'
  socket.pause()
  const timer = setTimeout(() => socket.destroy(), 15000)
  ws.addEventListener('open', () => { clearTimeout(timer); socket.resume() })
  socket.on('data', (data) => {
    if (ws.readyState === WebSocket.OPEN) ws.send(data)
    if (ws.bufferedAmount > 8 * 1024 * 1024) socket.destroy()
  })
  ws.addEventListener('message', (event) => {
    if (!socket.destroyed) socket.write(Buffer.from(event.data))
  })
  ws.addEventListener('error', () => socket.destroy())
  ws.addEventListener('close', () => socket.end())
  socket.on('error', () => {})
  socket.on('close', () => {
    clearTimeout(timer)
    if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) ws.close()
  })
})
server.listen(0, '127.0.0.1', () => fs.writeFileSync(portFile, String(server.address().port)))

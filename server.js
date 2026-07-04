const { createServer } = require("http")
const { parse } = require("url")
const next = require("next")
const { Server } = require("socket.io")

const dev = process.env.NODE_ENV !== "production"
const hostname = "localhost"
const port = 3000

const app = next({ dev, hostname, port })
const handle = app.getRequestHandler()

app.prepare().then(() => {
  const server = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true)
      await handle(req, res, parsedUrl)
    } catch (err) {
      console.error("Error occurred handling", req.url, err)
      res.statusCode = 500
      res.end("internal server error")
    }
  })

  const io = new Server(server, {
    path: "/api/socketio",
  })

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id)

    socket.on("join_channel", (channelId) => {
      socket.join(channelId)
      console.log(`Socket ${socket.id} joined channel ${channelId}`)
    })

    socket.on("leave_channel", (channelId) => {
      socket.leave(channelId)
    })

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id)
    })
  })

  server.listen(port, () => {
    console.log(`> 💺 FlowChair ready on http://${hostname}:${port}`)
  })
})

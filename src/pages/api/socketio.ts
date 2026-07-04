import { Server } from "socket.io"
import type { Server as HTTPServer } from "http"
import type { NextApiRequest, NextApiResponse } from "next"

let io: Server | null = null

export const getServerSocket = (server: HTTPServer) => {
  if (!io) {
    io = new Server(server, {
      path: "/api/socketio",
    })

    io.on("connection", (socket) => {
      console.log("Client connected:", socket.id)

      socket.on("join_channel", (channelId: string) => {
        socket.join(channelId)
      })

      socket.on("leave_channel", (channelId: string) => {
        socket.leave(channelId)
      })

      socket.on("disconnect", () => {
        console.log("Client disconnected:", socket.id)
      })
    })
  }
  return io
}

export default function SocketHandler(req: NextApiRequest, res: NextApiResponse) {
  res.status(200).json({ success: true })
}

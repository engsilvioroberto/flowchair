import { NextApiRequest, NextApiResponse } from "next"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getServerSocket } from "./socketio"

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)
  
  if (!session?.user) {
    return res.status(401).json({ error: "Unauthorized" })
  }

  const { channelId } = req.query

  if (req.method === "GET") {
    const messages = await prisma.message.findMany({
      where: { channelId: channelId as string },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            status: true,
          },
        },
      },
      orderBy: { createdAt: "asc" },
      take: 100,
    })
    return res.status(200).json(messages)
  }

  if (req.method === "POST") {
    const { content } = req.body
    
    const message = await prisma.message.create({
      data: {
        content,
        userId: (session.user as any).id,
        channelId: channelId as string,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            status: true,
          },
        },
      },
    })

    // Emit to channel via socket
    const httpServer = (req as any).socket?.server
    if (httpServer) {
      const io = getServerSocket(httpServer)
      io.to(channelId as string).emit("new_message", message)
    }

    return res.status(201).json(message)
  }

  return res.status(405).json({ error: "Method not allowed" })
}

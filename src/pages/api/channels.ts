import { NextApiRequest, NextApiResponse } from "next"
import { getServerSocket } from "./socketio"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)
  
  if (!session?.user) {
    return res.status(401).json({ error: "Unauthorized" })
  }

  if (req.method === "GET") {
    const channels = await prisma.channel.findMany({
      include: {
        members: true,
        _count: {
          select: { messages: true },
        },
      },
      orderBy: { createdAt: "asc" },
    })
    return res.status(200).json(channels)
  }

  if (req.method === "POST") {
    const { name, description, isPrivate } = req.body
    
    const channel = await prisma.channel.create({
      data: {
        name: name.toLowerCase().replace(/\s+/g, "-"),
        description,
        isPrivate: isPrivate || false,
        members: {
          create: {
            userId: (session.user as any).id,
          },
        },
      },
      include: {
        members: true,
      },
    })

    return res.status(201).json(channel)
  }

  return res.status(405).json({ error: "Method not allowed" })
}

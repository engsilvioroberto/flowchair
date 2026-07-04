import { NextApiRequest, NextApiResponse } from "next"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)

  if (!session?.user) {
    return res.status(401).json({ error: "Unauthorized" })
  }

  const { channelId, query } = req.query

  if (req.method === "GET") {
    // If channelId is provided, return members of that channel
    if (channelId) {
      const members = await prisma.channelMember.findMany({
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
        orderBy: { joinedAt: "asc" },
      })

      const users = members.map((m) => m.user)

      // Filter by query if provided
      if (query && typeof query === "string") {
        const q = query.toLowerCase()
        const filtered = users.filter(
          (u) =>
            (u.name && u.name.toLowerCase().includes(q)) ||
            u.email.toLowerCase().includes(q)
        )
        return res.status(200).json(filtered)
      }

      return res.status(200).json(users)
    }

    // Otherwise return all users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        status: true,
      },
      orderBy: { name: "asc" },
    })

    return res.status(200).json(users)
  }

  return res.status(405).json({ error: "Method not allowed" })
}

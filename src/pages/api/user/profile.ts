import type { NextApiRequest, NextApiResponse } from "next"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import path from "path"
import { writeFile, mkdir } from "fs/promises"

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "5mb",
    },
  },
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getServerSession(req, res, authOptions)

  if (!session?.user) {
    return res.status(401).json({ error: "Não autenticado" })
  }

  const userId = (session.user as { id: string }).id

  if (req.method === "GET") {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, image: true, status: true },
    })

    if (!user) {
      return res.status(404).json({ error: "Usuário não encontrado" })
    }

    return res.status(200).json(user)
  }

  if (req.method === "PUT") {
    const { name, status, image } = req.body

    // Validate status if provided
    const validStatuses = ["online", "away", "offline", "dnd"]
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: "Status inválido" })
    }

    const updateData: { name?: string; status?: string; image?: string } = {}
    if (name !== undefined) updateData.name = name
    if (status !== undefined) updateData.status = status
    if (image !== undefined) updateData.image = image

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: { id: true, name: true, email: true, image: true, status: true },
    })

    return res.status(200).json(updatedUser)
  }

  if (req.method === "POST") {
    // Handle avatar upload (base64)
    const { avatarData, filename } = req.body

    if (!avatarData || !filename) {
      return res.status(400).json({ error: "Dados do avatar não fornecidos" })
    }

    try {
      // Extract base64 data (remove data:image/...;base64, prefix)
      const base64Data = avatarData.split(";base64,").pop() || avatarData
      const buffer = Buffer.from(base64Data, "base64")

      // Generate unique filename
      const ext = path.extname(filename) || ".png"
      const uniqueName = `${userId}-${Date.now()}${ext}`
      const filePath = path.join(process.cwd(), "public", "avatars", uniqueName)

      // Ensure directory exists
      const avatarsDir = path.join(process.cwd(), "public", "avatars")
      await mkdir(avatarsDir, { recursive: true })

      // Write file
      await writeFile(filePath, buffer)

      // Update user image in DB
      const imageUrl = `/avatars/${uniqueName}`
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { image: imageUrl },
        select: { id: true, name: true, email: true, image: true, status: true },
      })

      return res.status(200).json(updatedUser)
    } catch (error) {
      console.error("Avatar upload error:", error)
      return res.status(500).json({ error: "Erro ao fazer upload do avatar" })
    }
  }

  return res.status(405).json({ error: "Método não permitido" })
}

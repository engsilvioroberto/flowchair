"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Sidebar } from "@/components/Sidebar"
import { ChatArea } from "@/components/ChatArea"

interface Channel {
  id: string
  name: string
  description: string | null
  isPrivate: boolean
  _count?: { messages: number }
}

interface SessionUser {
  id: string
  name: string | null
  email: string
  image: string | null
  status: string
}

export default function Home() {
  const { data: session } = useSession()
  const [channels, setChannels] = useState<Channel[]>([])
  const [activeChannelId, setActiveChannelId] = useState<string | null>(null)

  useEffect(() => {
    const loadChannels = async () => {
      const res = await fetch("/api/channels")
      if (res.ok) {
        const data = await res.json()
        setChannels(data)
      }
    }
    loadChannels()
  }, [])

  const handleChannelCreate = (channel: Channel) => {
    setChannels((prev) => [...prev, channel])
    setActiveChannelId(channel.id)
  }

  const activeChannel = channels.find((c) => c.id === activeChannelId) || null

  const sessionUser = session?.user as SessionUser | undefined
  const user = sessionUser
    ? {
        id: sessionUser.id || "",
        name: sessionUser.name || null,
        email: sessionUser.email || "",
        image: sessionUser.image || null,
        status: sessionUser.status || "online",
      }
    : null

  return (
    <div className="flex h-screen overflow-hidden bg-[#1A1D21]">
      <Sidebar
        channels={channels}
        activeChannel={activeChannelId}
        onChannelSelect={setActiveChannelId}
        onChannelCreate={handleChannelCreate}
        user={user}
      />
      <ChatArea channel={activeChannel} />
    </div>
  )
}

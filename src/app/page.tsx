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

export default function Home() {
  const { data: session, status } = useSession()
  const [channels, setChannels] = useState<Channel[]>([])
  const [activeChannelId, setActiveChannelId] = useState<string | null>(null)

  useEffect(() => {
    fetchChannels()
  }, [])

  const fetchChannels = async () => {
    const res = await fetch("/api/channels")
    if (res.ok) {
      const data = await res.json()
      setChannels(data)
    }
  }

  const handleChannelCreate = (channel: Channel) => {
    setChannels((prev) => [...prev, channel])
    setActiveChannelId(channel.id)
  }

  const activeChannel = channels.find((c) => c.id === activeChannelId) || null

  // Handle loading state
  if (status === "loading") {
    return (
      <div className="flex h-screen items-center justify-center bg-[#1A1D21] text-white">
        Carregando...
      </div>
    )
  }

  const user = session?.user
    ? {
        id: (session.user as any).id || "",
        name: session.user.name || null,
        email: session.user.email || "",
        image: (session.user as any).image || null,
        status: (session.user as any).status || "online",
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

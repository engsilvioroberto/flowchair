"use client"

import { useState, useEffect } from "react"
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

  return (
    <div className="flex h-screen overflow-hidden bg-[#1A1D21]">
      <Sidebar
        channels={channels}
        activeChannel={activeChannelId}
        onChannelSelect={setActiveChannelId}
        onChannelCreate={handleChannelCreate}
      />
      <ChatArea channel={activeChannel} />
    </div>
  )
}

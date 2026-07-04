"use client"

import { useState } from "react"
import { Hash, Plus, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface Channel {
  id: string
  name: string
  description: string | null
  isPrivate: boolean
  _count?: { messages: number }
}

interface SidebarProps {
  channels: Channel[]
  activeChannel: string | null
  onChannelSelect: (channelId: string) => void
  onChannelCreate: (channel: Channel) => void
}

export function Sidebar({ channels, activeChannel, onChannelSelect, onChannelCreate }: SidebarProps) {
  const [open, setOpen] = useState(false)
  const [newChannelName, setNewChannelName] = useState("")
  const [newChannelDesc, setNewChannelDesc] = useState("")

  const handleCreateChannel = async () => {
    if (!newChannelName.trim()) return
    
    const res = await fetch("/api/channels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newChannelName,
        description: newChannelDesc,
      }),
    })

    if (res.ok) {
      const channel = await res.json()
      onChannelCreate(channel)
      setNewChannelName("")
      setNewChannelDesc("")
      setOpen(false)
    }
  }

  return (
    <div className="w-64 bg-[#3F0E40] text-white flex flex-col h-full">
      {/* Workspace Header */}
      <div className="p-4 border-b border-[#522654]">
        <h1 className="text-lg font-bold">💺 FlowChair</h1>
        <p className="text-xs text-gray-300">Comunicação empresarial</p>
      </div>

      {/* Channels List */}
      <div className="flex-1 overflow-y-auto p-2">
        <div className="flex items-center justify-between mb-2 px-2">
          <h2 className="text-sm font-semibold text-gray-300">Canais</h2>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
              render={
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0 hover:bg-[#522654]" />
              }
            >
              <Plus className="h-4 w-4" />
            </DialogTrigger>
            <DialogContent className="bg-[#1A1D21] text-white border-[#522654]">
              <DialogHeader>
                <DialogTitle>Criar Canal</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <label className="text-sm text-gray-300">Nome do canal</label>
                  <Input
                    value={newChannelName}
                    onChange={(e) => setNewChannelName(e.target.value)}
                    placeholder="ex: geral"
                    className="bg-[#2C2D30] border-[#522654] text-white"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-300">Descrição (opcional)</label>
                  <Input
                    value={newChannelDesc}
                    onChange={(e) => setNewChannelDesc(e.target.value)}
                    placeholder="Sobre o que é este canal?"
                    className="bg-[#2C2D30] border-[#522654] text-white"
                  />
                </div>
                <Button onClick={handleCreateChannel} className="w-full bg-[#4A154B] hover:bg-[#522654]">
                  Criar Canal
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {channels.map((channel) => (
          <button
            key={channel.id}
            onClick={() => onChannelSelect(channel.id)}
            className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm transition-colors ${
              activeChannel === channel.id
                ? "bg-[#1164A3] text-white"
                : "text-gray-300 hover:bg-[#522654] hover:text-white"
            }`}
          >
            {channel.isPrivate ? (
              <Lock className="h-4 w-4 flex-shrink-0" />
            ) : (
              <Hash className="h-4 w-4 flex-shrink-0" />
            )}
            <span className="truncate">{channel.name}</span>
          </button>
        ))}
      </div>

      {/* User Info */}
      <div className="p-3 border-t border-[#522654]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-[#1164A3] flex items-center justify-center text-sm font-bold">
            U
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">Usuário</p>
            <p className="text-xs text-green-400">● Online</p>
          </div>
        </div>
      </div>
    </div>
  )
}

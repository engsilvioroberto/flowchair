"use client"

import { useState } from "react"
import { Hash, Plus, Lock, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { UserProfile } from "@/components/UserProfile"

interface Channel {
  id: string
  name: string
  description: string | null
  isPrivate: boolean
  _count?: { messages: number }
}

interface UserData {
  id: string
  name: string | null
  email: string
  image: string | null
  status: string
}

interface SidebarProps {
  channels: Channel[]
  activeChannel: string | null
  onChannelSelect: (channelId: string) => void
  onChannelCreate: (channel: Channel) => void
  user: UserData | null
}

const statusColors: Record<string, string> = {
  online: "bg-green-500",
  away: "bg-yellow-500",
  dnd: "bg-red-500",
  offline: "bg-gray-500",
}

const statusLabels: Record<string, string> = {
  online: "Online",
  away: "Ausente",
  dnd: "Não perturbe",
  offline: "Offline",
}

const statusTextColors: Record<string, string> = {
  online: "text-green-400",
  away: "text-yellow-400",
  dnd: "text-red-400",
  offline: "text-gray-400",
}

function getInitials(name: string | null) {
  if (!name) return "U"
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export function Sidebar({ channels, activeChannel, onChannelSelect, onChannelCreate, user }: SidebarProps) {
  const [open, setOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [newChannelName, setNewChannelName] = useState("")
  const [newChannelDesc, setNewChannelDesc] = useState("")
  // Local override for profile updates (merged with prop)
  const [localUser, setLocalUser] = useState<UserData | null>(null)

  const displayUser: UserData | null = localUser ?? user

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

  const handleUserUpdate = (updatedUser: UserData) => {
    setLocalUser(updatedUser)
  }

  const currentStatus = displayUser?.status || "online"
  const statusColor = statusColors[currentStatus] || statusColors.offline
  const statusLabel = statusLabels[currentStatus] || "Offline"
  const statusTextColor = statusTextColors[currentStatus] || statusTextColors.offline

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
        <button
          onClick={() => setProfileOpen(true)}
          className="w-full flex items-center gap-2 rounded-md p-1 hover:bg-[#522654] transition-colors"
        >
          <div className="relative">
            <div className="w-8 h-8 rounded-full overflow-hidden bg-[#1164A3] flex items-center justify-center text-sm font-bold flex-shrink-0">
              {displayUser?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={displayUser.image}
                  alt={displayUser.name || "User"}
                  className="w-full h-full object-cover"
                />
              ) : (
                getInitials(displayUser?.name ?? null)
              )}
            </div>
            {/* Status indicator dot */}
            <span
              className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#3F0E40] ${statusColor}`}
            />
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p className="text-sm font-medium truncate">
              {displayUser?.name || "Usuário"}
            </p>
            <p className={`text-xs ${statusTextColor}`}>
              ● {statusLabel}
            </p>
          </div>
          <Settings className="h-4 w-4 text-gray-400 flex-shrink-0" />
        </button>
      </div>

      {/* Profile Modal */}
      {displayUser && (
        <UserProfile
          open={profileOpen}
          onOpenChange={setProfileOpen}
          user={displayUser}
          onUpdate={handleUserUpdate}
        />
      )}
    </div>
  )
}

"use client"

import { useState, useRef } from "react"
import { Camera, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface UserData {
  id: string
  name: string | null
  email: string
  image: string | null
  status: string
}

interface UserProfileProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: UserData
  onUpdate: (user: UserData) => void
}

const statusOptions = [
  { value: "online", label: "Online", color: "bg-green-500" },
  { value: "away", label: "Ausente", color: "bg-yellow-500" },
  { value: "dnd", label: "Não perturbe", color: "bg-red-500" },
  { value: "offline", label: "Offline", color: "bg-gray-500" },
]

export function UserProfile({ open, onOpenChange, user, onUpdate }: UserProfileProps) {
  const [name, setName] = useState(user.name || "")
  const [status, setStatus] = useState(user.status || "online")
  const [avatarPreview, setAvatarPreview] = useState<string | null>(user.image || null)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const currentStatus = statusOptions.find((s) => s.value === status) || statusOptions[0]

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setAvatarFile(file)

    const reader = new FileReader()
    reader.onloadend = () => {
      setAvatarPreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    setSaving(true)

    try {
      // Upload avatar if changed
      if (avatarFile && avatarPreview) {
        const uploadRes = await fetch("/api/user/profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            avatarData: avatarPreview,
            filename: avatarFile.name,
          }),
        })

        if (!uploadRes.ok) throw new Error("Falha ao enviar avatar")
        const uploaded = await uploadRes.json()
        setAvatarFile(null)

        // Merge uploaded image into local state
        onUpdate({ ...user, ...uploaded, name, status })
        onOpenChange(false)
        return
      }

      // Update profile (name + status only)
      const updateRes = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, status }),
      })

      if (!updateRes.ok) throw new Error("Falha ao atualizar perfil")

      const updatedUser = await updateRes.json()
      onUpdate(updatedUser)
      onOpenChange(false)
    } catch (error) {
      console.error("Error saving profile:", error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#1A1D21] text-white border-[#383838] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white">Meu Perfil</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Avatar Section */}
          <div className="flex flex-col items-center gap-3">
            <div className="relative group">
              <div className="w-24 h-24 rounded-full overflow-hidden bg-[#222529] border-2 border-[#383838] flex items-center justify-center">
                {avatarPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarPreview}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-2xl font-bold text-gray-400">
                    {(name || "U").charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#1164A3] hover:bg-[#1a7bc9] flex items-center justify-center transition-colors border-2 border-[#1A1D21]"
              >
                <Camera className="w-4 h-4 text-white" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>
            <p className="text-xs text-gray-400">Clique na câmera para alterar</p>
          </div>

          {/* Name */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Nome</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome"
              className="bg-[#222529] border-[#383838] text-white h-10"
            />
          </div>

          {/* Email (read-only) */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Email</label>
            <Input
              value={user.email}
              disabled
              className="bg-[#222529] border-[#383838] text-gray-500 h-10 opacity-60"
            />
          </div>

          {/* Status */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Status</label>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button className="w-full h-10 rounded-lg border border-[#383838] bg-[#222529] px-3 flex items-center gap-2 text-left text-sm text-white hover:border-[#555] transition-colors" />
                }
              >
                <span className={`w-3 h-3 rounded-full ${currentStatus.color}`} />
                <span>{currentStatus.label}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-[#222529] border-[#383838] min-w-[200px]">
                {statusOptions.map((option) => (
                  <DropdownMenuItem
                    key={option.value}
                    onClick={() => setStatus(option.value)}
                    className={`flex items-center gap-2 text-white hover:bg-[#383838] cursor-pointer ${
                      status === option.value ? "bg-[#383838]" : ""
                    }`}
                  >
                    <span className={`w-3 h-3 rounded-full ${option.color}`} />
                    <span>{option.label}</span>
                    {status === option.value && (
                      <span className="ml-auto text-xs text-gray-400">✓</span>
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Save Button */}
          <Button
            onClick={handleSave}
            disabled={saving}
            className="w-full h-10 bg-[#1164A3] hover:bg-[#1a7bc9] text-white font-medium"
          >
            {saving ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Salvando...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Save className="w-4 h-4" />
                Salvar Alterações
              </span>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

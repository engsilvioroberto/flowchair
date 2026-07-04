"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Camera, Save, ArrowLeft, User as UserIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const statusOptions = [
  { value: "online", label: "Online", color: "bg-green-500", textColor: "text-green-400" },
  { value: "away", label: "Ausente", color: "bg-yellow-500", textColor: "text-yellow-400" },
  { value: "dnd", label: "Não perturbe", color: "bg-red-500", textColor: "text-red-400" },
  { value: "offline", label: "Offline", color: "bg-gray-500", textColor: "text-gray-400" },
]

export default function ProfilePage() {
  const { data: session, status: sessionStatus } = useSession()
  const router = useRouter()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [userStatus, setUserStatus] = useState("online")
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (sessionStatus === "unauthenticated") {
      router.push("/login")
      return
    }

    if (sessionStatus === "authenticated") {
      fetchProfile()
    }
  }, [sessionStatus])

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/user/profile")
      if (res.ok) {
        const user = await res.json()
        setName(user.name || "")
        setEmail(user.email || "")
        setUserStatus(user.status || "online")
        setAvatarPreview(user.image || null)
      }
    } catch (error) {
      console.error("Error fetching profile:", error)
    } finally {
      setLoading(false)
    }
  }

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
    setSaved(false)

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
        setAvatarFile(null)
      }

      // Update profile
      const updateRes = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, status: userStatus }),
      })

      if (!updateRes.ok) throw new Error("Falha ao atualizar perfil")

      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (error) {
      console.error("Error saving profile:", error)
    } finally {
      setSaving(false)
    }
  }

  const getInitials = (name: string) => {
    if (!name) return "U"
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const currentStatus = statusOptions.find((s) => s.value === userStatus) || statusOptions[0]

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1A1D21] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#1A1D21] text-white">
      {/* Header */}
      <div className="border-b border-[#383838] px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2 rounded-lg hover:bg-[#222529] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold">Meu Perfil</h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="bg-[#222529] rounded-xl border border-[#383838] p-8 space-y-8">
          {/* Avatar Section */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative group">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-[#383838] border-4 border-[#383838] flex items-center justify-center">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <UserIcon className="w-12 h-12 text-gray-500" />
                )}
              </div>
              <label
                htmlFor="avatar-upload"
                className="absolute bottom-1 right-1 w-10 h-10 rounded-full bg-[#1164A3] hover:bg-[#1a7bc9] flex items-center justify-center cursor-pointer transition-colors border-3 border-[#222529]"
              >
                <Camera className="w-5 h-5 text-white" />
              </label>
              <input
                id="avatar-upload"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>
            <p className="text-sm text-gray-400">
              Clique no ícone da câmera para alterar sua foto
            </p>
          </div>

          {/* Form Fields */}
          <div className="space-y-6">
            {/* Name */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">
                Nome de exibição
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome"
                className="bg-[#1A1D21] border-[#383838] text-white h-11 text-base"
              />
            </div>

            {/* Email (read-only) */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">
                Email
              </label>
              <Input
                value={email}
                disabled
                className="bg-[#1A1D21] border-[#383838] text-gray-500 h-11 text-base opacity-60 cursor-not-allowed"
              />
              <p className="text-xs text-gray-500">
                O email não pode ser alterado
              </p>
            </div>

            {/* Status */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">
                Status de presença
              </label>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button className="w-full h-11 rounded-lg border border-[#383838] bg-[#1A1D21] px-4 flex items-center gap-3 text-left text-sm text-white hover:border-[#555] transition-colors" />
                  }
                >
                  <span className={`w-3.5 h-3.5 rounded-full ${currentStatus.color}`} />
                  <span className="text-base">{currentStatus.label}</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-[#222529] border-[#383838] min-w-[220px]">
                  {statusOptions.map((option) => (
                    <DropdownMenuItem
                      key={option.value}
                      onClick={() => setUserStatus(option.value)}
                      className={`flex items-center gap-3 text-white hover:bg-[#383838] cursor-pointer py-2.5 ${
                        userStatus === option.value ? "bg-[#383838]" : ""
                      }`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full ${option.color}`} />
                      <span>{option.label}</span>
                      {userStatus === option.value && (
                        <span className="ml-auto text-sm text-gray-400">✓</span>
                      )}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <p className="text-xs text-gray-500">
                Seu status é visível para outros membros do workspace
              </p>
            </div>
          </div>

          {/* Save Section */}
          <div className="flex items-center gap-4 pt-4 border-t border-[#383838]">
            <Button
              onClick={handleSave}
              disabled={saving}
              className="h-11 px-6 bg-[#1164A3] hover:bg-[#1a7bc9] text-white font-medium"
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
            {saved && (
              <span className="text-sm text-green-400 animate-pulse">
                ✓ Perfil atualizado com sucesso!
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

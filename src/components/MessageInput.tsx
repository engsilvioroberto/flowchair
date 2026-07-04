"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface User {
  id: string
  name: string | null
  email: string
  image: string | null
  status: string
}

interface MessageInputProps {
  channelId: string
  onSend: (content: string) => void
  channelName: string
}

export function MessageInput({ channelId, onSend, channelName }: MessageInputProps) {
  const [value, setValue] = useState("")
  const [showDropdown, setShowDropdown] = useState(false)
  const [users, setUsers] = useState<User[]>([])
  const [filteredUsers, setFilteredUsers] = useState<User[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [mentionStart, setMentionStart] = useState(-1)
  const [mentionQuery, setMentionQuery] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Fetch channel members when dropdown opens
  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch(`/api/users?channelId=${channelId}`)
      if (res.ok) {
        const data = await res.json()
        setUsers(data)
      }
    } catch {
      // silently fail
    }
  }, [channelId])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  // Detect @ mention in input
  useEffect(() => {
    if (!value) {
      setShowDropdown(false)
      return
    }

    // Find the last @ before cursor
    const cursorPos = inputRef.current?.selectionStart ?? value.length
    const textBeforeCursor = value.slice(0, cursorPos)

    // Find last @ that starts a mention
    const lastAtIndex = textBeforeCursor.lastIndexOf("@")

    if (lastAtIndex === -1) {
      setShowDropdown(false)
      setMentionStart(-1)
      return
    }

    // Check that @ is at start or preceded by whitespace
    const charBefore = lastAtIndex > 0 ? textBeforeCursor[lastAtIndex - 1] : " "
    if (charBefore !== " " && charBefore !== "\n") {
      setShowDropdown(false)
      setMentionStart(-1)
      return
    }

    const afterAt = textBeforeCursor.slice(lastAtIndex + 1)

    // Only allow word characters (no spaces)
    if (/^\w*$/.test(afterAt)) {
      setMentionStart(lastAtIndex)
      setMentionQuery(afterAt)
      setShowDropdown(true)
      setSelectedIndex(0)

      // Filter users
      const q = afterAt.toLowerCase()
      const filtered = users.filter(
        (u) =>
          (u.name && u.name.toLowerCase().includes(q)) ||
          u.email.toLowerCase().includes(q)
      )
      setFilteredUsers(filtered)
    } else {
      setShowDropdown(false)
      setMentionStart(-1)
    }
  }, [value, users])

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const insertMention = (user: User) => {
    if (mentionStart === -1) return

    const displayName = user.name || user.email.split("@")[0]
    const before = value.slice(0, mentionStart)
    const cursorPos = inputRef.current?.selectionStart ?? value.length
    const after = value.slice(cursorPos)

    const newValue = before + "@" + displayName + " " + after
    setValue(newValue)
    setShowDropdown(false)
    setMentionStart(-1)

    // Focus back on input and set cursor position
    setTimeout(() => {
      if (inputRef.current) {
        const newCursorPos = before.length + displayName.length + 2 // @name + space
        inputRef.current.focus()
        inputRef.current.setSelectionRange(newCursorPos, newCursorPos)
      }
    }, 0)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (showDropdown && filteredUsers.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault()
        setSelectedIndex((prev) => (prev + 1) % filteredUsers.length)
        return
      }
      if (e.key === "ArrowUp") {
        e.preventDefault()
        setSelectedIndex((prev) => (prev - 1 + filteredUsers.length) % filteredUsers.length)
        return
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault()
        insertMention(filteredUsers[selectedIndex])
        return
      }
      if (e.key === "Escape") {
        e.preventDefault()
        setShowDropdown(false)
        return
      }
    }

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleSend = () => {
    if (!value.trim()) return
    onSend(value)
    setValue("")
    setShowDropdown(false)
  }

  const getDisplayName = (user: User) => user.name || user.email.split("@")[0]

  return (
    <div className="p-4 border-t border-[#383838] relative">
      {/* Mention Dropdown */}
      {showDropdown && filteredUsers.length > 0 && (
        <div
          ref={dropdownRef}
          className="absolute bottom-full left-4 right-4 mb-2 max-h-60 overflow-y-auto bg-[#222529] border border-[#383838] rounded-lg shadow-lg z-50"
        >
          <div className="px-3 py-2 text-xs text-gray-400 border-b border-[#383838]">
            Mencionar um usuário
          </div>
          {filteredUsers.map((user, index) => (
            <button
              key={user.id}
              onClick={() => insertMention(user)}
              className={`w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-[#2C2D31] transition-colors ${
                index === selectedIndex ? "bg-[#2C2D31]" : ""
              }`}
            >
              <Avatar className="h-7 w-7 flex-shrink-0">
                <AvatarImage src={user.image || ""} />
                <AvatarFallback className="bg-[#1164A3] text-white text-xs">
                  {getDisplayName(user)[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white font-medium truncate">
                  {getDisplayName(user)}
                </p>
                <p className="text-xs text-gray-400 truncate">{user.email}</p>
              </div>
              {user.status === "online" && (
                <div className="h-2 w-2 rounded-full bg-green-500 flex-shrink-0" />
              )}
            </button>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <Input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Mensagem para #${channelName}`}
          className="bg-[#222529] border-[#383838] text-white placeholder:text-gray-500"
        />
        <Button onClick={handleSend} className="bg-[#4A154B] hover:bg-[#522654]">
          Enviar
        </Button>
      </div>
    </div>
  )
}

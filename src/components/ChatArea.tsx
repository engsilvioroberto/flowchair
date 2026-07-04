"use client"

import { useState, useEffect, useRef } from "react"
import { Hash, Lock, Users } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useSocket } from "@/lib/socket"

interface Message {
  id: string
  content: string
  createdAt: string
  user: {
    id: string
    name: string | null
    email: string
    image: string | null
    status: string
  }
}

interface Channel {
  id: string
  name: string
  description: string | null
  isPrivate: boolean
}

interface ChatAreaProps {
  channel: Channel | null
}

export function ChatArea({ channel }: ChatAreaProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const { socket } = useSocket()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    if (channel) {
      fetchMessages()
      socket?.emit("join_channel", channel.id)
    }
  }, [channel, socket])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (!socket) return

    socket.on("new_message", (message: Message) => {
      setMessages((prev) => [...prev, message])
    })

    return () => {
      socket.off("new_message")
    }
  }, [socket])

  const fetchMessages = async () => {
    if (!channel) return
    const res = await fetch(`/api/messages?channelId=${channel.id}`)
    if (res.ok) {
      const data = await res.json()
      setMessages(data)
    }
  }

  const sendMessage = async () => {
    if (!newMessage.trim() || !channel) return

    const res = await fetch(`/api/messages?channelId=${channel.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: newMessage }),
    })

    if (res.ok) {
      const message = await res.json()
      setMessages((prev) => [...prev, message])
      setNewMessage("")
    }
  }

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })
  }

  if (!channel) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#1A1D21] text-gray-400">
        <div className="text-center">
          <p className="text-6xl mb-4">💺</p>
          <p className="text-xl">Selecione um canal para começar</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col bg-[#1A1D21]">
      {/* Channel Header */}
      <div className="h-14 border-b border-[#383838] flex items-center px-4">
        <div className="flex items-center gap-2">
          {channel.isPrivate ? (
            <Lock className="h-5 w-5 text-gray-400" />
          ) : (
            <Hash className="h-5 w-5 text-gray-400" />
          )}
          <h2 className="font-bold text-white">{channel.name}</h2>
        </div>
        {channel.description && (
          <p className="ml-4 text-sm text-gray-400 border-l border-[#383838] pl-4">
            {channel.description}
          </p>
        )}
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 px-4">
        <div className="py-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg">Este é o início do canal #{channel.name}</p>
              <p className="text-sm mt-2">Envie uma mensagem para começar a conversa!</p>
            </div>
          )}
          {messages.map((message) => (
            <div key={message.id} className="flex gap-3 group hover:bg-[#222529] rounded p-2 -mx-2">
              <Avatar className="h-9 w-9 flex-shrink-0">
                <AvatarImage src={message.user.image || ""} />
                <AvatarFallback className="bg-[#1164A3] text-white text-sm">
                  {message.user.name?.[0]?.toUpperCase() || message.user.email[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="font-bold text-white">
                    {message.user.name || message.user.email.split("@")[0]}
                  </span>
                  <span className="text-xs text-gray-500">{formatTime(message.createdAt)}</span>
                </div>
                <p className="text-gray-200 whitespace-pre-wrap break-words">{message.content}</p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Message Input */}
      <div className="p-4 border-t border-[#383838]">
        <div className="flex gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                sendMessage()
              }
            }}
            placeholder={`Mensagem para #${channel.name}`}
            className="bg-[#222529] border-[#383838] text-white placeholder:text-gray-500"
          />
          <Button onClick={sendMessage} className="bg-[#4A154B] hover:bg-[#522654]">
            Enviar
          </Button>
        </div>
      </div>
    </div>
  )
}

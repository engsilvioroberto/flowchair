"use client"

import { useState, useEffect, useRef, useMemo, useCallback } from "react"
import { Hash, Lock } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip"
import { useSocket } from "@/lib/socket"
import { MessageInput } from "@/components/MessageInput"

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

// Regex to detect @mentions in message content
const MENTION_REGEX = /@(\w+)/g

interface MentionedUser {
  id: string
  name: string | null
  email: string
  image: string | null
  status: string
}

// Parse message content into segments of text and mentions
function parseMessageContent(
  content: string,
  usersMap: Map<string, MentionedUser>
): Array<{ type: "text" | "mention"; value: string; user?: MentionedUser }> {
  const segments: Array<{ type: "text" | "mention"; value: string; user?: MentionedUser }> = []
  let lastIndex = 0
  let match

  const regex = new RegExp(MENTION_REGEX.source, "g")
  while ((match = regex.exec(content)) !== null) {
    // Add text before the mention
    if (match.index > lastIndex) {
      segments.push({ type: "text", value: content.slice(lastIndex, match.index) })
    }

    const mentionName = match[1]
    // Look up user by name or email prefix
    let mentionedUser: MentionedUser | undefined
    for (const [, user] of usersMap) {
      const displayName = user.name || user.email.split("@")[0]
      if (displayName.toLowerCase() === mentionName.toLowerCase()) {
        mentionedUser = user
        break
      }
    }

    segments.push({
      type: "mention",
      value: match[0],
      user: mentionedUser,
    })

    lastIndex = match.index + match[0].length
  }

  // Add remaining text
  if (lastIndex < content.length) {
    segments.push({ type: "text", value: content.slice(lastIndex) })
  }

  return segments
}

function MentionBadge({
  mention,
  isCurrentUser,
}: {
  mention: string
  user?: MentionedUser
  isCurrentUser: boolean
}) {
  const displayName = mention.slice(1) // remove @

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          className={`inline-flex items-center bg-[#1164A3]/20 text-[#1164A3] px-1 rounded cursor-pointer hover:bg-[#1164A3]/30 transition-colors ${
            isCurrentUser ? "bg-[#1164A3]/30 font-semibold ring-1 ring-[#1164A3]/40" : ""
          }`}
        >
          {mention}
        </span>
      </TooltipTrigger>
      <TooltipContent side="top" className="bg-[#2C2D31] border border-[#383838] text-white">
        <div className="flex items-center gap-2">
          <span className="font-medium">{displayName}</span>
        </div>
        <p className="text-xs text-gray-400">Clique para ver o perfil</p>
      </TooltipContent>
    </Tooltip>
  )
}

export function ChatArea({ channel }: ChatAreaProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [channelUsers, setChannelUsers] = useState<MentionedUser[]>([])
  const { socket } = useSocket()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Build a users map for mention lookups
  const usersMap = useMemo(() => {
    const map = new Map<string, MentionedUser>()
    channelUsers.forEach((u) => {
      const displayName = u.name || u.email.split("@")[0]
      map.set(displayName.toLowerCase(), u)
    })
    return map
  }, [channelUsers])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    if (channel) {
      fetchMessages()
      fetchChannelUsers()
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

  const fetchChannelUsers = async () => {
    if (!channel) return
    const res = await fetch(`/api/users?channelId=${channel.id}`)
    if (res.ok) {
      const data = await res.json()
      setChannelUsers(data)
    }
  }

  const sendMessage = async (content: string) => {
    if (!content.trim() || !channel) return

    const res = await fetch(`/api/messages?channelId=${channel.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    })

    if (res.ok) {
      const message = await res.json()
      setMessages((prev) => [...prev, message])
    }
  }

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
  }

  // Check if a message mentions the current user (we'll use a simple approach)
  const messageMentionsCurrentUser = useCallback(
    (message: Message): boolean => {
      const mentions = message.content.match(MENTION_REGEX)
      if (!mentions) return false
      // We don't have current user info directly, but we can check if any mention matches
      // For now, we highlight all mentions visually
      return mentions.length > 0
    },
    []
  )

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
    <TooltipProvider>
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
            {messages.map((message) => {
              const segments = parseMessageContent(message.content, usersMap)
              const hasMentions = segments.some((s) => s.type === "mention")

              return (
                <div
                  key={message.id}
                  className={`flex gap-3 group hover:bg-[#222529] rounded p-2 -mx-2 ${
                    hasMentions ? "border-l-2 border-[#1164A3]/40 pl-2" : ""
                  }`}
                >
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
                    <p className="text-gray-200 whitespace-pre-wrap break-words">
                      {segments.map((segment, idx) => {
                        if (segment.type === "mention") {
                          return (
                            <MentionBadge
                              key={idx}
                              mention={segment.value}
                              user={segment.user}
                              isCurrentUser={false}
                            />
                          )
                        }
                        return <span key={idx}>{segment.value}</span>
                      })}
                    </p>
                  </div>
                </div>
              )
            })}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Message Input with @mention autocomplete */}
        <MessageInput
          channelId={channel.id}
          onSend={sendMessage}
          channelName={channel.name}
        />
      </div>
    </TooltipProvider>
  )
}

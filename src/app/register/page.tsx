"use client"

import { signIn } from "next-auth/react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (password !== confirmPassword) {
      setError("As senhas não coincidem")
      return
    }

    if (password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres")
      return
    }

    setLoading(true)

    try {
      const result = await signIn("credentials", {
        name,
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        setError("Erro ao criar conta. Email já pode estar em uso.")
      } else {
        router.push("/")
        router.refresh()
      }
    } catch (err) {
      setError("Ocorreu um erro ao criar a conta")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1A1D21]">
      <div className="w-full max-w-md p-8 space-y-8 bg-[#2C2D30] rounded-lg shadow-xl">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white">FlowChair</h1>
          <p className="text-gray-400 mt-2">Crie sua conta</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
              Nome
            </label>
            <Input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome"
              required
              className="bg-[#1A1D21] border-gray-700 text-white placeholder-gray-500"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
              Email
            </label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              required
              className="bg-[#1A1D21] border-gray-700 text-white placeholder-gray-500"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
              Senha
            </label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="bg-[#1A1D21] border-gray-700 text-white placeholder-gray-500"
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-2">
              Confirmar Senha
            </label>
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="bg-[#1A1D21] border-gray-700 text-white placeholder-gray-500"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-900/20 border border-red-900 rounded text-red-400 text-sm">
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-[#4A154B] hover:bg-[#3F0E40] text-white font-medium py-2 px-4 rounded transition-colors"
          >
            {loading ? "Criando conta..." : "Criar Conta"}
          </Button>
        </form>

        <div className="text-center text-sm text-gray-400">
          Já tem uma conta?{" "}
          <Link href="/login" className="text-[#4A154B] hover:text-[#6B2D6E] font-medium">
            Fazer login
          </Link>
        </div>
      </div>
    </div>
  )
}

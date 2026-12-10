'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link' // ✅ Import du composant Link

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
      } else {
        setUser(user)
      }
      setLoading(false)
    }
    getUser()
  }, [router, supabase.auth])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-900 text-white">
        Chargement...
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-gray-900 text-white">
      {/* Sidebar */}
      <aside className="w-64 border-r border-gray-800 bg-gray-950 p-6">
        <div className="mb-8 flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-indigo-600"></div>
          <span className="text-xl font-bold">DevHub Next</span>
        </div>
        <nav className="space-y-2">
          <Link href="/dashboard" className="block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium">
            Dashboard
          </Link>
          <Link href="/projects" className="block rounded-lg px-4 py-2 text-sm text-gray-400 hover:bg-gray-800">
            Projets
          </Link>
          <Link href="#" className="block rounded-lg px-4 py-2 text-sm text-gray-400 hover:bg-gray-800">
            Snippets
          </Link>
          <Link href="#" className="block rounded-lg px-4 py-2 text-sm text-gray-400 hover:bg-gray-800">
            Notes
          </Link>
          <Link href="#" className="block rounded-lg px-4 py-2 text-sm text-gray-400 hover:bg-gray-800">
            Outils
          </Link>
        </nav>
        <div className="mt-auto pt-8">
          <button
            onClick={handleLogout}
            className="w-full rounded-lg border border-gray-700 px-4 py-2 text-sm text-gray-400 hover:bg-gray-800"
          >
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Bienvenue, {user?.email}</h1>
            <p className="text-gray-400">Voici un aperçu de votre espace de travail.</p>
          </div>
          <div className="h-10 w-10 rounded-full bg-indigo-600 flex items-center justify-center font-bold">
            {user?.email?.[0].toUpperCase()}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-gray-800 bg-gray-950 p-6">
            <h3 className="text-sm font-medium text-gray-400">Projets</h3>
            <p className="mt-2 text-3xl font-bold">0</p>
          </div>
          <div className="rounded-xl border border-gray-800 bg-gray-950 p-6">
            <h3 className="text-sm font-medium text-gray-400">Snippets</h3>
            <p className="mt-2 text-3xl font-bold">0</p>
          </div>
          <div className="rounded-xl border border-gray-800 bg-gray-950 p-6">
            <h3 className="text-sm font-medium text-gray-400">Notes</h3>
            <p className="mt-2 text-3xl font-bold">0</p>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="mt-8 rounded-xl border border-gray-800 bg-gray-950 p-6">
          <h3 className="text-lg font-semibold">Activité récente</h3>
          <p className="mt-2 text-sm text-gray-400">Aucune activité pour le moment.</p>
        </div>
      </main>
    </div>
  )
}
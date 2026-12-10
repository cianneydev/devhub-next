'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getProjects = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }

      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false })

      if (data) setProjects(data)
      setLoading(false)
    }
    getProjects()
  }, [router, supabase])

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('projects')
      .insert([{ name, description, user_id: user.id }])
      .select()

    if (data) {
      setProjects([data[0], ...projects])
      setName('')
      setDescription('')
    }
  }

  const handleDelete = async (id: string) => {
    await supabase.from('projects').delete().eq('id', id)
    setProjects(projects.filter(p => p.id !== id))
  }

  if (loading) return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Chargement...</div>

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">📁 Mes Projets</h1>
        
        <form onSubmit={handleAddProject} className="mb-8 bg-gray-800 p-6 rounded-xl border border-gray-700">
          <h2 className="text-xl font-semibold mb-4">Nouveau projet</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <input 
              type="text" placeholder="Nom du projet" value={name} onChange={(e) => setName(e.target.value)} required
              className="bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white"
            />
            <input 
              type="text" placeholder="Description (optionnel)" value={description} onChange={(e) => setDescription(e.target.value)}
              className="bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white"
            />
          </div>
          <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 px-6 py-2 rounded-lg font-semibold">
            Ajouter le projet
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((project) => (
            <div key={project.id} className="bg-gray-800 p-6 rounded-xl border border-gray-700 flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold">{project.name}</h3>
                <p className="text-gray-400 text-sm mt-1">{project.description || 'Pas de description'}</p>
              </div>
              <button onClick={() => handleDelete(project.id)} className="text-red-400 hover:text-red-300 font-semibold">
                Supprimer
              </button>
            </div>
          ))}
          {projects.length === 0 && (
            <p className="text-gray-400 col-span-2 text-center py-8">Aucun projet pour le moment. Créez-en un !</p>
          )}
        </div>
      </div>
    </div>
  )
}
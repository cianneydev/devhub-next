'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function SnippetsPage() {
  const [snippets, setSnippets] = useState<any[]>([])
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState('javascript')
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getSnippets = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }

      const { data, error } = await supabase
        .from('snippets')
        .select('*')
        .order('created_at', { ascending: false })

      if (data) setSnippets(data)
      setLoading(false)
    }
    getSnippets()
  }, [router, supabase])

  const handleAddSnippet = async (e: React.FormEvent) => {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('snippets')
      .insert([{ name, code, language, user_id: user.id }])
      .select()

    if (data) {
      setSnippets([data[0], ...snippets])
      setName('')
      setCode('')
    }
  }

  const handleDelete = async (id: string) => {
    await supabase.from('snippets').delete().eq('id', id)
    setSnippets(snippets.filter(s => s.id !== id))
  }

  if (loading) return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Chargement...</div>

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">📝 Mes Snippets</h1>
        
        {/* Formulaire */}
        <form onSubmit={handleAddSnippet} className="mb-8 bg-gray-800 p-6 rounded-xl border border-gray-700">
          <h2 className="text-xl font-semibold mb-4">Nouveau snippet</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <input 
              type="text" placeholder="Nom du snippet" value={name} onChange={(e) => setName(e.target.value)} required
              className="bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white"
            />
            <select 
              value={language} onChange={(e) => setLanguage(e.target.value)}
              className="bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white"
            >
              <option value="javascript">JavaScript</option>
              <option value="typescript">TypeScript</option>
              <option value="python">Python</option>
              <option value="html">HTML</option>
              <option value="css">CSS</option>
              <option value="bash">Bash</option>
              <option value="sql">SQL</option>
              <option value="json">JSON</option>
            </select>
          </div>
          <textarea 
            placeholder="Collez votre code ici..." value={code} onChange={(e) => setCode(e.target.value)} required rows={6}
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white font-mono text-sm mb-4"
          />
          <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 px-6 py-2 rounded-lg font-semibold">
            Ajouter le snippet
          </button>
        </form>

        {/* Liste des snippets */}
        <div className="grid grid-cols-1 gap-4">
          {snippets.map((snippet) => (
            <div key={snippet.id} className="bg-gray-800 p-6 rounded-xl border border-gray-700">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold">{snippet.name}</h3>
                  <span className="text-xs bg-gray-700 px-2 py-1 rounded">{snippet.language}</span>
                </div>
                <button onClick={() => handleDelete(snippet.id)} className="text-red-400 hover:text-red-300 font-semibold">
                  Supprimer
                </button>
              </div>
              <pre className="bg-gray-950 p-4 rounded-lg overflow-x-auto text-sm">
                <code>{snippet.code}</code>
              </pre>
            </div>
          ))}
          {snippets.length === 0 && (
            <p className="text-gray-400 text-center py-8">Aucun snippet pour le moment. Créez-en un !</p>
          )}
        </div>
      </div>
    </div>
  )
}
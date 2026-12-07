'use client'

import { useRef, useState } from 'react'

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET

export default function AudioUploader({
  onUploaded,
  label = 'Subir audio',
}: {
  onUploaded: (url: string) => void
  label?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function handleFile(file: File) {
    setError('')
    if (!CLOUD_NAME || !UPLOAD_PRESET) {
      setError('Cloudinary no está configurado. Revisa NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME y NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET en .env.')
      return
    }
    if (!file.type.startsWith('audio/')) {
      setError('Selecciona un archivo de audio.')
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('upload_preset', UPLOAD_PRESET)

      // Cloudinary no tiene un tipo de recurso dedicado para audio — lo trata
      // como "video" (solo pista de sonido), por eso el endpoint es /video/upload.
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`, {
        method: 'POST',
        body: formData,
      })
      if (!res.ok) throw new Error('upload failed')
      const data = await res.json()
      onUploaded(data.secure_url as string)
    } catch {
      setError('No se pudo subir el audio. Intenta de nuevo.')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        hidden
        onChange={e => {
          const file = e.target.files?.[0]
          if (file) handleFile(file)
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="px-4 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-90 disabled:opacity-60"
        style={{ background: 'var(--gold-light)', color: 'var(--brown-dark)' }}
      >
        {uploading ? 'Subiendo...' : label}
      </button>
      {error && <p className="text-xs mt-1.5" style={{ color: '#dc2626' }}>{error}</p>}
    </div>
  )
}

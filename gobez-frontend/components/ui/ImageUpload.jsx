'use client'

import { useState, useRef } from 'react'
import { Upload, X, Image as ImageIcon } from 'lucide-react'

export default function ImageUpload({ 
  onImageUpload, 
  type = 'product', 
  currentImage = null,
  className = '' 
}) {
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState(currentImage)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size should not exceed 5MB')
      return
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      setError('Only JPEG, PNG, and WebP images are allowed')
      return
    }

    setError('')
    setUploading(true)

    try {
      const formData = new FormData()
      formData.append('image', file)
      formData.append('type', type)

      const token = localStorage.getItem('access_token')
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/upload/image/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Upload failed')
      }

      const data = await res.json()
      setPreview(data.url)
      onImageUpload?.(data.url, data.path)
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleRemove = () => {
    setPreview(null)
    onImageUpload?.(null, null)
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {preview ? (
        <div className="relative group">
          <img
            src={preview}
            alt="Preview"
            className="w-full h-48 object-cover rounded-lg border border-border"
          />
          <button
            onClick={handleRemove}
            className="absolute top-2 right-2 bg-bg/90 text-red p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Remove image"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-subtle transition-colors"
        >
          {uploading ? (
            <div className="text-subtle">
              <div className="animate-spin w-8 h-8 border-2 border-subtle border-t-transparent rounded-full mx-auto mb-2" />
              <p className="text-sm">Uploading...</p>
            </div>
          ) : (
            <>
              <Upload className="w-8 h-8 text-subtle mx-auto mb-2" />
              <p className="text-sm text-subtle">Click to upload image</p>
              <p className="text-xs text-dim mt-1">JPEG, PNG, WebP (max 5MB)</p>
            </>
          )}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileSelect}
        className="hidden"
        disabled={uploading}
      />

      {error && (
        <p className="text-xs text-red">{error}</p>
      )}
    </div>
  )
}

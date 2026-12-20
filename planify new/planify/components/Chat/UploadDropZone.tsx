'use client'

import { useRef, useState } from 'react'
import { Upload, AlertCircle, CheckCircle } from 'lucide-react'

interface UploadDropZoneProps {
  onFilesSelected: (files: File[]) => Promise<void>
  acceptedFormats?: string[]
  maxFileSize?: number // in MB
}

const UploadDropZone = ({
  onFilesSelected,
  acceptedFormats = ['.pdf', '.docx', '.pptx', '.txt'],
  maxFileSize = 50, // 50 MB default
}: UploadDropZoneProps) => {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'success' | 'error' | null
    message: string
  }>({ type: null, message: '' })
  const fileInputRef = useRef<HTMLInputElement>(null)

  const validateFiles = (files: File[]): { valid: File[]; errors: string[] } => {
    const valid: File[] = []
    const errors: string[] = []

    files.forEach((file) => {
      // Check file type
      const ext = `.${file.name.split('.').pop()?.toLowerCase()}`
      if (!acceptedFormats.includes(ext)) {
        errors.push(`${file.name} has unsupported format`)
        return
      }

      // Check file size
      if (file.size > maxFileSize * 1024 * 1024) {
        errors.push(`${file.name} exceeds ${maxFileSize}MB limit`)
        return
      }

      valid.push(file)
    })

    return { valid, errors }
  }

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return

    const fileArray = Array.from(files)
    const { valid, errors } = validateFiles(fileArray)

    if (errors.length > 0) {
      setUploadStatus({
        type: 'error',
        message: errors.join(', '),
      })
      setTimeout(() => setUploadStatus({ type: null, message: '' }), 5000)
      return
    }

    setIsUploading(true)
    try {
      await onFilesSelected(valid)
      setUploadStatus({
        type: 'success',
        message: `Successfully uploaded ${valid.length} file(s)`,
      })
      setTimeout(() => setUploadStatus({ type: null, message: '' }), 3000)
    } catch (error) {
      setUploadStatus({
        type: 'error',
        message: 'Upload failed. Please try again.',
      })
      setTimeout(() => setUploadStatus({ type: null, message: '' }), 5000)
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="w-full">
      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        className={`relative p-6 rounded-lg border-2 border-dashed transition-all cursor-pointer ${
          isDragging
            ? 'border-cyan-500 bg-cyan-900/20'
            : 'border-gray-600 bg-gray-800/50 hover:border-gray-500 hover:bg-gray-800'
        } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={acceptedFormats.join(',')}
          onChange={(e) => handleFiles(e.target.files)}
          disabled={isUploading}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center gap-3 py-4">
          {isUploading ? (
            <>
              <div className="w-12 h-12 rounded-full border-4 border-gray-600 border-t-cyan-500 animate-spin" />
              <p className="text-sm text-gray-400">Uploading...</p>
            </>
          ) : (
            <>
              <Upload size={32} className="text-gray-400" />
              <div className="text-center">
                <p className="text-sm font-medium text-gray-200">
                  Drag files here or click to select
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {acceptedFormats.join(', ')} • Up to {maxFileSize}MB each
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Status Messages */}
      {uploadStatus.type && (
        <div
          className={`mt-3 p-3 rounded-lg flex items-center gap-2 text-sm ${
            uploadStatus.type === 'success'
              ? 'bg-green-900/20 text-green-400 border border-green-700'
              : 'bg-red-900/20 text-red-400 border border-red-700'
          }`}
        >
          {uploadStatus.type === 'success' ? (
            <CheckCircle size={16} />
          ) : (
            <AlertCircle size={16} />
          )}
          <p>{uploadStatus.message}</p>
        </div>
      )}
    </div>
  )
}

export default UploadDropZone

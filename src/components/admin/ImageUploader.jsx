import { useRef, useState } from 'react'
import { ImagePlus, Link2, Loader2, Trash2, UploadCloud } from 'lucide-react'
import {
  getFriendlyFirebaseError,
  uploadProjectImage,
} from '../../services/projectService'
import { validateImageFile } from '../../utils/validators'

export default function ImageUploader({
  imageUrl,
  imagePath,
  onChange,
  onUploadedPath,
  onUploadingChange,
  error,
}) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [uploadError, setUploadError] = useState('')
  const [showUrlInput, setShowUrlInput] = useState(false)

  const handleFile = async (file) => {
    if (!file) return
    const validationError = validateImageFile(file)
    if (validationError) {
      setUploadError(validationError)
      return
    }

    setUploadError('')
    setUploading(true)
    setProgress(0)
    onUploadingChange?.(true)

    try {
      const result = await uploadProjectImage(file, (pct) => setProgress(pct))
      onUploadedPath?.(result.imagePath)
      onChange({ imageUrl: result.imageUrl, imagePath: result.imagePath })
    } catch (err) {
      setUploadError(getFriendlyFirebaseError(err))
    } finally {
      setUploading(false)
      onUploadingChange?.(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setDragging(false)
    const file = event.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  const handleRemove = () => {
    setUploadError('')
    onChange({ imageUrl: '', imagePath: '' })
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label className="text-sm font-medium text-slate-200">
          Project Screenshot
        </label>
        <button
          type="button"
          onClick={() => setShowUrlInput((prev) => !prev)}
          className="inline-flex items-center gap-1 text-xs font-medium text-electric-400 transition-colors hover:text-electric-300"
        >
          <Link2 className="h-3.5 w-3.5" />
          {showUrlInput ? 'Hide URL input' : 'Use image URL instead'}
        </button>
      </div>

      {/* Preview */}
      {imageUrl ? (
        <div className="overflow-hidden rounded-xl border border-slate-700/80 bg-navy-950">
          <div className="relative aspect-video w-full overflow-hidden">
            <img
              src={imageUrl}
              alt="Project preview"
              className="h-full w-full object-cover"
            />
            {uploading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-navy-950/80 backdrop-blur-sm">
                <Loader2 className="h-6 w-6 animate-spin text-electric-400" />
                <p className="mt-2 text-xs font-medium text-white">
                  Uploading... {progress}%
                </p>
                <div className="mt-2 h-1.5 w-44 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-electric-500 transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 px-3.5 py-2.5">
            <span className="truncate font-mono text-[11px] text-slate-400">
              {imagePath ? `Storage: ${imagePath}` : 'External image URL'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-navy-800 px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-electric-400/50 hover:text-white disabled:opacity-50"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                Replace
              </button>
              <button
                type="button"
                disabled={uploading}
                onClick={handleRemove}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => !uploading && inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
              e.preventDefault()
              inputRef.current?.click()
            }
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
            dragging
              ? 'border-electric-400 bg-electric-500/10'
              : 'border-slate-700/80 bg-navy-950/60 hover:border-electric-400/50 hover:bg-navy-900/70'
          }`}
        >
          {uploading ? (
            <>
              <Loader2 className="h-7 w-7 animate-spin text-electric-400" />
              <p className="mt-3 text-sm font-medium text-white">
                Uploading to Firebase Storage... {progress}%
              </p>
              <div className="mt-2.5 h-1.5 w-52 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-electric-500 transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </>
          ) : (
            <>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-electric-400/25 bg-electric-500/10 text-electric-400">
                <UploadCloud className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-medium text-slate-200">
                Click to upload or drag &amp; drop a screenshot
              </p>
              <p className="mt-1 text-xs text-slate-500">
                JPG, PNG, WebP, or GIF · Max 5 MB
              </p>
            </>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {showUrlInput && (
        <input
          type="url"
          value={imageUrl}
          onChange={(e) =>
            onChange({ imageUrl: e.target.value, imagePath: '' })
          }
          placeholder="https://example.com/project-screenshot.png"
          className="input-field"
        />
      )}

      {(uploadError || error) && (
        <p className="text-xs font-medium text-rose-400">{uploadError || error}</p>
      )}
    </div>
  )
}

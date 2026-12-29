export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

export function isValidHttpUrl(value) {
  if (!value || !value.trim()) return true
  try {
    const parsed = new URL(value.trim())
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export function validateImageFile(file) {
  if (!file) return 'No file selected.'
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Only JPG, PNG, WebP, or GIF images are allowed.'
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Image must be smaller than 5 MB.'
  }
  return null
}

export function validateProjectForm(values) {
  const errors = {}

  const title = values.title?.trim() || ''
  if (!title) errors.title = 'Project title is required.'
  else if (title.length > 160) errors.title = 'Title must be 160 characters or fewer.'

  const category = values.category?.trim() || ''
  if (!category) errors.category = 'Project category is required.'
  else if (category.length > 80) errors.category = 'Category must be 80 characters or fewer.'

  const shortDescription = values.shortDescription?.trim() || ''
  if (!shortDescription) errors.shortDescription = 'Short description is required.'
  else if (shortDescription.length > 320) {
    errors.shortDescription = 'Short description must be 320 characters or fewer.'
  }

  const fullOverview = values.fullOverview?.trim() || ''
  if (!fullOverview) errors.fullOverview = 'Full project overview is required.'
  else if (fullOverview.length > 10000) {
    errors.fullOverview = 'Overview must be 10,000 characters or fewer.'
  }

  if ((values.problemStatement?.trim() || '').length > 5000) {
    errors.problemStatement = 'Problem statement must be 5,000 characters or fewer.'
  }

  if ((values.role?.trim() || '').length > 120) {
    errors.role = 'Role must be 120 characters or fewer.'
  }

  if (!isValidHttpUrl(values.githubUrl)) {
    errors.githubUrl = 'Enter a valid URL starting with https:// or http://.'
  }

  if (!isValidHttpUrl(values.liveDemoUrl)) {
    errors.liveDemoUrl = 'Enter a valid URL starting with https:// or http://.'
  }

  if (!isValidHttpUrl(values.imageUrl)) {
    errors.imageUrl = 'Enter a valid image URL starting with https:// or http://.'
  }

  const completionDate = values.completionDate?.trim() || ''
  if (!completionDate) {
    errors.completionDate = 'Completion date is required.'
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(completionDate)) {
    errors.completionDate = 'Use YYYY-MM-DD format.'
  }

  if (values.status !== 'Completed' && values.status !== 'In Progress') {
    errors.status = 'Select either Completed or In Progress.'
  }

  return errors
}

export function formatDisplayDate(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr || '—'
  const [year, month, day] = dateStr.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  if (Number.isNaN(date.getTime())) return dateStr
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function todayIsoDate() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function sanitizeFilename(name) {
  return (name || 'screenshot')
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80)
}

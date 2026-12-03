export const SKILL_CATEGORIES = [
  'Web Development', 'Programming', 'Design', 'Data Science', 'Marketing', 'Business', 'Other'
]
export const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert']

export function safeUrl(url) {
  if (!url) return ''
  return /^https?:\/\//i.test(url) ? url : `https://${url}`
}

export function profileFromApi(profile = {}) {
  return {
    name: profile.name || '',
    title: profile.title || '',
    email: profile.email || '',
    location: profile.location || '',
    bio: profile.bio || '',
    education: profile.education || [],
    experience: profile.experience || [],
    links: { github: '', linkedin: '', portfolio: '', ...(profile.links || {}) }
  }
}

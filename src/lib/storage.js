const KEY = 'pbr-phase1-data'
const THEME_KEY = 'pbr-theme'

export function loadAppData() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ok: true, data: null }
    return { ok: true, data: JSON.parse(raw) }
  } catch {
    return { ok: false, data: null }
  }
}

export function saveAppData(data) {
  localStorage.setItem(KEY, JSON.stringify(data))
}

export function clearAppData() {
  localStorage.removeItem(KEY)
}

export function loadThemePreference() {
  return localStorage.getItem(THEME_KEY) || 'dark'
}

export function saveThemePreference(theme) {
  localStorage.setItem(THEME_KEY, theme)
}

export function resolveTheme(preference) {
  if (preference === 'system') {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  }
  return preference
}

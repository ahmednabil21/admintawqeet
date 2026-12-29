import { computed, ref } from 'vue'

export type UiTheme = 'light' | 'dark'

const STORAGE_KEY = 'ui-theme'

function readTheme(): UiTheme {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

const theme = ref<UiTheme>(readTheme())

export function applyUiTheme(next: UiTheme) {
  theme.value = next
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = next
  document.documentElement.style.colorScheme = next
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    /* ignore */
  }
}

export function useUiTheme() {
  function toggleTheme() {
    applyUiTheme(theme.value === 'dark' ? 'light' : 'dark')
  }

  return {
    theme,
    isDark: computed(() => theme.value === 'dark'),
    toggleTheme,
  }
}

let context: AudioContext | null = null
let unlocked = false
let pending = false

function audioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  if (!context) context = new Ctor()
  return context
}

function tone(ctx: AudioContext, frequency: number, start: number, duration: number) {
  const oscillator = ctx.createOscillator()
  const gain = ctx.createGain()
  oscillator.type = 'sine'
  oscillator.frequency.value = frequency
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  oscillator.connect(gain)
  gain.connect(ctx.destination)
  oscillator.start(start)
  oscillator.stop(start + duration + 0.02)
}

function playNow() {
  const ctx = audioContext()
  if (!ctx) return
  const start = ctx.currentTime
  tone(ctx, 880, start, 0.12)
  tone(ctx, 1174, start + 0.14, 0.16)
}

export function unlockNotificationSound() {
  const ctx = audioContext()
  if (!ctx) return
  void ctx.resume().then(() => {
    unlocked = ctx.state === 'running'
    if (unlocked && pending) {
      pending = false
      playNow()
    }
  }).catch(() => {
    /* autoplay stays blocked until the next gesture */
  })
}

export function playNotificationSound() {
  const ctx = audioContext()
  if (!ctx) return
  if (ctx.state !== 'running') {
    pending = true
    if (unlocked) {
      void ctx.resume().then(() => {
        if (ctx.state === 'running') {
          pending = false
          playNow()
        }
      }).catch(() => {
        /* ignore */
      })
    }
    return
  }
  pending = false
  playNow()
}

export function bindNotificationSoundUnlock() {
  if (typeof window === 'undefined') return () => undefined
  const unlock = () => unlockNotificationSound()
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)
  return () => {
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
  }
}

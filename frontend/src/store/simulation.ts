import { create } from 'zustand'
import type { SimMode, SimulationParams, Particle, ExperimentRecord } from '../types'

const COLORS = ['#ff6b6b','#ffd93d','#6bcb77','#4d96ff','#c084fc','#f472b6','#38bdf8']
const STORAGE_KEY = 'particle-sim-experiments'

function loadFromStorage(): ExperimentRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveToStorage(records: ExperimentRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
  } catch {
    // ignore
  }
}

function randomParticles(count: number): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    position: [
      (Math.random() - 0.5) * 20,
      (Math.random() - 0.5) * 20,
      (Math.random() - 0.5) * 20,
    ] as [number, number, number],
    velocity: [
      (Math.random() - 0.5) * 2,
      (Math.random() - 0.5) * 2,
      (Math.random() - 0.5) * 2,
    ] as [number, number, number],
    mass: 0.5 + Math.random() * 2,
    color: COLORS[i % COLORS.length],
    radius: 0.15 + Math.random() * 0.35,
  }))
}

function generateId(): string {
  return 'exp_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8)
}

interface SimStore extends SimulationParams {
  particles: Particle[]
  fps: number
  totalEnergy: number
  experiments: ExperimentRecord[]
  experimentBookOpen: boolean
  setMode: (mode: SimMode) => void
  setParticleCount: (count: number) => void
  setParam: <K extends keyof SimulationParams>(key: K, value: SimulationParams[K]) => void
  reset: () => void
  setFps: (fps: number) => void
  setTotalEnergy: (e: number) => void
  applyPreset: (preset: Partial<SimulationParams>) => void
  saveExperiment: (name: string, notes?: string) => ExperimentRecord
  deleteExperiment: (id: string) => void
  loadExperiment: (id: string) => void
  updateExperimentNotes: (id: string, notes: string) => void
  setExperimentBookOpen: (open: boolean) => void
}

export const useSimStore = create<SimStore>((set, get) => ({
  mode: 'gravity',
  particleCount: 300,
  gravity: 9.8,
  damping: 0.02,
  bounce: 0.7,
  attractorStrength: 5,
  slowMotion: false,
  paused: false,
  particles: randomParticles(300),
  fps: 0,
  totalEnergy: 0,
  experiments: loadFromStorage(),
  experimentBookOpen: false,
  setMode: (mode) => set({ mode }),
  setParticleCount: (count) => set({ particleCount: count, particles: randomParticles(count) }),
  setParam: (key, value) => set({ [key]: value } as any),
  reset: () => {
    const { particleCount } = get()
    set({ particles: randomParticles(particleCount) })
  },
  setFps: (fps) => set({ fps }),
  setTotalEnergy: (e) => set({ totalEnergy: e }),
  applyPreset: (preset) => {
    set({ ...preset } as any)
    const { particleCount } = get()
    set({ particles: randomParticles(particleCount) })
  },
  saveExperiment: (name, notes = '') => {
    const s = get()
    const now = Date.now()
    const record: ExperimentRecord = {
      id: generateId(),
      name: name || `实验 ${new Date(now).toLocaleString('zh-CN', { hour12: false })}`,
      notes,
      params: {
        mode: s.mode,
        particleCount: s.particleCount,
        gravity: s.gravity,
        damping: s.damping,
        bounce: s.bounce,
        attractorStrength: s.attractorStrength,
        slowMotion: s.slowMotion,
        paused: s.paused,
      },
      snapshot: {
        totalEnergy: s.totalEnergy,
        fps: s.fps,
        timestamp: now,
      },
      createdAt: now,
      updatedAt: now,
    }
    const experiments = [record, ...s.experiments]
    set({ experiments })
    saveToStorage(experiments)
    return record
  },
  deleteExperiment: (id) => {
    const experiments = get().experiments.filter(e => e.id !== id)
    set({ experiments })
    saveToStorage(experiments)
  },
  loadExperiment: (id) => {
    const record = get().experiments.find(e => e.id === id)
    if (!record) return
    const { params } = record
    set({
      mode: params.mode,
      particleCount: params.particleCount,
      gravity: params.gravity,
      damping: params.damping,
      bounce: params.bounce,
      attractorStrength: params.attractorStrength,
      slowMotion: params.slowMotion,
      paused: params.paused,
      particles: randomParticles(params.particleCount),
    })
  },
  updateExperimentNotes: (id, notes) => {
    const experiments = get().experiments.map(e =>
      e.id === id ? { ...e, notes, updatedAt: Date.now() } : e
    )
    set({ experiments })
    saveToStorage(experiments)
  },
  setExperimentBookOpen: (open) => set({ experimentBookOpen: open }),
}))

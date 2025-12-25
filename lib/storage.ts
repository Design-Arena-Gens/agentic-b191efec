// In-memory storage for demo purposes
// In production, use Vercel KV or a database

interface StorageData {
  tokens: any | null
  schedules: Schedule[]
  videos: VideoJob[]
}

export interface Schedule {
  id: string
  time: string
  enabled: boolean
  topic?: string
}

export interface VideoJob {
  id: string
  status: 'pending' | 'generating' | 'uploading' | 'completed' | 'failed'
  title: string
  description: string
  scheduledFor: string
  videoPath?: string
  error?: string
  tags?: string[]
}

const storage: StorageData = {
  tokens: null,
  schedules: [],
  videos: [],
}

export const Storage = {
  // Tokens
  async setTokens(tokens: any) {
    storage.tokens = tokens
  },

  async getTokens() {
    return storage.tokens
  },

  async clearTokens() {
    storage.tokens = null
  },

  // Schedules
  async getSchedules(): Promise<Schedule[]> {
    return storage.schedules
  },

  async addSchedule(schedule: Schedule) {
    storage.schedules.push(schedule)
  },

  async updateSchedule(id: string, updates: Partial<Schedule>) {
    const index = storage.schedules.findIndex((s) => s.id === id)
    if (index !== -1) {
      storage.schedules[index] = { ...storage.schedules[index], ...updates }
    }
  },

  async deleteSchedule(id: string) {
    storage.schedules = storage.schedules.filter((s) => s.id !== id)
  },

  // Videos
  async getVideos(): Promise<VideoJob[]> {
    return storage.videos
  },

  async addVideo(video: VideoJob) {
    storage.videos.unshift(video)
  },

  async updateVideo(id: string, updates: Partial<VideoJob>) {
    const index = storage.videos.findIndex((v) => v.id === id)
    if (index !== -1) {
      storage.videos[index] = { ...storage.videos[index], ...updates }
    }
  },

  async getVideoById(id: string): Promise<VideoJob | undefined> {
    return storage.videos.find((v) => v.id === id)
  },
}

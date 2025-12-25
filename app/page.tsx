'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Schedule {
  id: string
  time: string
  enabled: boolean
  topic?: string
}

interface VideoJob {
  id: string
  status: 'pending' | 'generating' | 'uploading' | 'completed' | 'failed'
  title: string
  scheduledFor: string
  error?: string
}

export default function Home() {
  const [isConnected, setIsConnected] = useState(false)
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [videos, setVideos] = useState<VideoJob[]>([])
  const [newScheduleTime, setNewScheduleTime] = useState('09:00')
  const [newScheduleTopic, setNewScheduleTopic] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkConnection()
    loadSchedules()
    loadVideos()
  }, [])

  const checkConnection = async () => {
    try {
      const res = await fetch('/api/youtube/status')
      const data = await res.json()
      setIsConnected(data.connected)
    } catch (error) {
      console.error('Failed to check connection:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadSchedules = async () => {
    try {
      const res = await fetch('/api/schedules')
      if (res.ok) {
        const data = await res.json()
        setSchedules(data.schedules || [])
      }
    } catch (error) {
      console.error('Failed to load schedules:', error)
    }
  }

  const loadVideos = async () => {
    try {
      const res = await fetch('/api/videos')
      if (res.ok) {
        const data = await res.json()
        setVideos(data.videos || [])
      }
    } catch (error) {
      console.error('Failed to load videos:', error)
    }
  }

  const connectYouTube = () => {
    window.location.href = '/api/youtube/auth'
  }

  const addSchedule = async () => {
    try {
      const res = await fetch('/api/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          time: newScheduleTime,
          topic: newScheduleTopic || undefined
        })
      })
      if (res.ok) {
        loadSchedules()
        setNewScheduleTime('09:00')
        setNewScheduleTopic('')
      }
    } catch (error) {
      console.error('Failed to add schedule:', error)
    }
  }

  const toggleSchedule = async (id: string, enabled: boolean) => {
    try {
      await fetch(`/api/schedules/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: !enabled })
      })
      loadSchedules()
    } catch (error) {
      console.error('Failed to toggle schedule:', error)
    }
  }

  const deleteSchedule = async (id: string) => {
    try {
      await fetch(`/api/schedules/${id}`, { method: 'DELETE' })
      loadSchedules()
    } catch (error) {
      console.error('Failed to delete schedule:', error)
    }
  }

  const generateNow = async () => {
    try {
      const res = await fetch('/api/videos/generate', { method: 'POST' })
      if (res.ok) {
        alert('Video generation started!')
        loadVideos()
      }
    } catch (error) {
      console.error('Failed to generate video:', error)
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            🎥 YouTube Automation Agent
          </h1>
          <p className="text-gray-300 text-lg">
            AI-powered video creation and scheduling for YouTube
          </p>
        </div>

        {/* Connection Status */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className={`w-4 h-4 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <div>
                <h2 className="text-xl font-semibold">YouTube Account</h2>
                <p className="text-gray-600">
                  {isConnected ? 'Connected' : 'Not connected'}
                </p>
              </div>
            </div>
            {!isConnected && (
              <button
                onClick={connectYouTube}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-6 rounded-lg transition"
              >
                Connect YouTube
              </button>
            )}
          </div>
        </div>

        {isConnected && (
          <>
            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
              <h2 className="text-2xl font-semibold mb-4">Quick Actions</h2>
              <button
                onClick={generateNow}
                className="bg-primary hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition"
              >
                🎬 Generate & Upload Video Now
              </button>
            </div>

            {/* Schedule Management */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
              <h2 className="text-2xl font-semibold mb-4">Schedule Videos</h2>

              <div className="flex gap-4 mb-6">
                <input
                  type="time"
                  value={newScheduleTime}
                  onChange={(e) => setNewScheduleTime(e.target.value)}
                  className="border rounded-lg px-4 py-2"
                />
                <input
                  type="text"
                  value={newScheduleTopic}
                  onChange={(e) => setNewScheduleTopic(e.target.value)}
                  placeholder="Topic (optional - AI will find trends)"
                  className="border rounded-lg px-4 py-2 flex-1"
                />
                <button
                  onClick={addSchedule}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition"
                >
                  Add Schedule
                </button>
              </div>

              <div className="space-y-3">
                {schedules.length === 0 ? (
                  <p className="text-gray-500">No schedules yet. Add one above!</p>
                ) : (
                  schedules.map((schedule) => (
                    <div
                      key={schedule.id}
                      className="flex items-center justify-between bg-gray-50 p-4 rounded-lg"
                    >
                      <div className="flex items-center space-x-4">
                        <input
                          type="checkbox"
                          checked={schedule.enabled}
                          onChange={() => toggleSchedule(schedule.id, schedule.enabled)}
                          className="w-5 h-5"
                        />
                        <div>
                          <p className="font-semibold">{schedule.time} daily</p>
                          {schedule.topic && (
                            <p className="text-sm text-gray-600">Topic: {schedule.topic}</p>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => deleteSchedule(schedule.id)}
                        className="text-red-600 hover:text-red-800 font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Video Jobs */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-semibold mb-4">Recent Videos</h2>

              <div className="space-y-3">
                {videos.length === 0 ? (
                  <p className="text-gray-500">No videos yet.</p>
                ) : (
                  videos.map((video) => (
                    <div
                      key={video.id}
                      className="flex items-center justify-between bg-gray-50 p-4 rounded-lg"
                    >
                      <div>
                        <p className="font-semibold">{video.title}</p>
                        <p className="text-sm text-gray-600">
                          Scheduled: {new Date(video.scheduledFor).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            video.status === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : video.status === 'failed'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {video.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}

        {/* Features */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 text-white">
            <div className="text-4xl mb-3">🤖</div>
            <h3 className="text-xl font-semibold mb-2">AI Video Generation</h3>
            <p className="text-gray-300">
              Automatically creates engaging videos using AI based on trending topics
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 text-white">
            <div className="text-4xl mb-3">📊</div>
            <h3 className="text-xl font-semibold mb-2">Trend Analysis</h3>
            <p className="text-gray-300">
              Analyzes YouTube trends and creates content that follows viral patterns
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 text-white">
            <div className="text-4xl mb-3">⏰</div>
            <h3 className="text-xl font-semibold mb-2">Smart Scheduling</h3>
            <p className="text-gray-300">
              Schedule videos at optimal times for maximum engagement and reach
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}

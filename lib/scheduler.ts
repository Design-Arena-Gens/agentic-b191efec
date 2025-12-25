import { Storage, Schedule } from './storage'

// This will be called by a cron job or interval
export async function checkSchedules() {
  const schedules = await Storage.getSchedules()
  const now = new Date()
  const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`

  for (const schedule of schedules) {
    if (schedule.enabled && schedule.time === currentTime) {
      // Trigger video generation
      await triggerVideoGeneration(schedule)
    }
  }
}

async function triggerVideoGeneration(schedule: Schedule) {
  try {
    console.log(`Triggering video generation for schedule ${schedule.id}`)

    // Call the video generation endpoint
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/videos/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        topic: schedule.topic,
      }),
    })

    if (!response.ok) {
      console.error(`Failed to trigger video generation: ${response.statusText}`)
    }
  } catch (error) {
    console.error('Error triggering video generation:', error)
  }
}

// Check every minute
export function startScheduler() {
  setInterval(checkSchedules, 60 * 1000)
  console.log('Scheduler started')
}

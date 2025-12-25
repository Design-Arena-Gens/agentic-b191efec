import { NextRequest, NextResponse } from 'next/server'
import { Storage } from '@/lib/storage'
import { randomUUID } from 'crypto'
import { setCredentials, getTrendingVideos, uploadVideo } from '@/lib/youtube'
import { analyzeTrends, generateVideoScript, generateVoiceover } from '@/lib/ai'
import { generateVideo, createDemoVideo } from '@/lib/video-generator'
import fs from 'fs'
import path from 'path'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    const { topic } = body

    // Check if YouTube is connected
    const tokens = await Storage.getTokens()
    if (!tokens) {
      return NextResponse.json(
        { error: 'YouTube account not connected' },
        { status: 400 }
      )
    }

    // Create video job
    const videoJob = {
      id: randomUUID(),
      status: 'pending' as const,
      title: 'Generating...',
      description: '',
      scheduledFor: new Date().toISOString(),
    }

    await Storage.addVideo(videoJob)

    // Start async generation process
    generateAndUploadVideo(videoJob.id, tokens, topic).catch((error) => {
      console.error('Video generation failed:', error)
      Storage.updateVideo(videoJob.id, {
        status: 'failed',
        error: error.message,
      })
    })

    return NextResponse.json({ videoJob }, { status: 202 })
  } catch (error: any) {
    console.error('Error starting video generation:', error)
    return NextResponse.json(
      { error: 'Failed to start video generation' },
      { status: 500 }
    )
  }
}

async function generateAndUploadVideo(
  videoId: string,
  tokens: any,
  customTopic?: string
) {
  try {
    // Update status
    await Storage.updateVideo(videoId, { status: 'generating' })

    // Set YouTube credentials
    setCredentials(tokens)

    let videoIdea: any

    if (customTopic) {
      // Use custom topic
      videoIdea = {
        title: `Amazing ${customTopic} Content`,
        description: `Discover the latest insights about ${customTopic}!`,
        tags: [customTopic, 'trending', 'viral', 'mustwatch'],
      }
    } else {
      // Analyze trends
      const trendingVideos = await getTrendingVideos()
      const analysis = await analyzeTrends(trendingVideos)
      videoIdea = analysis.videoIdea
    }

    // Generate script
    const script = await generateVideoScript(videoIdea.title, 60)

    // Update job with details
    await Storage.updateVideo(videoId, {
      title: videoIdea.title,
      description: videoIdea.description,
      tags: videoIdea.tags,
    })

    // Generate voiceover
    let audioPath: string | undefined
    try {
      const audioDir = path.join(process.cwd(), 'tmp', 'audio')
      if (!fs.existsSync(audioDir)) {
        fs.mkdirSync(audioDir, { recursive: true })
      }

      audioPath = path.join(audioDir, `${videoId}.mp3`)
      const narration = [script.hook, ...script.scenes.map((s: any) => s.narration), script.cta].join(' ')
      const audioBuffer = await generateVoiceover(narration)
      fs.writeFileSync(audioPath, audioBuffer)
    } catch (error) {
      console.error('Failed to generate voiceover:', error)
      audioPath = undefined
    }

    // Generate video
    let videoPath: string
    try {
      videoPath = await generateVideo(script, videoIdea.title, audioPath)
    } catch (error) {
      console.error('Failed to generate full video, using demo video:', error)
      videoPath = await createDemoVideo(videoIdea.title)
    }

    await Storage.updateVideo(videoId, { videoPath })

    // Upload to YouTube
    await Storage.updateVideo(videoId, { status: 'uploading' })

    const uploadResult = await uploadVideo(
      videoPath,
      videoIdea.title,
      videoIdea.description,
      videoIdea.tags
    )

    // Clean up files
    if (fs.existsSync(videoPath)) {
      fs.unlinkSync(videoPath)
    }
    if (audioPath && fs.existsSync(audioPath)) {
      fs.unlinkSync(audioPath)
    }

    // Mark as completed
    await Storage.updateVideo(videoId, {
      status: 'completed',
    })

    console.log('Video uploaded successfully:', uploadResult.id)
  } catch (error: any) {
    console.error('Error in video generation pipeline:', error)
    await Storage.updateVideo(videoId, {
      status: 'failed',
      error: error.message,
    })
    throw error
  }
}

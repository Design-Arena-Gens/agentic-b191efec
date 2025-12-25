import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'demo-key',
})

export async function analyzeTrends(trendingVideos: any[]) {
  const topics = trendingVideos
    .slice(0, 20)
    .map((v) => v.snippet?.title)
    .filter(Boolean)

  const prompt = `Based on these trending YouTube videos, identify the top 3 trending topics and suggest a unique video idea that combines elements from these trends:

Trending videos:
${topics.join('\n')}

Provide a JSON response with:
{
  "trendingTopics": ["topic1", "topic2", "topic3"],
  "videoIdea": {
    "title": "engaging title",
    "description": "detailed description",
    "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"]
  }
}`

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: 'You are a YouTube content strategist expert at identifying trends and creating viral content ideas.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      response_format: { type: 'json_object' },
    })

    const result = JSON.parse(completion.choices[0].message.content || '{}')
    return result
  } catch (error) {
    console.error('Error analyzing trends:', error)
    // Fallback
    return {
      trendingTopics: ['Technology', 'Entertainment', 'Education'],
      videoIdea: {
        title: 'Amazing Content You Need to See',
        description: 'Discover the latest trends and insights in this must-watch video!',
        tags: ['trending', 'viral', 'mustwatch', 'amazing', 'content'],
      },
    }
  }
}

export async function generateVideoScript(topic: string, duration: number = 60) {
  const prompt = `Create an engaging ${duration}-second video script about: ${topic}

The script should be:
- Attention-grabbing from the first second
- Educational and entertaining
- Include timestamps for different scenes
- Optimized for short-form content

Provide a JSON response with:
{
  "hook": "opening line",
  "scenes": [
    {"timestamp": "0-5s", "narration": "text", "visuals": "description"},
    {"timestamp": "5-15s", "narration": "text", "visuals": "description"}
  ],
  "cta": "call to action"
}`

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: 'You are a professional video script writer specializing in viral short-form content.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      response_format: { type: 'json_object' },
    })

    return JSON.parse(completion.choices[0].message.content || '{}')
  } catch (error) {
    console.error('Error generating script:', error)
    return {
      hook: 'You won\'t believe what happens next!',
      scenes: [
        { timestamp: '0-5s', narration: 'Introduction to topic', visuals: 'Eye-catching opening' },
        { timestamp: '5-30s', narration: 'Main content', visuals: 'Engaging visuals' },
        { timestamp: '30-60s', narration: 'Conclusion', visuals: 'Strong finish' },
      ],
      cta: 'Like and subscribe for more!',
    }
  }
}

export async function generateVoiceover(text: string): Promise<Buffer> {
  try {
    const mp3 = await openai.audio.speech.create({
      model: 'tts-1',
      voice: 'alloy',
      input: text,
    })

    const buffer = Buffer.from(await mp3.arrayBuffer())
    return buffer
  } catch (error) {
    console.error('Error generating voiceover:', error)
    throw error
  }
}

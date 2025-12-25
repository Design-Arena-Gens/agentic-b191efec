import { google } from 'googleapis'

export const oauth2Client = new google.auth.OAuth2(
  process.env.YOUTUBE_CLIENT_ID,
  process.env.YOUTUBE_CLIENT_SECRET,
  process.env.YOUTUBE_REDIRECT_URI
)

export const youtube = google.youtube({
  version: 'v3',
  auth: oauth2Client,
})

export function getAuthUrl() {
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: [
      'https://www.googleapis.com/auth/youtube.upload',
      'https://www.googleapis.com/auth/youtube',
      'https://www.googleapis.com/auth/youtube.force-ssl',
    ],
  })
}

export async function getTokensFromCode(code: string) {
  const { tokens } = await oauth2Client.getToken(code)
  return tokens
}

export function setCredentials(tokens: any) {
  oauth2Client.setCredentials(tokens)
}

export async function uploadVideo(
  filePath: string,
  title: string,
  description: string,
  tags: string[]
) {
  const res = await youtube.videos.insert({
    part: ['snippet', 'status'],
    requestBody: {
      snippet: {
        title,
        description,
        tags,
        categoryId: '22', // People & Blogs
      },
      status: {
        privacyStatus: 'public',
      },
    },
    media: {
      body: require('fs').createReadStream(filePath),
    },
  })

  return res.data
}

export async function getTrendingVideos() {
  const res = await youtube.videos.list({
    part: ['snippet', 'statistics'],
    chart: 'mostPopular',
    regionCode: 'US',
    maxResults: 50,
  })

  return res.data.items || []
}

export async function searchTrendingTopics(query: string) {
  const res = await youtube.search.list({
    part: ['snippet'],
    q: query,
    type: ['video'],
    order: 'viewCount',
    maxResults: 20,
    publishedAfter: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  })

  return res.data.items || []
}

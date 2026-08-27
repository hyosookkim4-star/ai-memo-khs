import { GoogleGenerativeAI } from '@google/generative-ai'
import { NextResponse } from 'next/server'

const GEMINI_MODEL = 'gemini-3.6-flash'
const MAX_CONTENT_LENGTH = 20000

interface SummarizeRequest {
  title?: unknown
  content?: unknown
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      { error: 'Gemini API 키가 설정되어 있지 않습니다.' },
      { status: 500 }
    )
  }

  let body: SummarizeRequest
  try {
    body = (await request.json()) as SummarizeRequest
  } catch {
    return NextResponse.json(
      { error: '요청 본문을 읽을 수 없습니다.' },
      { status: 400 }
    )
  }

  const title = typeof body.title === 'string' ? body.title.trim() : ''
  const content = typeof body.content === 'string' ? body.content.trim() : ''

  if (!content) {
    return NextResponse.json(
      { error: '요약할 메모 내용이 없습니다.' },
      { status: 400 }
    )
  }

  if (content.length > MAX_CONTENT_LENGTH) {
    return NextResponse.json(
      { error: '메모가 너무 길어 요약할 수 없습니다.' },
      { status: 400 }
    )
  }

  const prompt = `당신은 메모 요약 도우미입니다.
아래 메모를 한국어로 3~5문장 또는 불릿 목록으로 간결하게 요약하세요.
본문에 없는 사실은 추가하지 마세요.
제목과 내용을 참고하되, 요약문만 출력하세요.

제목: ${title || '(제목 없음)'}

내용:
${content}`

  try {
    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL })
    const result = await model.generateContent(prompt)
    const summary = result.response.text().trim()

    if (!summary) {
      return NextResponse.json(
        { error: '요약을 생성하지 못했습니다. 잠시 후 다시 시도해 주세요.' },
        { status: 502 }
      )
    }

    return NextResponse.json({ summary })
  } catch (error) {
    console.error('Gemini summarize failed:', error)
    return NextResponse.json(
      {
        error: '요약 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
      },
      { status: 502 }
    )
  }
}

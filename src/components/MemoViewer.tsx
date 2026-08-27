'use client'

import { useEffect, useCallback, useState } from 'react'
import { Memo, MEMO_CATEGORIES } from '@/types/memo'
import MarkdownContent from './MarkdownContent'

interface MemoViewerProps {
  memo: Memo | null
  isOpen: boolean
  onClose: () => void
  onEdit: (memo: Memo) => void
}

export default function MemoViewer({
  memo,
  isOpen,
  onClose,
  onEdit,
}: MemoViewerProps) {
  const [summary, setSummary] = useState('')
  const [isSummarizing, setIsSummarizing] = useState(false)
  const [summaryError, setSummaryError] = useState('')
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    },
    [onClose]
  )

  useEffect(() => {
    if (!isOpen) return
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, handleKeyDown])

  useEffect(() => {
    setSummary('')
    setSummaryError('')
    setIsSummarizing(false)
  }, [memo?.id, isOpen])

  const handleSummarize = useCallback(async () => {
    if (!memo || isSummarizing) return

    setIsSummarizing(true)
    setSummaryError('')

    try {
      const response = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: memo.title,
          content: memo.content,
        }),
      })

      const data = (await response.json()) as {
        summary?: string
        error?: string
      }

      if (!response.ok || !data.summary) {
        setSummaryError(data.error || '요약을 생성하지 못했습니다.')
        return
      }

      setSummary(data.summary)
    } catch {
      setSummaryError('요약 요청에 실패했습니다. 네트워크를 확인해 주세요.')
    } finally {
      setIsSummarizing(false)
    }
  }, [memo, isSummarizing])

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      personal: 'bg-blue-100 text-blue-800',
      work: 'bg-green-100 text-green-800',
      study: 'bg-purple-100 text-purple-800',
      idea: 'bg-yellow-100 text-yellow-800',
      other: 'bg-gray-100 text-gray-800',
    }
    return colors[category as keyof typeof colors] || colors.other
  }

  if (!isOpen || !memo) return null

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
      data-testid="memo-viewer-overlay"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="memo-viewer-title"
        className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
        data-testid="memo-viewer"
      >
        <div className="p-6">
          <div className="flex justify-between items-start mb-6">
            <div className="flex-1 pr-4">
              <h2
                id="memo-viewer-title"
                className="text-xl font-semibold text-gray-900 mb-3"
              >
                {memo.title}
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(memo.category)}`}
                >
                  {MEMO_CATEGORIES[
                    memo.category as keyof typeof MEMO_CATEGORIES
                  ] || memo.category}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="닫기"
              data-testid="memo-viewer-close"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <div className="mb-6 space-y-1 text-sm text-gray-500">
            <p>작성일: {formatDate(memo.createdAt)}</p>
            <p>수정일: {formatDate(memo.updatedAt)}</p>
          </div>

          <div className="mb-6" data-testid="memo-viewer-content">
            <MarkdownContent content={memo.content} />
          </div>

          <div className="mb-6 rounded-lg border border-blue-100 bg-blue-50 p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-gray-900">AI 요약</h3>
              <button
                type="button"
                onClick={handleSummarize}
                disabled={isSummarizing}
                className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                data-testid="memo-summarize-btn"
              >
                {isSummarizing
                  ? '요약 중...'
                  : summary
                    ? '다시 요약'
                    : '요약하기'}
              </button>
            </div>
            {isSummarizing && (
              <p className="text-sm text-gray-600">
                Gemini가 메모를 요약하고 있습니다...
              </p>
            )}
            {summaryError && (
              <p
                className="text-sm text-red-600"
                data-testid="memo-summary-error"
              >
                {summaryError}
              </p>
            )}
            {summary && !isSummarizing && (
              <div data-testid="memo-summary">
                <MarkdownContent content={summary} />
              </div>
            )}
            {!summary && !summaryError && !isSummarizing && (
              <p className="text-sm text-gray-500">
                버튼을 누르면 이 메모의 핵심 내용을 요약합니다.
              </p>
            )}
          </div>

          {memo.tags.length > 0 && (
            <div className="flex gap-2 flex-wrap mb-6">
              {memo.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
            >
              닫기
            </button>
            <button
              type="button"
              onClick={() => onEdit(memo)}
              className="flex-1 px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors"
              data-testid="memo-viewer-edit"
            >
              편집
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

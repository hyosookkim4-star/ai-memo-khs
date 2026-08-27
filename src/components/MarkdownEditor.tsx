'use client'

import { useRef, useState } from 'react'
import MarkdownContent from './MarkdownContent'

interface MarkdownEditorProps {
  id?: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

type EditorTab = 'write' | 'preview'

export default function MarkdownEditor({
  id = 'content',
  value,
  onChange,
  placeholder = '마크다운으로 메모를 작성하세요',
}: MarkdownEditorProps) {
  const [tab, setTab] = useState<EditorTab>('write')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const insertMarkdown = (before: string, after = '', fallback = '텍스트') => {
    const textarea = textareaRef.current
    if (!textarea) {
      onChange(`${value}${before}${fallback}${after}`)
      return
    }

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selected = value.slice(start, end) || fallback
    const next =
      value.slice(0, start) + before + selected + after + value.slice(end)
    onChange(next)

    requestAnimationFrame(() => {
      textarea.focus()
      const cursor = start + before.length + selected.length + after.length
      textarea.setSelectionRange(cursor, cursor)
    })
  }

  return (
    <div data-testid="markdown-editor">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex rounded-lg border border-gray-200 overflow-hidden">
          <button
            type="button"
            onClick={() => setTab('write')}
            className={`px-3 py-1.5 text-sm ${
              tab === 'write'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
            data-testid="markdown-tab-write"
          >
            작성
          </button>
          <button
            type="button"
            onClick={() => setTab('preview')}
            className={`px-3 py-1.5 text-sm ${
              tab === 'preview'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
            data-testid="markdown-tab-preview"
          >
            미리보기
          </button>
        </div>

        {tab === 'write' && (
          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => insertMarkdown('## ', '', '제목')}
              className="px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded"
              aria-label="제목"
            >
              H
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('**', '**', '굵게')}
              className="px-2 py-1 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded"
              aria-label="굵게"
            >
              B
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('*', '*', '기울임')}
              className="px-2 py-1 text-xs italic text-gray-600 hover:bg-gray-100 rounded"
              aria-label="기울임"
            >
              I
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('- ', '', '항목')}
              className="px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded"
              aria-label="목록"
            >
              목록
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('[', '](https://)', '링크')}
              className="px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded"
              aria-label="링크"
            >
              링크
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('`', '`', '코드')}
              className="px-2 py-1 text-xs font-mono text-gray-600 hover:bg-gray-100 rounded"
              aria-label="코드"
            >
              {'</>'}
            </button>
          </div>
        )}
      </div>

      {tab === 'write' ? (
        <textarea
          ref={textareaRef}
          id={id}
          value={value}
          onChange={e => onChange(e.target.value)}
          className="placeholder-gray-400 text-gray-900 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none min-h-[180px]"
          placeholder={placeholder}
          rows={8}
          required
          data-testid="markdown-textarea"
        />
      ) : (
        <div
          className="min-h-[180px] px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
          data-testid="markdown-preview"
        >
          {value.trim() ? (
            <MarkdownContent content={value} />
          ) : (
            <p className="text-sm text-gray-400">미리볼 내용이 없습니다.</p>
          )}
        </div>
      )}
    </div>
  )
}

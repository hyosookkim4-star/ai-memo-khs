'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface MarkdownContentProps {
  content: string
  className?: string
  interactive?: boolean
}

export default function MarkdownContent({
  content,
  className = '',
  interactive = true,
}: MarkdownContentProps) {
  return (
    <div
      className={`markdown-body prose prose-sm max-w-none text-gray-700 ${className}`}
      data-testid="markdown-content"
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) =>
            interactive ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={e => e.stopPropagation()}
              >
                {children}
              </a>
            ) : (
              <span className="text-blue-600 underline">{children}</span>
            ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}

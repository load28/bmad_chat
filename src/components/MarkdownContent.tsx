'use client'

/**
 * MarkdownContent Component - Safe markdown rendering
 * FR21: 마크다운 메시지 작성 지원
 * NFR15: XSS 방어
 * NFR28: Component is pure rendering only
 */

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { Components } from 'react-markdown'

interface MarkdownContentProps {
  content: string
}

// Custom components for styling
const components: Components = {
  // Links open in new tab
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-indigo-600 hover:text-indigo-800 underline"
    >
      {children}
    </a>
  ),
  // Code blocks
  code: ({ className, children, ...props }) => {
    const isInline = !className
    if (isInline) {
      return (
        <code
          className="px-1 py-0.5 bg-gray-100 text-gray-800 rounded text-sm font-mono"
          {...props}
        >
          {children}
        </code>
      )
    }
    return (
      <code
        className={`block p-3 bg-gray-900 text-gray-100 rounded-lg text-sm font-mono overflow-x-auto ${className ?? ''}`}
        {...props}
      >
        {children}
      </code>
    )
  },
  // Pre blocks (code block container)
  pre: ({ children }) => (
    <pre className="my-2 overflow-hidden rounded-lg">{children}</pre>
  ),
  // Paragraphs
  p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
  // Lists
  ul: ({ children }) => (
    <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>
  ),
  li: ({ children }) => <li className="text-sm">{children}</li>,
  // Blockquotes
  blockquote: ({ children }) => (
    <blockquote className="border-l-4 border-gray-300 pl-4 my-2 text-gray-600 italic">
      {children}
    </blockquote>
  ),
  // Headers (discouraged in chat but supported)
  h1: ({ children }) => (
    <h1 className="text-lg font-bold mb-2">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-base font-bold mb-2">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-sm font-bold mb-2">{children}</h3>
  ),
  // Horizontal rule
  hr: () => <hr className="my-4 border-gray-200" />,
  // Strong/Bold
  strong: ({ children }) => (
    <strong className="font-semibold">{children}</strong>
  ),
  // Emphasis/Italic
  em: ({ children }) => <em className="italic">{children}</em>,
  // Strikethrough
  del: ({ children }) => <del className="line-through">{children}</del>,
  // Tables (from GFM)
  table: ({ children }) => (
    <div className="overflow-x-auto my-2">
      <table className="min-w-full border-collapse border border-gray-200 text-sm">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-gray-50">{children}</thead>,
  tbody: ({ children }) => <tbody>{children}</tbody>,
  tr: ({ children }) => <tr className="border-b border-gray-200">{children}</tr>,
  th: ({ children }) => (
    <th className="px-3 py-2 text-left font-medium text-gray-700 border border-gray-200">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-3 py-2 border border-gray-200">{children}</td>
  ),
}

export function MarkdownContent({ content }: MarkdownContentProps) {
  return (
    <div className="prose prose-sm max-w-none">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  )
}

export default MarkdownContent

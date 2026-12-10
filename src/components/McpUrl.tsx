import { useEffect, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { mcpUrl } from '../lib/site'

export async function copyText(s: string) {
  try {
    await navigator.clipboard.writeText(s)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = s
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    ta.remove()
  }
}

/** The connector URL as a copy pill. */
export function McpUrl({ tone = 'light', className = '', label = true }: { tone?: 'light' | 'dark'; className?: string; label?: boolean }) {
  const [copied, setCopied] = useState(false)
  const [url, setUrl] = useState('')
  useEffect(() => setUrl(mcpUrl()), [])
  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(t)
  }, [copied])
  return (
    <button
      type="button"
      className={`mcp-url ${tone} ${className}`}
      onClick={async () => {
        await copyText(url)
        setCopied(true)
      }}
      aria-label={`Copy the connector URL ${url}`}
      title={url}
    >
      {label && <b>MCP</b>}
      <span className="font-mono" aria-live="polite">
        {copied ? 'Copied' : url.replace(/^https:\/\//, '')}
      </span>
      {copied ? <Check size={14} /> : <Copy size={14} />}
    </button>
  )
}

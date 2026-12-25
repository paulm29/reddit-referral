import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

export function copyCodeToClipboard(code: string) {
  return navigator.clipboard.writeText(code)
}

export function CopyableCode({ code }: { code: string | null }) {
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)

  async function handleCopy() {
    if (!code) {
      return
    }

    setCopied(false)
    setCopyError(false)

    try {
      await copyCodeToClipboard(code)
      setCopied(true)
    } catch {
      setCopyError(true)
    }
  }

  return (
    <span className="inline-flex items-center gap-2">
      <code className="rounded bg-slate-800 px-2 py-1 text-cyan-300">
        {code ?? 'No code available'}
      </code>
      {code && (
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Code copied' : 'Copy code'}
          title={copied ? 'Code copied' : 'Copy code'}
          className="rounded p-1 text-cyan-300 hover:bg-slate-800 hover:text-cyan-200"
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </button>
      )}
      {copyError && (
        <span role="alert" className="text-sm text-red-300">
          Could not copy code. Please copy it manually.
        </span>
      )}
    </span>
  )
}

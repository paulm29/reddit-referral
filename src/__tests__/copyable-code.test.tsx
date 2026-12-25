import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CopyableCode, copyCodeToClipboard } from '../components/CopyableCode'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('CopyableCode', () => {
  it('copies an available code to the clipboard', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })

    await copyCodeToClipboard('SAVE10')

    expect(writeText).toHaveBeenCalledWith('SAVE10')
  })

  it('shows a copy button only when a code is available', () => {
    const availableCodeHtml = renderToString(<CopyableCode code="SAVE10" />)
    const noCodeHtml = renderToString(<CopyableCode code={null} />)

    expect(availableCodeHtml).toContain('aria-label="Copy code"')
    expect(noCodeHtml).toContain('No code available')
    expect(noCodeHtml).not.toContain('<button')
  })

  it('surfaces clipboard errors to the copy control', async () => {
    vi.stubGlobal('navigator', {
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) },
    })

    await expect(copyCodeToClipboard('SAVE10')).rejects.toThrow('denied')
  })
})

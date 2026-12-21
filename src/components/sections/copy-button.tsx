'use client'

import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

export function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      setState('failed')
    }
    window.setTimeout(() => setState('idle'), 1800)
  }

  return (
    <>
      <button
        className="copy-btn"
        type="button"
        onClick={copy}
        aria-label="이메일 복사"
        title="이메일 복사"
      >
        {state === 'copied' ? (
          <Check aria-hidden="true" />
        ) : (
          <Copy aria-hidden="true" />
        )}
      </button>
      <span className="copy-feedback" role="status" aria-live="polite">
        {state === 'copied' && '이메일이 복사되었습니다.'}
        {state === 'failed' && '복사에 실패했습니다. 직접 선택해 복사해주세요.'}
      </span>
    </>
  )
}

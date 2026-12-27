import { useRef, useState } from 'react'
import { Send } from 'lucide-react'

function AskInput({ onSubmit, isLoading }) {
  const [question, setQuestion] = useState('')
  const formRef = useRef(null)
  const hasQuestion = Boolean(question.trim())

  async function handleSubmit(event) {
    event.preventDefault()
    if (!hasQuestion || isLoading) return

    try {
      const submitted = await onSubmit(question)
      if (submitted) setQuestion('')
    } catch {
      // The parent renders the request error and retains the draft for retry.
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="mt-4 flex items-end gap-2 border-t border-white/[0.07] pt-4">
      <label htmlFor="ask-match-question" className="sr-only">Ask a question about this match</label>
      <textarea
        id="ask-match-question"
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault()
            formRef.current?.requestSubmit()
          }
        }}
        disabled={isLoading}
        rows={2}
        maxLength={1000}
        placeholder="Ask about this match…"
        className="max-h-36 min-h-11 min-w-0 flex-1 resize-y rounded-xl border border-white/10 bg-[#081510] px-3.5 py-3 text-sm text-white outline-none placeholder:text-emerald-50/30 focus:border-lime-200/30 disabled:cursor-wait disabled:opacity-50"
      />
      <button type="submit" disabled={!hasQuestion || isLoading} className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-lime-300 px-3.5 text-sm font-bold text-[#102017] transition hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-45 sm:px-4">
        <Send size={15} />
        <span className="hidden sm:inline">{isLoading ? 'Thinking…' : 'Ask'}</span>
      </button>
    </form>
  )
}

export default AskInput

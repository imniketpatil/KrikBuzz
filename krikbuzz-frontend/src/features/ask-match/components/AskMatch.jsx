import { useEffect, useRef } from 'react'
import { ChevronDown, RotateCcw, Sparkles } from 'lucide-react'
import AskInput from './AskInput.jsx'
import AskMessage from './AskMessage.jsx'
import { useAskMatch } from '../hooks/useAskMatch.js'

const suggestedQuestions = [
  'Who is the top scorer?',
  'Who has taken the most wickets?',
  'What happened in the last over?',
  'What is the current run rate?',
  'Compare the two teams.',
]

function getErrorMessage(error) {
  const message = error?.response?.data?.message || error?.response?.data?.error || error?.message
  return typeof message === 'string' && message.trim()
    ? message
    : 'Krikbuzz AI could not answer right now. Please try again.'
}

function AskMatch({ matchId }) {
  const { messages, submitQuestion, retryLastQuestion, isPending, error } = useAskMatch(matchId)
  const messagesEndRef = useRef(null)
  const hasMessages = messages.length > 0

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, isPending])

  return (
    <details className="group mt-9 rounded-2xl border border-white/[0.08] bg-[#0c1b16]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 sm:p-6 [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-lime-200/[0.07] text-lime-200"><Sparkles size={17} /></span>
          <span className="min-w-0"><span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-lime-300">Match assistant</span><span className="mt-0.5 block text-lg font-semibold text-white">Ask Krikbuzz AI</span></span>
        </span>
        <ChevronDown size={18} className="shrink-0 text-emerald-50/40 transition-transform group-open:rotate-180" />
      </summary>

      <div className="border-t border-white/[0.07] px-4 pb-4 sm:px-6 sm:pb-6">
        <p className="mt-4 text-xs text-emerald-50/45">Ask about this match. Krikbuzz AI is instructed to stay within the available match context and say when it does not have the answer. Your conversation stays here while this page is open.</p>
        <div className="mt-4 flex max-h-[26rem] min-h-36 flex-col gap-2.5 overflow-y-auto rounded-xl border border-white/[0.05] bg-[#091611] p-2.5 sm:p-3" aria-live="polite" aria-relevant="additions">
          {!hasMessages && !isPending ? (
            <div className="grid min-h-28 place-items-center text-center text-xs text-emerald-50/40">Ask Krikbuzz AI about the players, score, or match so far.</div>
          ) : messages.map((message) => <AskMessage key={message.id} message={message} />)}
          {isPending && <div className="self-start rounded-2xl border border-white/[0.07] bg-[#10211a] px-3.5 py-3 text-xs text-emerald-50/55" role="status">Krikbuzz AI is thinking…</div>}
          <div ref={messagesEndRef} />
        </div>

        {error && <div role="alert" className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200/15 bg-rose-200/[0.04] px-3 py-2.5 text-xs text-rose-100/80"><span>{getErrorMessage(error)}</span><button type="button" onClick={() => retryLastQuestion()} disabled={isPending} className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-lime-200 hover:text-lime-100 disabled:opacity-50"><RotateCcw size={12} />Retry</button></div>}

        <AskInput onSubmit={submitQuestion} isLoading={isPending} />
        {!hasMessages && <div className="mt-3 flex flex-wrap gap-2" aria-label="Suggested questions">{suggestedQuestions.map((question) => <button key={question} type="button" onClick={() => submitQuestion(question)} disabled={isPending} className="rounded-full border border-white/[0.08] px-3 py-1.5 text-[10px] text-emerald-50/55 transition hover:border-lime-200/20 hover:text-lime-100 disabled:cursor-wait disabled:opacity-40">{question}</button>)}</div>}
      </div>
    </details>
  )
}

export default AskMatch

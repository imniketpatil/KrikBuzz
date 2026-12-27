import { Send } from 'lucide-react'
import { useState } from 'react'

function ChatInput({ onSend, disabled, isSending, onInputChange }) {
  const [text, setText] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const normalizedText = text.trim()
    if (!normalizedText || disabled || isSending) return

    try {
      const sent = await onSend(normalizedText)
      if (sent) setText('')
    } catch {
      // Keep the draft in place; the parent displays the mutation error.
    }
  }

  function handleChange(event) {
    setText(event.target.value)
    onInputChange?.()
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-2.5 border-t border-white/[0.07] pt-4">
      <label className="sr-only" htmlFor="match-chat-message">Your message</label>
      <textarea
        id="match-chat-message"
        value={text}
        onChange={handleChange}
        disabled={disabled || isSending}
        rows={1}
        maxLength={1000}
        placeholder={disabled ? 'Sign in to join the chat' : 'Share a thought about the match…'}
        className="max-h-28 min-h-11 min-w-0 flex-1 resize-y rounded-xl border border-white/10 bg-[#081510] px-3.5 py-3 text-sm text-white outline-none placeholder:text-emerald-50/30 focus:border-lime-200/30 disabled:cursor-not-allowed disabled:opacity-50"
      />
      <button
        type="submit"
        disabled={disabled || isSending || !text.trim()}
        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-lime-300 px-3.5 text-sm font-bold text-[#102017] transition hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-45 sm:px-4"
      >
        <Send size={15} />
        <span className="hidden sm:inline">{isSending ? 'Sending' : 'Send'}</span>
      </button>
    </form>
  )
}

export default ChatInput

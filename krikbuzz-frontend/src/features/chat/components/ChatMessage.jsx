function formatTimestamp(value) {
  if (!value) return 'Time unavailable'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Time unavailable'

  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    month: 'short',
    day: 'numeric',
  }).format(date)
}

function ChatMessage({ message }) {
  return (
    <article className="rounded-xl border border-white/[0.06] bg-[#10211a] px-3.5 py-3 sm:px-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="min-w-0 break-words text-sm font-semibold text-emerald-50/90">{message.userName || 'Unknown user'}</p>
        <time dateTime={message.createdAt} className="shrink-0 text-[10px] text-emerald-50/35">{formatTimestamp(message.createdAt)}</time>
      </div>
      <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-5 text-emerald-50/70">{message.text}</p>
    </article>
  )
}

export default ChatMessage

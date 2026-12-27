function formatTimestamp(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(date)
}

function AskMessage({ message }) {
  const isUser = message.role === 'user'

  return (
    <article className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[88%] rounded-2xl border px-3.5 py-3 sm:max-w-[78%] ${isUser ? 'border-lime-200/15 bg-lime-200/[0.07]' : 'border-white/[0.07] bg-[#091611]'}`}>
        <div className="mb-1 flex items-center justify-between gap-4">
          <span className={`text-[10px] font-semibold uppercase tracking-wide ${isUser ? 'text-lime-200/70' : 'text-emerald-50/45'}`}>{isUser ? 'You' : 'Krikbuzz AI'}</span>
          <time dateTime={message.createdAt} className="text-[10px] text-emerald-50/30">{formatTimestamp(message.createdAt)}</time>
        </div>
        <p className="whitespace-pre-wrap break-words text-sm leading-6 text-emerald-50/80">{message.text}</p>
      </div>
    </article>
  )
}

export default AskMessage

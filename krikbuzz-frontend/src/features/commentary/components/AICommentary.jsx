import { Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'

function orderCommentary(items) {
  return [...items].sort((first, second) => {
    const firstTime = Date.parse(first.createdAt)
    const secondTime = Date.parse(second.createdAt)
    const safeFirstTime = Number.isNaN(firstTime) ? 0 : firstTime
    const safeSecondTime = Number.isNaN(secondTime) ? 0 : secondTime
    return safeFirstTime - safeSecondTime
  })
}

function addCommentary(items, message) {
  if (typeof message.id !== 'string' || !message.id || typeof message.commentary !== 'string') return items
  if (items.some((item) => item.id === message.id)) return items
  return orderCommentary([...items, message])
}

function formatTimestamp(value) {
  if (!value) return 'Time unavailable'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Time unavailable'

  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  }).format(date)
}

function getConnectionLabel(isLive, connectionStatus) {
  if (!isLive) return 'Live match updates only'
  if (connectionStatus === 'connected') return 'Live'
  if (connectionStatus === 'reconnecting') return 'Reconnecting'
  if (connectionStatus === 'connecting') return 'Connecting'
  return 'Disconnected'
}

function AICommentary({ matchId, isLive, connectionStatus, lastMessage }) {
  const [commentaryState, setCommentaryState] = useState(() => ({ matchId, items: [] }))
  const items = commentaryState.matchId === matchId ? commentaryState.items : []

  useEffect(() => {
    if (
      lastMessage?.type !== 'commentary' ||
      (lastMessage.matchId && lastMessage.matchId !== matchId) ||
      typeof lastMessage.commentary !== 'string'
    ) return

    let active = true
    queueMicrotask(() => {
      if (!active) return
      setCommentaryState((currentState) => {
        const currentItems = currentState.matchId === matchId ? currentState.items : []
        const updatedItems = addCommentary(currentItems, lastMessage)
        return updatedItems === currentItems
          ? currentState
          : { matchId, items: updatedItems }
      })
    })

    return () => { active = false }
  }, [lastMessage, matchId])

  const isConnecting = isLive && (connectionStatus === 'connecting' || connectionStatus === 'reconnecting')

  return (
    <section className="mt-9 rounded-2xl border border-white/[0.08] bg-[#0c1b16] p-4 sm:p-6" aria-labelledby="ai-commentary-heading">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-lime-200/[0.07] text-lime-200"><Sparkles size={17} /></span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-lime-300">AI updates</p>
            <h2 id="ai-commentary-heading" className="mt-0.5 text-lg font-semibold text-white">Live commentary</h2>
          </div>
        </div>
        <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${isLive && connectionStatus === 'connected' ? 'border-lime-200/20 bg-lime-200/[0.06] text-lime-200' : 'border-white/10 bg-white/[0.03] text-emerald-50/40'}`}>
          {getConnectionLabel(isLive, connectionStatus)}
        </span>
      </div>

      <div className="mt-4 flex max-h-72 min-h-28 flex-col gap-2 overflow-y-auto" aria-live="polite" aria-relevant="additions">
        {items.length > 0 ? items.map((item) => (
          <article key={item.id} className="rounded-xl border border-lime-200/[0.08] bg-[#091611] px-3.5 py-3 sm:px-4">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              {Number.isSafeInteger(item.ballSeq) && <span className="text-[10px] font-semibold uppercase tracking-wide text-lime-200/65">Ball {item.ballSeq}</span>}
              <time dateTime={item.createdAt} className="ml-auto text-[10px] text-emerald-50/35">{formatTimestamp(item.createdAt)}</time>
            </div>
            <p className="whitespace-pre-wrap break-words text-sm leading-6 text-emerald-50/80">{item.commentary}</p>
          </article>
        )) : isConnecting ? (
          <div className="grid min-h-24 place-items-center text-xs text-emerald-50/40">Waiting for live commentary…</div>
        ) : (
          <div className="grid min-h-24 place-items-center text-center text-xs text-emerald-50/40">
            {isLive ? 'No live commentary yet.' : 'Commentary will appear during live matches.'}
          </div>
        )}
      </div>
    </section>
  )
}

export default AICommentary

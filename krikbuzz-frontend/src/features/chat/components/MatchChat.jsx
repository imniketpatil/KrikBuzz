import ChatInput from './ChatInput.jsx'
import ChatMessage from './ChatMessage.jsx'
import { useMatchChat } from '../hooks/useMatchChat.js'

function getErrorMessage(error) {
  return error?.response?.data?.message || 'Could not send your message. Please try again.'
}

function getConnectionLabel(isLive, connectionStatus) {
  if (!isLive) return 'Chat'
  if (connectionStatus === 'connected') return 'Live'
  if (connectionStatus === 'reconnecting') return 'Reconnecting'
  if (connectionStatus === 'connecting') return 'Connecting'
  return 'Disconnected'
}

function MatchChat({ matchId, isLive, connectionStatus, lastMessage }) {
  const {
    messages,
    sendMessage,
    isAuthenticated,
    isSending,
    sendError,
    clearSendError,
    isHistoryLoading,
    historyError,
    hasOlderMessages,
    isLoadingOlderMessages,
    loadOlderMessages,
    retryHistory,
  } = useMatchChat({ matchId, lastMessage })
  const isConnecting = isLive && (connectionStatus === 'connecting' || connectionStatus === 'reconnecting')

  return (
    <section className="mt-9 rounded-2xl border border-white/[0.08] bg-[#0c1b16] p-4 sm:p-6" aria-labelledby="match-chat-heading">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-lime-300">Match conversation</p>
          <h2 id="match-chat-heading" className="mt-1 text-xl font-semibold text-white">Match chat</h2>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${isLive && connectionStatus === 'connected' ? 'border-lime-200/20 bg-lime-200/[0.06] text-lime-200' : 'border-white/10 bg-white/[0.03] text-emerald-50/45'}`}>
          <span className={`size-1.5 rounded-full ${isLive && connectionStatus === 'connected' ? 'bg-lime-300' : 'bg-emerald-50/30'}`} />
          {getConnectionLabel(isLive, connectionStatus)}
        </span>
      </div>

      <p className="mt-3 text-xs text-emerald-50/40">Messages are shown in chronological order. New chat messages arrive live during the match.</p>

      <div className="mt-4 flex max-h-80 min-h-36 flex-col gap-2 overflow-y-auto rounded-xl border border-white/[0.05] bg-[#091611] p-2.5 sm:p-3" aria-live="polite" aria-relevant="additions">
        {hasOlderMessages && (
          <button
            type="button"
            onClick={() => loadOlderMessages()}
            disabled={isLoadingOlderMessages}
            className="mx-auto mb-1 rounded-lg border border-white/10 px-3 py-2 text-[11px] font-semibold text-emerald-50/55 transition hover:border-lime-200/20 hover:text-lime-200 disabled:cursor-wait disabled:opacity-50"
          >
            {isLoadingOlderMessages ? 'Loading older messages…' : 'Load older messages'}
          </button>
        )}
        {isHistoryLoading && messages.length > 0 && <p className="py-1 text-center text-[10px] text-emerald-50/35">Loading chat history…</p>}
        {messages.length > 0 ? messages.map((message) => <ChatMessage key={message.id} message={message} />) : isHistoryLoading ? (
          <div className="grid min-h-28 place-items-center text-xs text-emerald-50/40">Loading chat history…</div>
        ) : historyError ? (
          <div className="grid min-h-28 place-items-center gap-2 text-center text-xs text-rose-100/65">
            <p>Chat history couldn’t be loaded. Live messages can still appear.</p>
            <button type="button" onClick={() => retryHistory()} className="font-semibold text-lime-200 hover:text-lime-100">Retry history</button>
          </div>
        ) : isConnecting ? (
          <div className="grid min-h-28 place-items-center text-xs text-emerald-50/40">Connecting to live chat…</div>
        ) : (
          <div className="grid min-h-28 place-items-center text-center text-xs text-emerald-50/40">No chat messages yet.</div>
        )}
      </div>

      {historyError && messages.length > 0 && (
        <div className="mt-2 flex items-center justify-between gap-3 text-xs text-rose-100/55">
          <span>Some chat history couldn’t be loaded. Live messages remain visible.</span>
          <button type="button" onClick={() => retryHistory()} className="shrink-0 font-semibold text-lime-200 hover:text-lime-100">Retry</button>
        </div>
      )}

      {sendError && <p role="alert" className="mt-3 rounded-lg border border-rose-200/15 bg-rose-200/[0.04] px-3 py-2 text-xs text-rose-100/80">{getErrorMessage(sendError)}</p>}
      {!isAuthenticated && <p className="mt-3 text-xs text-emerald-50/40">Sign in to send a message.</p>}

      <ChatInput
        onSend={sendMessage}
        disabled={!isAuthenticated}
        isSending={isSending}
        onInputChange={clearSendError}
      />
    </section>
  )
}

export default MatchChat

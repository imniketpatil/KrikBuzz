import { CircleAlert, LoaderCircle, Play, RefreshCw, Square } from 'lucide-react'
import { getMatchManagementErrorMessage } from '../services/matchManagementService.js'

function SimulationControls({ matchStatus, statusQuery, actionMutation, onAction }) {
  const simulationStatus = statusQuery.data?.status
  const isRunning = simulationStatus === 'RUNNING'
  const isLive = matchStatus === 'LIVE'
  const isActionPending = actionMutation.isPending
  const actionError = actionMutation.error

  return (
    <section className="mt-3 rounded-xl border border-white/[0.07] bg-[#07130f] p-3.5" aria-labelledby="simulation-controls-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-lime-200/65">Delivery mode</p>
          <h3 id="simulation-controls-heading" className="mt-1 text-sm font-semibold text-white">Simulation Controls</h3>
        </div>
        {isLive && simulationStatus && <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${isRunning ? 'border-amber-200/15 bg-amber-200/[0.05] text-amber-100/75' : 'border-lime-200/15 bg-lime-200/[0.05] text-lime-100/75'}`}>{isRunning ? 'Automatic · Running' : 'Manual · Stopped'}</span>}
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-3 text-xs sm:max-w-sm">
        <div><dt className="text-[10px] uppercase tracking-wide text-emerald-50/35">Match status</dt><dd className="mt-1 font-medium text-emerald-50/75">{matchStatus || 'Unavailable'}</dd></div>
        <div><dt className="text-[10px] uppercase tracking-wide text-emerald-50/35">Simulation</dt><dd className="mt-1 font-medium text-emerald-50/75">{isLive ? (statusQuery.isLoading ? 'Checking…' : simulationStatus || 'Unavailable') : 'Unavailable'}</dd></div>
      </dl>

      {!isLive ? (
        <p className="mt-3 text-xs leading-5 text-amber-100/65">Simulation controls are available for LIVE matches only.</p>
      ) : statusQuery.isError ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2" role="alert"><p className="flex min-w-0 items-start gap-2 text-xs leading-5 text-rose-100/75"><CircleAlert size={14} className="mt-0.5 shrink-0" />{getMatchManagementErrorMessage(statusQuery.error, 'Simulation status could not be loaded.')}</p><button type="button" onClick={() => statusQuery.refetch()} disabled={statusQuery.isFetching} className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-lime-200 disabled:opacity-50"><RefreshCw size={12} className={statusQuery.isFetching ? 'animate-spin' : ''} />Retry</button></div>
      ) : statusQuery.isLoading || !simulationStatus ? (
        <p className="mt-3 flex items-center gap-2 text-xs text-emerald-50/45"><LoaderCircle size={13} className="animate-spin" />Checking simulation status…</p>
      ) : (
        <>
          {isRunning && <p className="mt-3 text-xs leading-5 text-amber-100/70">Automatic simulation is running. Stop it to enter deliveries manually.</p>}
          {actionError && <p role="alert" className="mt-3 text-xs leading-5 text-rose-100/75">{getMatchManagementErrorMessage(actionError, 'Simulation mode could not be changed.')}</p>}
          {actionMutation.data?.message && !actionError && <p role="status" className="mt-3 text-xs text-lime-100/65">{actionMutation.data.message}</p>}
          <button type="button" onClick={() => onAction(isRunning ? 'stop' : 'start')} disabled={isActionPending || statusQuery.isFetching} className={`mt-3 inline-flex h-9 items-center justify-center gap-2 rounded-lg px-3.5 text-xs font-bold transition disabled:cursor-wait disabled:opacity-50 ${isRunning ? 'border border-white/10 text-emerald-50/75 hover:border-white/20 hover:text-white' : 'bg-lime-300 text-[#102017] hover:bg-lime-200'}`}>
            {isActionPending ? <LoaderCircle size={13} className="animate-spin" /> : isRunning ? <Square size={12} /> : <Play size={13} />}
            {isActionPending ? (isRunning ? 'Stopping…' : 'Starting…') : isRunning ? 'Stop Auto Simulation' : 'Start Auto Simulation'}
          </button>
        </>
      )}
    </section>
  )
}

export default SimulationControls

import { useEffect, useMemo, useState } from 'react'
import { useAuthStore } from '../../../store/useAuthStore.js'
import PredictionForm from './PredictionForm.jsx'
import PredictionLeaderboard from './PredictionLeaderboard.jsx'
import { usePredictionLeaderboard, usePredictionStatus, useSubmitPrediction } from '../hooks/usePredictions.js'

const predictionLabels = {
  ZERO_TO_FIVE: '0-5',
  SIX_TO_TEN: '6-10',
  ELEVEN_PLUS: '11+',
}

function getFirstFutureOver(totalOvers, innings, latestBall) {
  const maximumOvers = Number(totalOvers)
  if (!Number.isSafeInteger(maximumOvers) || maximumOvers < 1) return null

  if (latestBall?.innings === innings.innings && Number.isSafeInteger(latestBall.overNumber) && latestBall.overNumber >= 1) {
    return latestBall.overNumber + 1
  }

  const oversMatch = /^(\d+)(?:\.([0-5]))?$/.exec(String(innings.overs ?? ''))
  if (!oversMatch) return null
  const completedOvers = Number(oversMatch[1])
  const ballsInCurrentOver = Number(oversMatch[2] || 0)
  return completedOvers + (ballsInCurrentOver > 0 ? 2 : 1)
}

function getPredictionLabel(value) {
  if (!value) return 'your submitted prediction'
  return predictionLabels[value] || value
}

function MatchPredictions({ match, innings = [], inningsLoading = false, lastMessage }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const [selection, setSelection] = useState({ innings: null, over: null, bucket: null })
  const [acceptedBallState, setAcceptedBallState] = useState(() => ({ matchId: match.id, ball: null }))
  const [submissionReceipt, setSubmissionReceipt] = useState(null)
  const submitMutation = useSubmitPrediction()

  const availableInnings = useMemo(() => (
    Array.isArray(innings)
      ? innings.filter((item) => Number.isSafeInteger(item?.innings) && item.innings > 0)
        .slice()
        .sort((first, second) => first.innings - second.innings)
      : []
  ), [innings])
  const acceptedBall = acceptedBallState.matchId === match.id ? acceptedBallState.ball : null
  const defaultInnings = acceptedBall?.innings && availableInnings.some((item) => item.innings === acceptedBall.innings)
    ? acceptedBall.innings
    : availableInnings.at(-1)?.innings ?? null
  const selectedInnings = availableInnings.some((item) => item.innings === selection.innings)
    ? selection.innings
    : defaultInnings
  const selectedInningsData = availableInnings.find((item) => item.innings === selectedInnings)
  const firstFutureOver = selectedInningsData ? getFirstFutureOver(match.totalOvers, selectedInningsData, acceptedBall) : null
  const overOptions = firstFutureOver === null
    ? []
    : Array.from({ length: Math.max(0, Number(match.totalOvers) - firstFutureOver + 1) }, (_value, index) => firstFutureOver + index)
  const selectedOver = overOptions.includes(selection.over) ? selection.over : overOptions[0] ?? null
  const statusQuery = usePredictionStatus({
    matchId: match.id,
    innings: selectedInnings,
    over: selectedOver,
    enabled: isAuthenticated && match.status === 'LIVE' && selectedInnings !== null && selectedOver !== null,
  })
  const leaderboardQuery = usePredictionLeaderboard(match.id, match.status)
  const canSubmit = match.status === 'LIVE' &&
    statusQuery.data?.predictionOpen === true &&
    statusQuery.data?.alreadyPredicted !== true &&
    isAuthenticated
  const receiptMatchesSelection = submissionReceipt?.innings === selectedInnings && submissionReceipt?.over === selectedOver

  useEffect(() => {
    if (
      lastMessage?.type !== 'ball' ||
      lastMessage.seq !== match.lastBallSeq ||
      !Number.isSafeInteger(lastMessage.innings) ||
      !Number.isSafeInteger(lastMessage.overNumber)
    ) return

    let active = true
    queueMicrotask(() => {
      if (active) setAcceptedBallState({ matchId: match.id, ball: lastMessage })
    })
    return () => { active = false }
  }, [lastMessage, match.id, match.lastBallSeq])

  async function handleSubmit(bucket) {
    setSubmissionReceipt(null)
    try {
      const response = await submitMutation.mutateAsync({
        matchId: match.id,
        innings: selectedInnings,
        over: selectedOver,
        bucket,
      })
      setSubmissionReceipt({ innings: selectedInnings, over: selectedOver, bucket: response.bucket || bucket })
    } catch {
      // The mutation error is displayed below; the chosen prediction remains selected.
    }
  }

  return (
    <section className="mt-9 rounded-2xl border border-white/[0.08] bg-[#0c1b16] p-4 sm:p-6" aria-labelledby="match-predictions-heading">
      <div className="border-b border-white/[0.07] pb-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-lime-300">Play along</p>
        <h2 id="match-predictions-heading" className="mt-1 text-xl font-semibold text-white">Over predictions</h2>
        <p className="mt-1 text-xs text-emerald-50/40">Predict the total runs in a future over.</p>
      </div>

      {match.status === 'COMPLETED' ? (
        <p className="mt-4 rounded-xl border border-white/[0.06] bg-[#091611] px-4 py-3 text-sm text-emerald-50/55">Predictions are closed because this match is complete.</p>
      ) : match.status !== 'LIVE' ? (
        <p className="mt-4 rounded-xl border border-white/[0.06] bg-[#091611] px-4 py-3 text-sm text-emerald-50/55">Predictions become available during a live match.</p>
      ) : inningsLoading ? (
        <div className="mt-4 h-40 animate-pulse rounded-xl bg-white/[0.035]" aria-label="Loading prediction options" />
      ) : availableInnings.length === 0 ? (
        <p className="mt-4 rounded-xl border border-white/[0.06] bg-[#091611] px-4 py-3 text-sm text-emerald-50/55">Prediction options will appear once the active innings score is available.</p>
      ) : (
        <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,0.85fr)]">
          <div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-medium text-emerald-50/55">
                Innings
                <select
                  value={selectedInnings ?? ''}
                  onChange={(event) => {
                    setSubmissionReceipt(null)
                    submitMutation.reset()
                    setSelection((current) => ({ ...current, innings: Number(event.target.value), over: null, bucket: null }))
                  }}
                  className="mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-[#091611] px-3 text-sm text-white outline-none focus:border-lime-200/30"
                >
                  {availableInnings.map((item) => <option key={item.innings} value={item.innings}>Innings {item.innings}{item.team ? ` · ${item.team}` : ''}</option>)}
                </select>
              </label>
              <label className="text-xs font-medium text-emerald-50/55">
                Future over
                <select
                  value={selectedOver ?? ''}
                  disabled={overOptions.length === 0}
                  onChange={(event) => {
                    setSubmissionReceipt(null)
                    submitMutation.reset()
                    setSelection((current) => ({ ...current, over: Number(event.target.value), bucket: null }))
                  }}
                  className="mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-[#091611] px-3 text-sm text-white outline-none focus:border-lime-200/30 disabled:opacity-45"
                >
                  {overOptions.map((over) => <option key={over} value={over}>Over {over}</option>)}
                </select>
              </label>
            </div>

            {overOptions.length === 0 ? (
              <p className="mt-4 rounded-xl border border-white/[0.06] bg-[#091611] px-4 py-3 text-xs text-emerald-50/50">There are no future overs available for this innings.</p>
            ) : !isAuthenticated ? (
              <p className="mt-4 rounded-xl border border-white/[0.06] bg-[#091611] px-4 py-3 text-xs text-emerald-50/50">Sign in to check prediction availability.</p>
            ) : statusQuery.isLoading || statusQuery.isFetching ? (
              <p className="mt-4 rounded-xl border border-white/[0.06] bg-[#091611] px-4 py-3 text-xs text-emerald-50/50">Checking prediction availability…</p>
            ) : statusQuery.isError ? (
              <div role="alert" className="mt-4 rounded-xl border border-rose-200/10 bg-rose-200/[0.035] px-4 py-3 text-xs text-rose-100/70">
                <p>{statusQuery.error?.response?.data?.message || 'Prediction availability couldn’t be checked.'}</p>
                <button type="button" onClick={() => statusQuery.refetch()} className="mt-2 font-semibold text-lime-200 hover:text-lime-100">Retry status</button>
              </div>
            ) : statusQuery.data?.alreadyPredicted ? (
              <p className="mt-4 rounded-xl border border-lime-200/15 bg-lime-200/[0.04] px-4 py-3 text-sm text-lime-100/85">
                You predicted <span className="font-bold">{getPredictionLabel(statusQuery.data.myPrediction)}</span> for over {selectedOver}.
              </p>
            ) : statusQuery.data?.predictionOpen ? (
              <div className="mt-4">
                <PredictionForm
                  selectedBucket={selection.bucket}
                  onBucketChange={(bucket) => {
                    submitMutation.reset()
                    setSelection((current) => ({ ...current, bucket }))
                  }}
                  onSubmit={handleSubmit}
                  disabled={!canSubmit || statusQuery.isFetching}
                  isSubmitting={submitMutation.isPending}
                />
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-white/[0.06] bg-[#091611] px-4 py-3 text-sm text-emerald-50/50">Prediction window is closed for over {selectedOver}.</p>
            )}
            {receiptMatchesSelection && !statusQuery.data?.alreadyPredicted && (
              <p role="status" className="mt-3 rounded-xl border border-lime-200/15 bg-lime-200/[0.04] px-4 py-3 text-sm text-lime-100/85">Prediction submitted: <span className="font-bold">{submissionReceipt.bucket}</span>.</p>
            )}
            {submitMutation.isError && (
              <p role="alert" className="mt-3 rounded-lg border border-rose-200/15 bg-rose-200/[0.04] px-3 py-2 text-xs text-rose-100/80">{submitMutation.error?.response?.data?.message || 'Prediction couldn’t be submitted. Check availability and try again.'}</p>
            )}
          </div>

          <PredictionLeaderboard leaderboardQuery={leaderboardQuery} />
        </div>
      )}

      {(match.status === 'COMPLETED' || match.status !== 'LIVE' || (match.status === 'LIVE' && availableInnings.length === 0)) && (
        <PredictionLeaderboard leaderboardQuery={leaderboardQuery} />
      )}
    </section>
  )
}

export default MatchPredictions

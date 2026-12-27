function getLegalBallCount(overs) {
  if (typeof overs !== 'string' && typeof overs !== 'number') return null

  const match = /^(\d+)(?:\.([0-5]))?$/.exec(String(overs))
  if (!match) return null

  const completedOvers = Number(match[1])
  const ballsInOver = Number(match[2] || 0)
  const legalBalls = completedOvers * 6 + ballsInOver

  return Number.isSafeInteger(legalBalls) ? legalBalls : null
}

function formatOvers(legalBalls) {
  return `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`
}

export function updateMatchScore(match, ballMessage) {
  if (!match || typeof match !== 'object' || match.status !== 'LIVE') return match
  if (!ballMessage || typeof ballMessage !== 'object' || Array.isArray(ballMessage)) return match
  if (ballMessage.type !== 'ball') return match
  if (!Number.isSafeInteger(match.lastBallSeq) || match.lastBallSeq < 0) return match
  if (!Number.isSafeInteger(ballMessage.seq) || ballMessage.seq < 0) return match
  if (ballMessage.seq <= match.lastBallSeq) return match
  // Sequence gaps require replay or recovery before applying subsequent deliveries.
  if (ballMessage.seq > match.lastBallSeq + 1) return match
  if (!Number.isSafeInteger(ballMessage.innings) || ballMessage.innings < 1) return match
  if (!Number.isSafeInteger(ballMessage.totalRuns) || ballMessage.totalRuns < 0) return match
  if (typeof ballMessage.isLegalDelivery !== 'boolean' || typeof ballMessage.isWicket !== 'boolean') return match
  if (!Array.isArray(match.innings)) return match

  const inningsIndex = match.innings.findIndex((innings) => innings?.innings === ballMessage.innings)
  if (inningsIndex < 0) return match

  const currentInnings = match.innings[inningsIndex]
  if (
    !Number.isSafeInteger(currentInnings.runs) || currentInnings.runs < 0 ||
    !Number.isSafeInteger(currentInnings.wickets) || currentInnings.wickets < 0
  ) return match

  const currentLegalBalls = getLegalBallCount(currentInnings.overs)
  if (currentLegalBalls === null) return match

  const runs = currentInnings.runs + ballMessage.totalRuns
  const wickets = currentInnings.wickets + (ballMessage.isWicket ? 1 : 0)
  const legalBalls = currentLegalBalls + (ballMessage.isLegalDelivery ? 1 : 0)
  if (!Number.isSafeInteger(runs) || !Number.isSafeInteger(wickets) || !Number.isSafeInteger(legalBalls)) return match

  const updatedInnings = match.innings.map((innings, index) => (
    index === inningsIndex
      ? {
          ...innings,
          runs,
          wickets,
          overs: formatOvers(legalBalls),
          runRate: legalBalls === 0 ? 0 : Number((runs * 6 / legalBalls).toFixed(2)),
        }
      : innings
  ))

  return {
    ...match,
    lastBallSeq: ballMessage.seq,
    innings: updatedInnings,
  }
}

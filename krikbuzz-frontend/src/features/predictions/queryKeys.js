export const predictionQueryKeys = {
  status: (matchId, innings, over) => ['predictions', 'status', matchId, innings, over],
  leaderboard: (matchId) => ['predictions', 'leaderboard', matchId],
}

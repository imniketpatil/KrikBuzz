export const matchQueryKeys = {
  list: ['matches', 'all'],
  pagePrefix: ['matches', 'page'],
  page: (status, page, size) => ['matches', 'page', status, page, size],
  detail: (matchId) => ['matches', 'detail', matchId],
  summary: (matchId) => ['matches', 'detail', matchId, 'summary'],
  simulationStatus: (matchId) => ['matches', 'detail', matchId, 'simulation-status'],
  playingXI: (matchId, teamId) => ['matches', 'detail', matchId, 'playing-xi', teamId],
}

export const playerQueryKeys = {
  all: ['admin', 'players'],
  list: () => ['admin', 'players', 'list'],
  detail: (playerId) => ['admin', 'players', 'detail', playerId],
}

export const teamQueryKeys = {
  all: ['admin', 'teams'],
  list: () => ['admin', 'teams', 'list'],
  detail: (teamId) => ['admin', 'teams', 'detail', teamId],
}

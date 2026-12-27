import { apiClient } from '../../../services/apiClient.js'

export async function askMatchQuestion(matchId, question) {
  const scopedQuestion = [
    `User question: ${question.trim()}`,
  ].join('\n\n')
  const response = await apiClient.post(`/matches/${encodeURIComponent(matchId)}/ask`, { question: scopedQuestion })
  const answer = response.data?.answer

  if (typeof answer !== 'string' || !answer.trim()) {
    throw new Error('Krikbuzz AI returned an empty answer. Please try again.')
  }

  return answer.trim()
}

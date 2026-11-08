import type { Conversation, Participant } from '../api/types'

export const personName = (p: Participant) =>
  [p.givenName, p.familyName].filter(Boolean).join(' ') || p.email || 'Unknown user'

/** Group title, or the other participants' names ("You" is dropped). */
export function conversationLabel(c: Conversation, myId?: string) {
  if (c.title) return c.title
  const others = c.participants.filter((p) => p.userId !== myId).map(personName)
  return others.join(', ') || 'Conversation'
}

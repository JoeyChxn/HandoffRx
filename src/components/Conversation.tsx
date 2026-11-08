import { useEffect, useRef, useState, type KeyboardEvent, type SubmitEvent } from 'react'
import {
  useColleagues,
  useConversationMessages,
  useCreateConversation,
  useMarkConversationRead,
  useSendMessage,
} from '../api/queries'
import type { Conversation } from '../api/types'
import {
  Alert,
  Button,
  CircularProgress,
  cx,
  TextField,
  Typography,
} from '../design-system'
import { useWorkspace } from '../workspace/useWorkspace'
import { useFormatTime } from '../workspace/useTimeFormat'
import { PersonLabel } from './PersonLabel'
import { personName } from './conversationLabels'
import styles from './Conversation.module.css'

// ---------- Thread ----------

export function ConversationThread({ conversation, myId }: { conversation: Conversation; myId?: string }) {
  const { conversationId } = conversation
  const messagesQuery = useConversationMessages(conversationId)
  const send = useSendMessage(conversationId)
  const { mutate: markRead } = useMarkConversationRead()
  const [draft, setDraft] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  const formatTime = useFormatTime()

  const messages = messagesQuery.data ?? []
  const people = new Map(conversation.participants.map((p) => [p.userId, p]))

  // Opening (or receiving into) a conversation marks it read.
  useEffect(() => {
    if (conversation.unread) markRead(conversationId)
  }, [conversation.unread, conversationId, markRead])

  // Keep the newest message in view.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages.length])

  function submit(e?: SubmitEvent) {
    e?.preventDefault()
    const body = draft.trim()
    if (!body || send.isPending) return
    send.mutate(body, { onSuccess: () => setDraft('') })
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  return (
    <>
      <div className={styles.scroll}>
        <div className={styles.thread}>
          {messagesQuery.isPending && <CircularProgress />}
          {messagesQuery.isError && <Alert severity="error">{messagesQuery.error.message}</Alert>}
          {messages.map((m) => {
            const mine = m.senderId === myId
            return (
              <div key={m.messageId} className={cx(styles.message, mine && styles.mine)}>
                <p className={styles.bubble}>{m.body}</p>
                <span className={styles.meta}>
                  {!mine &&
                    (() => {
                      const sender = people.get(m.senderId)
                      const name = sender ? personName(sender) : 'Former member'
                      return (
                        <PersonLabel name={name} src={sender?.avatarUrl} size={16}>
                          {name} ·
                        </PersonLabel>
                      )
                    })()}{' '}
                  {formatTime(m.createdAt)}
                </span>
              </div>
            )
          })}
          <div ref={endRef} />
        </div>
      </div>

      <form className={styles.composer} onSubmit={submit}>
        <textarea
          className={styles.textarea}
          aria-label="Message"
          placeholder="Write a message…"
          rows={1}
          maxLength={4000}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <Button type="submit" variant="contained" color="primary" loading={send.isPending} disabled={!draft.trim()}>
          Send
        </Button>
      </form>
      {send.isError && (
        <div className={styles.composer}>
          <Alert severity="error">{send.error.message}</Alert>
        </div>
      )}
    </>
  )
}

// ---------- New conversation ----------

export function NewConversation({ onCreated }: { onCreated: (conversationId: string) => void }) {
  const ws = useWorkspace()
  const organizationId = ws.organization?.organizationId
  const colleaguesQuery = useColleagues(organizationId)
  const create = useCreateConversation()
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')

  const colleagues = colleaguesQuery.data ?? []
  const isGroup = selected.size > 1

  function toggle(userId: string) {
    const next = new Set(selected)
    if (next.has(userId)) next.delete(userId)
    else next.add(userId)
    setSelected(next)
  }

  function submit(e: SubmitEvent) {
    e.preventDefault()
    if (!organizationId || selected.size === 0 || !message.trim()) return
    create.mutate(
      {
        organizationId,
        memberIds: [...selected],
        message: message.trim(),
        ...(isGroup && title.trim() ? { title: title.trim() } : {}),
      },
      { onSuccess: (r) => onCreated(r.conversation.conversationId) },
    )
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <Typography variant="h2">New message</Typography>
      <Typography color="muted">
        To members of {ws.organization?.name ?? 'your organization'}. Pick one person for a direct
        message, or several for a group.
      </Typography>

      {colleaguesQuery.isPending && <CircularProgress />}
      {colleaguesQuery.isError && <Alert severity="error">{colleaguesQuery.error.message}</Alert>}
      {colleaguesQuery.isSuccess && colleagues.length === 0 && (
        <Typography color="muted">No one else in this organization yet.</Typography>
      )}
      {colleagues.length > 0 && (
        <ul className={styles.colleagues} aria-label="Participants">
          {colleagues.map((c) => (
            <li key={c.userId}>
              <label className={styles.colleague}>
                <input
                  type="checkbox"
                  checked={selected.has(c.userId)}
                  onChange={() => toggle(c.userId)}
                />
                <PersonLabel name={personName(c)} src={c.avatarUrl}>
                  {personName(c)}
                </PersonLabel>
                {c.email && c.email !== personName(c) && (
                  <Typography color="muted" component="span">
                    {c.email}
                  </Typography>
                )}
              </label>
            </li>
          ))}
        </ul>
      )}

      {isGroup && (
        <TextField
          aria-label="Group name"
          placeholder="Group name (optional)"
          maxLength={100}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      )}

      <textarea
        className={styles.textarea}
        aria-label="Message"
        placeholder="Write a message…"
        rows={4}
        maxLength={4000}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        required
      />

      {create.isError && <Alert severity="error">{create.error.message}</Alert>}

      <div>
        <Button
          type="submit"
          variant="contained"
          color="primary"
          loading={create.isPending}
          disabled={selected.size === 0 || !message.trim()}
        >
          Send
        </Button>
      </div>
    </form>
  )
}

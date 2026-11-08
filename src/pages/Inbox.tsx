import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  useConversations,
  useMarkAllNotificationsRead,
  useMarkConversationRead,
  useNotifications,
  useSetNotificationRead,
} from '../api/queries'
import type { Notification } from '../api/types'
import { AppShell } from '../components/AppShell'
import { ConversationThread, NewConversation } from '../components/Conversation'
import { conversationLabel } from '../components/conversationLabels'
import { useWorkspace } from '../workspace/useWorkspace'
import { useFormatDateTime } from '../workspace/useTimeFormat'
import {
  Alert,
  Avatar,
  Button,
  Chip,
  CircularProgress,
  cx,
  EmptyState,
  Icon,
  IconButton,
  Stack,
  Typography,
} from '../design-system'
import styles from './Inbox.module.css'

// ---------- Helpers ----------

/** Compact age like Linear: "now", "4m", "2h", "3d", then a date. */
function timeAgo(iso: string) {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000)
  if (minutes < 1) return 'now'
  if (minutes < 60) return `${minutes}m`
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}h`
  if (minutes < 60 * 24 * 7) return `${Math.floor(minutes / (60 * 24))}d`
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

const kindLabel: Record<Notification['kind'], string> = {
  handoff: 'Handoff',
  alert: 'Alert',
  mention: 'Mention',
  system: 'Announcement',
}

function KindIcon({ notification: n }: { notification: Notification }) {
  if (n.actor) return <Avatar name={n.actor} />
  const tone = n.kind === 'system' ? 'system' : n.severity
  return (
    <span className={cx(styles.kindIcon, tone && styles[tone])} aria-hidden="true">
      <Icon name={n.kind === 'alert' ? 'alert' : 'info'} size={12} />
    </span>
  )
}

// ---------- Unified list ----------

/** One row in the inbox: a platform alert or a staff conversation. */
interface InboxItem {
  /** Query-string id: `n` for alerts, `c` for conversations. */
  kind: 'alert' | 'conversation'
  id: string
  title: string
  preview: string
  createdAt: string
  unread: boolean
  icon: ReactNode
}

// ---------- Page ----------

export default function Inbox() {
  const ws = useWorkspace()
  const myId = ws.profile?.userId
  const formatDateTime = useFormatDateTime()
  const [params, setParams] = useSearchParams()
  const showAll = params.get('filter') !== 'unread'
  const alertId = params.get('n')
  const conversationId = params.get('c')
  const composing = params.get('new') === '1'

  const notificationsQuery = useNotifications()
  const conversationsQuery = useConversations()
  const setRead = useSetNotificationRead()
  const markAllAlertsRead = useMarkAllNotificationsRead()
  const markConversationRead = useMarkConversationRead()
  const listRef = useRef<HTMLUListElement>(null)

  const alerts = notificationsQuery.data ?? []
  // Conversations never cross organizations; show the selected organization's.
  const conversations = (conversationsQuery.data ?? []).filter(
    (c) => c.organizationId === ws.organization?.organizationId,
  )

  const all: InboxItem[] = [
    ...alerts.map(
      (n): InboxItem => ({
        kind: 'alert',
        id: n.id,
        title: n.title,
        preview: n.body,
        createdAt: n.createdAt,
        unread: !n.read,
        icon: <KindIcon notification={n} />,
      }),
    ),
    ...conversations.map(
      (c): InboxItem => ({
        kind: 'conversation',
        id: c.conversationId,
        title: conversationLabel(c, myId),
        preview: c.lastMessage.preview,
        createdAt: c.lastMessage.createdAt,
        unread: c.unread,
        icon: (
          <Avatar
            name={conversationLabel(c, myId)}
            // Direct chats show the other person's picture; groups show initials.
            src={
              c.type === 'DIRECT'
                ? c.participants.find((p) => p.userId !== myId)?.avatarUrl
                : undefined
            }
          />
        ),
      }),
    ),
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const isSelected = (item: InboxItem) =>
    item.kind === 'alert' ? item.id === alertId : item.id === conversationId

  const unreadCount = all.filter((i) => i.unread).length
  const visible = showAll ? all : all.filter((i) => i.unread || isSelected(i))

  const selectedAlert = alerts.find((n) => n.id === alertId)
  const selectedConversation = conversations.find((c) => c.conversationId === conversationId)
  const hasSelection = composing || !!selectedAlert || !!selectedConversation

  const isPending = notificationsQuery.isPending || conversationsQuery.isPending
  const error = notificationsQuery.error ?? conversationsQuery.error
  const refetch = () => {
    notificationsQuery.refetch()
    conversationsQuery.refetch()
  }

  function updateParams(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) next.delete(key)
      else next.set(key, value)
    }
    setParams(next, { replace: true })
  }

  function select(item: InboxItem) {
    if (item.kind === 'alert') {
      updateParams({ n: item.id, c: null, new: null })
      if (item.unread) setRead.mutate({ id: item.id, read: true })
    } else {
      // Opening a conversation marks it read (the thread does this on mount).
      updateParams({ c: item.id, n: null, new: null })
    }
  }

  function markAllRead() {
    markAllAlertsRead.mutate()
    for (const c of conversations) if (c.unread) markConversationRead.mutate(c.conversationId)
  }

  // ↑/↓ or j/k move through the list, like Linear.
  function onListKeyDown(e: KeyboardEvent<HTMLUListElement>) {
    const step = e.key === 'ArrowDown' || e.key === 'j' ? 1 : e.key === 'ArrowUp' || e.key === 'k' ? -1 : 0
    if (!step || visible.length === 0) return
    // Typing in a form field inside the list's subtree must not hijack keys.
    if ((e.target as HTMLElement).closest('textarea, input')) return
    e.preventDefault()
    const current = visible.findIndex(isSelected)
    const next = visible[Math.min(visible.length - 1, Math.max(0, current + step))]
    select(next)
    listRef.current?.querySelector<HTMLButtonElement>(`[data-id="${next.kind}-${next.id}"]`)?.focus()
  }

  return (
    <AppShell>
      <div className={cx(styles.layout, hasSelection && styles.hasSelection)}>
        {/* ----- List pane ----- */}
        <section className={cx(styles.pane, styles.listPane)} aria-label="Inbox">
          <header className={styles.header}>
            <Typography variant="h3" component="h1">
              Inbox
            </Typography>
            <div className={styles.headerActions}>
              <IconButton
                icon="compose"
                label="New message"
                onClick={() => updateParams({ new: '1', n: null, c: null })}
              />
              <IconButton
                icon="filter"
                label={showAll ? 'Show unread only' : 'Show all'}
                color="primary"
                pressed={!showAll}
                onClick={() => updateParams({ filter: showAll ? 'unread' : null })}
              />
              <IconButton
                icon="markAllRead"
                label="Mark all as read"
                tooltipAlign="end"
                disabled={unreadCount === 0}
                loading={markAllAlertsRead.isPending}
                onClick={markAllRead}
              />
            </div>
          </header>

          <div className={styles.scroll}>
            {isPending && (
              <EmptyState>
                <CircularProgress />
              </EmptyState>
            )}

            {!isPending && error && (
              <EmptyState action={<Button onClick={refetch}>Retry</Button>}>
                <Alert severity="error">{error.message}</Alert>
              </EmptyState>
            )}

            {!isPending && !error && visible.length === 0 && (
              <EmptyState
                description={showAll ? 'No messages or alerts yet' : 'No unreads'}
                action={
                  !showAll && (
                    <Button variant="text" onClick={() => updateParams({ filter: null })}>
                      Show everything
                    </Button>
                  )
                }
              />
            )}

            {visible.length > 0 && (
              <ul className={styles.list} ref={listRef} onKeyDown={onListKeyDown}>
                {visible.map((item) => (
                  <li key={`${item.kind}-${item.id}`}>
                    <button
                      type="button"
                      data-id={`${item.kind}-${item.id}`}
                      className={cx(styles.item, item.unread && styles.unread)}
                      aria-current={isSelected(item)}
                      onClick={() => select(item)}
                    >
                      <span className={styles.itemIcon}>{item.icon}</span>
                      <span className={styles.itemTitle}>{item.title}</span>
                      <span className={styles.itemMeta}>
                        {item.unread && <span className={styles.unreadDot} aria-label="Unread" />}
                        <time dateTime={item.createdAt}>{timeAgo(item.createdAt)}</time>
                      </span>
                      <span className={styles.itemBody}>{item.preview}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* ----- Detail pane ----- */}
        <section className={cx(styles.pane, styles.detailPane)} aria-label="Selected item">
          {composing ? (
            <>
              <header className={styles.header}>
                <IconButton
                  icon="back"
                  label="Back to inbox"
                  tooltipAlign="start"
                  className={styles.back}
                  onClick={() => updateParams({ new: null })}
                />
                <Typography variant="h3" color="secondary" component="span">
                  New message
                </Typography>
              </header>
              <div className={styles.scroll}>
                <NewConversation onCreated={(id) => updateParams({ c: id, new: null })} />
              </div>
            </>
          ) : selectedConversation ? (
            <>
              <header className={styles.header}>
                <IconButton
                  icon="back"
                  label="Back to inbox"
                  tooltipAlign="start"
                  className={styles.back}
                  onClick={() => updateParams({ c: null })}
                />
                <Typography variant="h3" component="h2" noWrap>
                  {conversationLabel(selectedConversation, myId)}
                </Typography>
              </header>
              <ConversationThread
                key={selectedConversation.conversationId}
                conversation={selectedConversation}
                myId={myId}
              />
            </>
          ) : selectedAlert ? (
            <>
              <header className={styles.header}>
                <IconButton
                  icon="back"
                  label="Back to inbox"
                  tooltipAlign="start"
                  className={styles.back}
                  onClick={() => updateParams({ n: null })}
                />
                <Typography variant="h3" color="secondary" component="span">
                  {kindLabel[selectedAlert.kind]}
                </Typography>
                <div className={styles.headerActions}>
                  <IconButton
                    icon="markUnread"
                    label="Mark as unread"
                    tooltipAlign="end"
                    onClick={() => {
                      setRead.mutate({ id: selectedAlert.id, read: false })
                      updateParams({ n: null })
                    }}
                  />
                </div>
              </header>

              <div className={styles.scroll}>
                <article className={styles.detail}>
                  <Stack direction="row" spacing={2} alignItems="center" wrap>
                    <KindIcon notification={selectedAlert} />
                    {selectedAlert.severity && (
                      <Chip
                        variant="soft"
                        color={selectedAlert.severity}
                        label={selectedAlert.severity === 'danger' ? 'Urgent' : 'Needs attention'}
                      />
                    )}
                    {selectedAlert.location && <Chip label={selectedAlert.location} />}
                  </Stack>

                  <Typography variant="h1" className={styles.detailHeading}>
                    {selectedAlert.title}
                  </Typography>
                  <Typography color="muted">
                    {[selectedAlert.actor, formatDateTime(selectedAlert.createdAt)]
                      .filter(Boolean)
                      .join(' · ')}
                  </Typography>

                  <p className={styles.detailBody}>{selectedAlert.body}</p>
                </article>
              </div>
            </>
          ) : (
            <div className={styles.placeholder}>
              <Icon name="inbox" size={56} className={styles.placeholderIcon} />
              <Typography color="secondary">Nothing selected</Typography>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  )
}

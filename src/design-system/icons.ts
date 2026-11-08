/**
 * Every icon the app uses, in one place.
 *
 * Icons come from Iconify's Lucide set (@iconify-icons/lucide). Each import is a
 * single icon's data, bundled at build time: no runtime requests, and only the
 * icons listed here ship. Browse names at https://icon-sets.iconify.design/lucide/
 *
 * To add one: import it below and add a semantic key. Use it with <Icon name="key" />.
 */
import arrowLeft from '@iconify-icons/lucide/arrow-left'
import building from '@iconify-icons/lucide/building-2'
import checkCheck from '@iconify-icons/lucide/check-check'
import house from '@iconify-icons/lucide/house'
import inbox from '@iconify-icons/lucide/inbox'
import info from '@iconify-icons/lucide/info'
import listFilter from '@iconify-icons/lucide/list-filter'
import mail from '@iconify-icons/lucide/mail'
import shield from '@iconify-icons/lucide/shield'
import squarePen from '@iconify-icons/lucide/square-pen'
import triangleAlert from '@iconify-icons/lucide/triangle-alert'
import x from '@iconify-icons/lucide/x'

export const icons = {
  // Navigation
  inbox,
  home: house,
  organization: building,
  platform: shield,
  back: arrowLeft,
  close: x,
  // Actions
  compose: squarePen,
  filter: listFilter,
  markAllRead: checkCheck,
  markUnread: mail,
  // Status
  alert: triangleAlert,
  info,
} as const

export type IconName = keyof typeof icons

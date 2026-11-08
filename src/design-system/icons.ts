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
import bell from '@iconify-icons/lucide/bell'
import chevronLeft from '@iconify-icons/lucide/chevron-left'
import checkCheck from '@iconify-icons/lucide/check-check'
import house from '@iconify-icons/lucide/house'
import inbox from '@iconify-icons/lucide/inbox'
import info from '@iconify-icons/lucide/info'
import listFilter from '@iconify-icons/lucide/list-filter'
import mail from '@iconify-icons/lucide/mail'
import settings from '@iconify-icons/lucide/settings'
import shield from '@iconify-icons/lucide/shield'
import squarePen from '@iconify-icons/lucide/square-pen'
import triangleAlert from '@iconify-icons/lucide/triangle-alert'
import upload from '@iconify-icons/lucide/upload'
import user from '@iconify-icons/lucide/user'
import x from '@iconify-icons/lucide/x'
import zoomIn from '@iconify-icons/lucide/zoom-in'
import zoomOut from '@iconify-icons/lucide/zoom-out'

export const icons = {
  // Navigation
  inbox,
  home: house,
  organization: building,
  platform: shield,
  back: arrowLeft,
  backToApp: chevronLeft,
  settings,
  account: user,
  notifications: bell,
  close: x,
  // Actions
  compose: squarePen,
  filter: listFilter,
  markAllRead: checkCheck,
  markUnread: mail,
  upload,
  zoomIn,
  zoomOut,
  // Status
  alert: triangleAlert,
  info,
} as const

export type IconName = keyof typeof icons

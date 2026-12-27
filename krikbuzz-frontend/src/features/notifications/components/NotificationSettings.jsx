import { Bell, BellOff } from 'lucide-react'
import { useEffect } from 'react'
import { usePushNotifications } from '../hooks/usePushNotifications.js'

function NotificationSettings() {
  const { isAuthenticated, permission, enabled, isLoading, error, enableNotifications, disableNotifications } = usePushNotifications()
  useEffect(() => {
    console.info('[FCM] NotificationSettings mounted.', { isAuthenticated })
  }, [isAuthenticated])
  if (!isAuthenticated) return null

  const permissionLabel = permission === 'granted'
    ? 'Allowed'
    : permission === 'denied'
      ? 'Blocked in browser settings'
      : permission === 'unsupported'
        ? 'Not supported in this browser'
        : 'Not requested'

  return (
    <section className="rounded-2xl border border-white/[0.08] bg-[#0c1b16] p-4 sm:flex sm:items-center sm:justify-between sm:gap-5 sm:p-5" aria-labelledby="notification-settings-heading">
      <div className="min-w-0">
        <h2 id="notification-settings-heading" className="flex items-center gap-2 text-sm font-semibold text-white"><Bell size={16} className="text-lime-300" /> Match notifications</h2>
        <p className="mt-1 text-xs text-emerald-50/50">Permission: {permissionLabel} · {enabled ? 'Notifications enabled' : 'Notifications off'}</p>
        {permission === 'denied' && <p className="mt-2 text-xs text-amber-100/65">Change notification permission in your browser’s site settings, then return here.</p>}
        {error && <p role="alert" className="mt-2 text-xs text-rose-100/75">{error}</p>}
      </div>
      <button
        type="button"
        disabled={isLoading || permission === 'unsupported'}
        onClick={() => (enabled ? disableNotifications() : enableNotifications())}
        className="mt-4 inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-lime-200/15 bg-lime-200/[0.07] px-4 text-xs font-semibold text-lime-100 transition hover:bg-lime-200/[0.12] disabled:cursor-not-allowed disabled:opacity-45 sm:mt-0 sm:w-auto"
      >
        {enabled ? <BellOff size={15} /> : <Bell size={15} />}
        {isLoading ? 'Updating…' : enabled ? 'Disable notifications' : 'Enable notifications'}
      </button>
    </section>
  )
}

export default NotificationSettings

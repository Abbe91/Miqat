package se.digitaltech.miqat.widget

import android.content.Context
import android.content.Intent
import expo.modules.notifications.service.NotificationsService

/**
 * expo-notifications, plus a working stop button. Its action buttons leave the notification up, and the adhan
 * with it. Removing the notification is what silences it, and doing that here works with the app closed.
 */
class AdhanNotifications : NotificationsService() {
  override fun onReceiveNotificationResponse(context: Context, intent: Intent) {
    val response = NotificationsService.getNotificationResponseFromBroadcastIntent(intent)
    if (response.actionIdentifier == STOP) {
      getPresentationDelegate(context).dismissNotifications(listOf(response.notification.notificationRequest.identifier))
    } else {
      super.onReceiveNotificationResponse(context, intent)
    }
  }

  private companion object {
    /** The identifier set in src/lib/notify.ts. */
    const val STOP = "stop"
  }
}

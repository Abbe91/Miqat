package se.digitaltech.miqat.widget

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.os.SystemClock
import android.util.SizeF
import android.view.View
import android.widget.RemoteViews
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Counts down to the next prayer. The seconds are ticked by the launcher's own Chronometer, so the app
 * does not run in between. It wakes once per prayer to move on to the following one.
 */
class NextPrayerWidget : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) = redraw(context)

  override fun onAppWidgetOptionsChanged(context: Context, manager: AppWidgetManager, id: Int, options: Bundle) = redraw(context)

  override fun onReceive(context: Context, intent: Intent) {
    super.onReceive(context, intent)
    when (intent.action) {
      REFRESH, Intent.ACTION_TIME_CHANGED, Intent.ACTION_TIMEZONE_CHANGED, Intent.ACTION_MY_PACKAGE_REPLACED -> redraw(context)
    }
  }

  override fun onDisabled(context: Context) {
    context.getSystemService(AlarmManager::class.java).cancel(refreshIntent(context))
  }

  companion object {
    private const val REFRESH = "se.digitaltech.miqat.widget.REFRESH"
    private val CELLS = intArrayOf(R.id.cell0, R.id.cell1, R.id.cell2, R.id.cell3, R.id.cell4)
    private val NAMES = intArrayOf(R.id.name0, R.id.name1, R.id.name2, R.id.name3, R.id.name4)
    private val TIMES = intArrayOf(R.id.time0, R.id.time1, R.id.time2, R.id.time3, R.id.time4)

    fun redraw(context: Context) {
      val manager = AppWidgetManager.getInstance(context) ?: return
      val ids = manager.getAppWidgetIds(ComponentName(context, NextPrayerWidget::class.java))
      if (ids.isEmpty()) return
      val data = WidgetStore.load(context)
      val next = data?.next(System.currentTimeMillis())
      for (id in ids) {
        val views = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
          RemoteViews(
            mapOf(
              SizeF(110f, 60f) to draw(context, data, next, wide = false),
              SizeF(230f, 130f) to draw(context, data, next, wide = true),
            ),
          )
        } else {
          val o = manager.getAppWidgetOptions(id)
          val wide = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH) >= 230 &&
            o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT) >= 130
          draw(context, data, next, wide)
        }
        manager.updateAppWidget(id, views)
      }
      if (next != null) wakeAt(context, next.at + 1000)
    }

    private fun draw(context: Context, data: WidgetData?, next: NextPrayer?, wide: Boolean): RemoteViews {
      val v = RemoteViews(context.packageName, if (wide) R.layout.miqat_widget_wide else R.layout.miqat_widget_small)
      context.packageManager.getLaunchIntentForPackage(context.packageName)?.let {
        v.setOnClickPendingIntent(
          android.R.id.background,
          PendingIntent.getActivity(context, 0, it, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE),
        )
      }
      if (data == null || next == null) {
        // Nothing saved yet, or the app has not been opened for weeks.
        v.setTextViewText(R.id.title, data?.open?.ifEmpty { null } ?: context.getString(R.string.miqat_widget_name))
        v.setViewVisibility(R.id.left, View.GONE)
        v.setTextViewText(R.id.at, "Miqat")
        if (wide) v.setViewVisibility(R.id.row, View.GONE)
        return v
      }
      val clock = SimpleDateFormat("HH:mm", Locale.US)
      v.setTextViewText(R.id.title, data.title(next))
      v.setViewVisibility(R.id.left, View.VISIBLE)
      v.setChronometer(R.id.left, SystemClock.elapsedRealtime() + (next.at - System.currentTimeMillis()), null, true)
      v.setChronometerCountDown(R.id.left, true)
      // While fasting, the afternoon's countdowns also show when the fast ends.
      val note = if (next.ramadan && next.index in 1..2) "${data.iftar} ${clock.format(Date(next.times[3]))}" else data.place
      v.setTextViewText(R.id.at, "\u2068${clock.format(Date(next.at))}\u2069 · \u2068$note\u2069")
      if (wide) {
        v.setViewVisibility(R.id.row, View.VISIBLE)
        for (i in CELLS.indices) {
          // The app does not mirror layouts, so Arabic fills the row from the right by hand.
          val cell = if (data.rtl) CELLS.size - 1 - i else i
          v.setTextViewText(NAMES[cell], next.names[i])
          v.setTextViewText(TIMES[cell], clock.format(Date(next.times[i])))
          v.setInt(CELLS[cell], "setBackgroundResource", if (i == next.index) R.drawable.miqat_widget_on else 0)
        }
      }
      return v
    }

    private fun refreshIntent(context: Context) = PendingIntent.getBroadcast(
      context,
      0,
      Intent(context, NextPrayerWidget::class.java).setAction(REFRESH),
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )

    private fun wakeAt(context: Context, time: Long) {
      val alarms = context.getSystemService(AlarmManager::class.java)
      val exact = Build.VERSION.SDK_INT < Build.VERSION_CODES.S || alarms.canScheduleExactAlarms()
      if (exact) alarms.setExactAndAllowWhileIdle(AlarmManager.RTC, time, refreshIntent(context))
      else alarms.setAndAllowWhileIdle(AlarmManager.RTC, time, refreshIntent(context))
    }
  }
}

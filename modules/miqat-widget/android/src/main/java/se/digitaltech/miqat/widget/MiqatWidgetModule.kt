package se.digitaltech.miqat.widget

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.os.Build
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class MiqatWidgetModule : Module() {
  private val context: Context
    get() = appContext.reactContext?.applicationContext ?: throw Exceptions.ReactContextLost()

  private val compass = Compass { sendEvent("onCompass", it) }
  private var compassAt: Pair<Double, Double>? = null

  override fun definition() = ModuleDefinition {
    Name("MiqatWidget")
    Events("onCompass")

    Function("startCompass") { lat: Double, lon: Double ->
      compassAt = lat to lon
      compass.start(context, lat, lon)
    }

    Function("stopCompass") {
      compassAt = null
      compass.stop()
    }

    OnActivityEntersBackground { compass.stop() }
    OnActivityEntersForeground { compassAt?.let { (lat, lon) -> compass.start(context, lat, lon) } }
    OnDestroy { compass.stop() }

    Function("update") { json: String ->
      WidgetStore.save(context, json)
      NextPrayerWidget.redraw(context)
    }

    Function("pin") {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return@Function false
      val manager = AppWidgetManager.getInstance(context)
      manager.isRequestPinAppWidgetSupported &&
        manager.requestPinAppWidget(ComponentName(context, NextPrayerWidget::class.java), null, null)
    }
  }
}

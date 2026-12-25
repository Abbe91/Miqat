package se.digitaltech.miqat.widget

import android.content.Context
import org.json.JSONObject

/** The next prayer, and the five prayers of the day it belongs to. */
data class NextPrayer(val index: Int, val at: Long, val names: List<String>, val times: List<Long>, val ramadan: Boolean)

/** What the app last sent: names, texts and prayer times for the coming weeks. */
class WidgetData(private val json: JSONObject) {
  val rtl = json.optBoolean("rtl")
  val place: String = json.optString("place")
  val open: String = json.optString("open")

  val iftar: String = json.optString("iftar")

  /** "%s" is the prayer's name. In Ramadan fajr and maghrib have titles of their own. */
  fun title(next: NextPrayer): String {
    val own = if (!next.ramadan) "" else when (next.index) {
      0 -> json.optString("fajr")
      3 -> json.optString("maghrib")
      else -> ""
    }
    return own.ifEmpty { json.optString("title").replace("%s", next.names[next.index]) }
  }

  fun next(now: Long): NextPrayer? {
    val days = json.getJSONArray("days")
    for (d in 0 until days.length()) {
      val day = days.getJSONObject(d)
      val times = day.getJSONArray("t").let { a -> List(a.length()) { a.getLong(it) } }
      val index = times.indexOfFirst { it > now }
      if (index < 0) continue
      val names = json.getJSONArray(if (day.optBoolean("friday")) "friday" else "names")
      return NextPrayer(index, times[index], List(names.length()) { names.getString(it) }, times, day.optBoolean("ramadan"))
    }
    return null
  }
}

object WidgetStore {
  private const val FILE = "miqat_widget"
  private const val KEY = "data"

  fun save(context: Context, json: String) {
    context.getSharedPreferences(FILE, Context.MODE_PRIVATE).edit().putString(KEY, json).apply()
  }

  fun load(context: Context): WidgetData? =
    context.getSharedPreferences(FILE, Context.MODE_PRIVATE).getString(KEY, null)
      ?.let { runCatching { WidgetData(JSONObject(it)) }.getOrNull() }
}

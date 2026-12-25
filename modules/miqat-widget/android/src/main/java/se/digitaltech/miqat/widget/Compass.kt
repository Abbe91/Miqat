package se.digitaltech.miqat.widget

import android.content.Context
import android.hardware.GeomagneticField
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.os.SystemClock
import kotlin.math.sqrt

/**
 * The phone's position in space from the system's fused sensor (gyroscope, gravity and magnet together), which stays
 * steady while the phone is moved. expo-location uses the raw magnet and accelerometer, which any movement upsets.
 * The heading itself is worked out in src/lib/compass.ts.
 */
class Compass(private val send: (Map<String, Any>) -> Unit) : SensorEventListener {
  private var manager: SensorManager? = null
  private var declination = 0f
  private var expected = 50f
  private var field = 0f
  private var accuracy = -1
  private var last = 0L
  private val matrix = FloatArray(9)

  /** False when the phone has no sensor for it. */
  fun start(context: Context, lat: Double, lon: Double): Boolean {
    stop()
    val m = context.getSystemService(Context.SENSOR_SERVICE) as? SensorManager ?: return false
    val magnet = m.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD) ?: return false
    val rotation = m.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR) ?: m.getDefaultSensor(Sensor.TYPE_GEOMAGNETIC_ROTATION_VECTOR) ?: return false
    val earth = GeomagneticField(lat.toFloat(), lon.toFloat(), 0f, System.currentTimeMillis())
    declination = earth.declination
    expected = earth.fieldStrength / 1000f
    field = 0f
    accuracy = -1
    if (!m.registerListener(this, rotation, SensorManager.SENSOR_DELAY_GAME)) return false
    m.registerListener(this, magnet, SensorManager.SENSOR_DELAY_UI)
    manager = m
    return true
  }

  fun stop() {
    manager?.unregisterListener(this)
    manager = null
  }

  override fun onSensorChanged(event: SensorEvent) {
    if (event.sensor.type == Sensor.TYPE_MAGNETIC_FIELD) {
      val (x, y, z) = event.values
      val now = sqrt(x * x + y * y + z * z)
      field = if (field == 0f) now else field + (now - field) * 0.1f
      accuracy = event.accuracy
      return
    }
    val now = SystemClock.elapsedRealtime()
    if (now - last < 40) return
    last = now
    // Some Samsung phones send more values than older Android versions accept.
    SensorManager.getRotationMatrixFromVector(matrix, event.values.copyOf(minOf(event.values.size, 4)))
    send(
      mapOf(
        "matrix" to matrix.map { it.toDouble() },
        "declination" to declination.toDouble(),
        "accuracy" to accuracy,
        "field" to field.toDouble(),
        "expected" to expected.toDouble()
      )
    )
  }

  override fun onAccuracyChanged(sensor: Sensor, value: Int) {
    if (sensor.type == Sensor.TYPE_MAGNETIC_FIELD) accuracy = value
  }
}

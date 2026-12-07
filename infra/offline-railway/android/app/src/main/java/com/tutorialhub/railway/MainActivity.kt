package com.tutorialhub.railway

import android.Manifest
import android.app.Activity
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.telephony.CellInfo
import android.telephony.CellInfoLte
import android.telephony.CellInfoNr
import android.telephony.TelephonyCallback
import android.telephony.TelephonyManager
import android.widget.TextView
import java.time.Instant
import java.util.concurrent.Executor

/**
 * Minimal foreground demo. Android/OEM/carrier policies may throttle or omit cell updates.
 * This is not a continuous background tracking guarantee.
 */
class MainActivity : Activity() {
    private lateinit var status: TextView
    private var manager: TelephonyManager? = null
    private var callback: TelephonyCallback? = null
    private val requestCode = 41

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        status = TextView(this).apply {
            textSize = 16f
            setPadding(32, 48, 32, 32)
            text = "Offline railway lab\nGrant permissions to inspect best-effort cell observations."
        }
        setContentView(status)
        manager = getSystemService(TELEPHONY_SERVICE) as TelephonyManager
        if (hasPermissions()) startObserver() else requestPermissions(
            arrayOf(Manifest.permission.READ_PHONE_STATE, Manifest.permission.ACCESS_FINE_LOCATION), requestCode
        )
    }

    private fun hasPermissions() =
        checkSelfPermission(Manifest.permission.READ_PHONE_STATE) == PackageManager.PERMISSION_GRANTED &&
        checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == this.requestCode && hasPermissions()) startObserver()
        else status.text = "Cellular observation unavailable. Cached learning content remains usable."
    }

    private fun startObserver() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
            status.text = "This demo callback requires Android 12 (API 31)+. Implement a version-specific adapter for older devices."
            return
        }
        val tm = manager ?: return
        val listener = object : TelephonyCallback(), TelephonyCallback.CellInfoListener {
            override fun onCellInfoChanged(cellInfo: MutableList<CellInfo>) {
                val observations = cellInfo.mapNotNull { info ->
                    when (info) {
                        is CellInfoLte -> CellObservation(
                            info.cellIdentity.mccString?.toIntOrNull(),
                            info.cellIdentity.mncString?.toIntOrNull(),
                            info.cellIdentity.tac.takeIf { it >= 0 },
                            info.cellIdentity.ci.takeIf { it >= 0 }?.toLong(),
                            "LTE", Instant.now()
                        )
                        is CellInfoNr -> CellObservation(
                            info.cellIdentity.mccString?.toIntOrNull(),
                            info.cellIdentity.mncString?.toIntOrNull(),
                            info.cellIdentity.tac.takeIf { it >= 0 },
                            info.cellIdentity.nci.takeIf { it >= 0 }?.toLong(),
                            "NR", Instant.now()
                        )
                        else -> null
                    }
                }
                runOnUiThread {
                    status.text = "Best-effort observations: ${observations.size}\n" +
                        observations.joinToString("\n") { "${it.radio}: MCC=${it.mcc} MNC=${it.mnc} area=${it.areaCode} cell=${it.cellId}" }
                }
            }
        }
        callback = listener
        tm.registerTelephonyCallback(mainExecutor as Executor, listener)
    }

    override fun onDestroy() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            callback?.let { manager?.unregisterTelephonyCallback(it) }
        }
        callback = null
        super.onDestroy()
    }
}

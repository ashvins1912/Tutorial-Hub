package com.tutorialhub.railway

import java.time.Instant

/** Domain contract; Android framework adapters should populate nullable fields only when available. */
data class CellObservation(
    val mcc: Int?,
    val mnc: Int?,
    val areaCode: Int?,
    val cellId: Long?,
    val radio: String,
    val observedAt: Instant,
    val subscriptionSlot: Int? = null,
) {
    fun isUsable(): Boolean = mcc != null && mnc != null && cellId != null
}

interface CellObservationSource {
    fun start(onObservation: (CellObservation) -> Unit)
    fun stop()
}

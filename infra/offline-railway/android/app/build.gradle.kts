plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}
android {
    namespace = "com.tutorialhub.railway"
    compileSdk = 35
    defaultConfig {
        applicationId = "com.tutorialhub.railway"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "0.1.0"
    }
}

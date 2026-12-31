plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}
android {
    namespace = "id.kampunglife.app"
    compileSdk = 35
    defaultConfig {
        applicationId = "id.kampunglife.app"
        minSdk = 26
        targetSdk = 35
        versionCode = 11201
        versionName = "1.12.1"
    }
    // Kunci stabil sejak build pertama: update instal-timpa, data utuh.
    // Keystore di luar repo (~/workspace/kampung-life-signing), disuntik via env.
    signingConfigs {
        create("stable") {
            val ksPath = System.getenv("KAMPUNGLIFE_KEYSTORE_PATH")
            if (ksPath != null) {
                storeFile = file(ksPath)
                storePassword = System.getenv("KAMPUNGLIFE_KEYSTORE_PASSWORD")
                keyAlias = "kampunglife"
                keyPassword = System.getenv("KAMPUNGLIFE_KEYSTORE_PASSWORD")
                storeType = "PKCS12"
            }
        }
    }
    buildTypes {
        debug { if (System.getenv("KAMPUNGLIFE_KEYSTORE_PATH") != null) signingConfig = signingConfigs.getByName("stable") }
        release {
            isMinifyEnabled = false
            if (System.getenv("KAMPUNGLIFE_KEYSTORE_PATH") != null) signingConfig = signingConfigs.getByName("stable")
        }
    }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlinOptions { jvmTarget = "17" }
}
dependencies {
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.core:core-ktx:1.15.0")
}

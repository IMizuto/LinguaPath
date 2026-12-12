import java.util.Properties
import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val signingPropsFile = rootProject.file("signing.properties")
val signingProps = Properties().apply {
    if (signingPropsFile.isFile) {
        signingPropsFile.inputStream().use { load(it) }
    }
}

fun gradleProp(name: String, defaultValue: String): String {
    return (project.findProperty(name) as? String)?.trim()?.takeIf { it.isNotEmpty() } ?: defaultValue
}

fun escapeBuildConfig(value: String): String = value.replace("\\", "\\\\").replace("\"", "\\\"")

android {
    namespace = "io.linguapath.community"
    compileSdk = 36

    defaultConfig {
        applicationId = "io.linguapath.community"
        minSdk = 26
        targetSdk = 36
        versionCode = 12
        versionName = "1.5.5"

        val updateFeedUrl = gradleProp(
            "app.updateFeedUrl",
            "https://github.com/IMizuto/LinguaPath/releases/latest/download/version.json"
        )
        val webBaseUrl = gradleProp(
            "app.webBaseUrl",
            "https://imizuto.github.io/LinguaPath/"
        )
        buildConfigField("String", "UPDATE_FEED_URL", "\"${escapeBuildConfig(updateFeedUrl)}\"")
        buildConfigField("String", "WEB_BASE_URL", "\"${escapeBuildConfig(webBaseUrl)}\"")
    }

    signingConfigs {
        if (signingPropsFile.isFile) {
            fun requiredSigningProperty(name: String): String =
                signingProps.getProperty(name)?.takeUnless { it.isBlank() }
                    ?: error("Thiếu thuộc tính ký ứng dụng: $name")

            val storeFilePath = requiredSigningProperty("storeFile")
            val releaseStorePassword = requiredSigningProperty("storePassword")
            val releaseKeyAlias = requiredSigningProperty("keyAlias")
            val releaseKeyPassword = requiredSigningProperty("keyPassword")
            create("release") {
                storeFile = rootProject.file(storeFilePath)
                storePassword = releaseStorePassword
                keyAlias = releaseKeyAlias
                keyPassword = releaseKeyPassword
            }
        }
    }

    buildTypes {
        release {
            val enableMinify = (project.findProperty("app.minify") == "true")
            isMinifyEnabled = enableMinify
            isShrinkResources = enableMinify
            if (signingPropsFile.isFile) {
                signingConfig = signingConfigs.getByName("release")
            }
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    buildFeatures {
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    tasks.withType<Test> {
        maxHeapSize = "128m"
        jvmArgs("-XX:+UseSerialGC")
    }
}

kotlin {
    compilerOptions {
        jvmTarget.set(JvmTarget.JVM_17)
    }
}

dependencies {
    implementation("androidx.media3:media3-exoplayer:1.9.4")
    implementation("androidx.media3:media3-exoplayer-hls:1.9.4")
    implementation("androidx.media3:media3-session:1.9.4")
    implementation("androidx.media3:media3-common:1.9.4")
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-ktx:1.11.0")
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.1")
    testImplementation("junit:junit:4.13.2")
}

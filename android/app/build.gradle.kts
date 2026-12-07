plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.chessassistant.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.chessassistant.app"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "2.0"

        ndk {
            abiFilters += listOf("arm64-v8a")
        }

        externalNativeBuild {
            cmake {
                cppFlags += listOf("-std=c++17", "-O3")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    externalNativeBuild {
        cmake {
            path = file("src/main/cpp/CMakeLists.txt")
            version = "3.22.1"
        }
    }

    androidResources {
        noCompress += "nnue"
    }
}

val copyNnueAsset by tasks.registering(Copy::class) {
    val srcNnue = rootProject.file("../stockfish/src/nn-1a298aa575a0.nnue")
    val dstDir = file("src/main/assets")
    from(srcNnue)
    into(dstDir)
    onlyIf {
        srcNnue.exists() && !file("src/main/assets/nn-1a298aa575a0.nnue").exists()
    }
}

tasks.named("preBuild").configure {
    dependsOn(copyNnueAsset)
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
}

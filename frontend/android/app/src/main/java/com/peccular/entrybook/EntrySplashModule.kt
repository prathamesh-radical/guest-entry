package com.peccular.entrybook

import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class EntrySplashModule(
  private val reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext) {
  override fun getName() = "EntrySplash"

  @ReactMethod
  fun hide(promise: Promise) {
    val activity = reactContext.currentActivity
    if (activity == null) {
      promise.reject("E_SPLASH_ACTIVITY_UNAVAILABLE", "Cannot hide the launch screen without an active Activity.")
      return
    }

    EntrySplashController.hide(activity) {
      promise.resolve(null)
    }
  }
}

package com.aliauthmodern

import com.facebook.react.bridge.ReactApplicationContext

class AliAuthModernModule(reactContext: ReactApplicationContext) :
  NativeAliAuthModernSpec(reactContext) {

  override fun multiply(a: Double, b: Double): Double {
    return a * b
  }

  companion object {
    const val NAME = NativeAliAuthModernSpec.NAME
  }
}

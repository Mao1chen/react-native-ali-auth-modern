package com.aliauthmodern

import android.graphics.Color
import com.facebook.react.bridge.*
import com.mobile.auth.gatewayauth.AuthUIConfig
import com.mobile.auth.gatewayauth.TokenResultListener
import com.mobile.auth.gatewayauth.model.TokenRet
import com.mobile.auth.gatewayauth.PhoneNumberAuthHelper

class AliAuthModernModule(reactContext: ReactApplicationContext) : NativeAliAuthModernSpec(reactContext) {

    private var mPhoneNumberAuthHelper: PhoneNumberAuthHelper =
        PhoneNumberAuthHelper.getInstance(reactContext, null)
    // native model ts name
    override fun getName(): String = "AliAuthModern"

    // 初始化 SDK
    override fun init(code: String, promise: Promise) {
        mPhoneNumberAuthHelper.setAuthSDKInfo(code)
        promise.resolve(true)
    }

    // 执行登录
    override fun login(config: ReadableMap, promise: Promise) {
        val uiBuilder = AuthUIConfig.Builder() // 设置android上依赖映射的逻辑
        if (config.hasKey("mainColor")) { // 登录按钮颜色
            val colorStr = config.getString("mainColor")
            val drawable = android.graphics.drawable.GradientDrawable()
            drawable.setColor(Color.parseColor(colorStr))
            drawable.cornerRadius = 10f // Optional default corner radius
            uiBuilder.setLogBtnBackgroundDrawable(drawable)
        }
        // JS传过来的点击隐私协议和用户服务协议
        if (config.hasKey("privacyName") && config.hasKey("privacyUrl")) {
            uiBuilder.setAppPrivacyOne(config.getString("privacyName"), config.getString("privacyUrl"))
        }
        mPhoneNumberAuthHelper.setAuthUIConfig(uiBuilder.create())
        // 设置监听回调
        mPhoneNumberAuthHelper.setAuthListener(object : TokenResultListener {
          override fun onTokenSuccess(json: String) {
            val tokenRet = try {
              TokenRet.fromJson(json)
            } catch (e: Exception) {
              promise.reject("PARSE_ERROR", "解析阿里云返回数据失败")
              mPhoneNumberAuthHelper.quitLoginPage()
              return
            }

            android.util.Log.d("AliAuth", "TokenRet Code: ${tokenRet.code}")

            when (tokenRet.code) {
              "600000" -> {
                promise.resolve(tokenRet.token)
                mPhoneNumberAuthHelper.quitLoginPage()
              }
              "700001" -> {
                promise.reject("USER_CANCEL", "用户取消登录")
                mPhoneNumberAuthHelper.quitLoginPage()
              }
              "600011" -> {
                promise.reject("NO_SIM_CARD", "手机未插卡或未开启数据网络")
                mPhoneNumberAuthHelper.quitLoginPage()
              }
              "600017" -> {
                promise.reject("AUTH_FAILED", "鉴权失败：请检查后台包名和签名MD5")
                mPhoneNumberAuthHelper.quitLoginPage()
              }
              else -> {
                promise.reject(tokenRet.code, "登录失败，错误码：${tokenRet.code}")
                mPhoneNumberAuthHelper.quitLoginPage()
              }
            }
          }

            override fun onTokenFailed(json: String) {
                val tokenRet = TokenRet.fromJson(json)
                promise.reject(tokenRet.code, tokenRet.msg)
                mPhoneNumberAuthHelper.quitLoginPage()
            }
        })
        // 拉起授权页
        mPhoneNumberAuthHelper.getLoginToken(reactApplicationContext, 5000)
    }
    // 退出登录页
    override fun quitLoginPage() {
        mPhoneNumberAuthHelper.quitLoginPage()
    }
}

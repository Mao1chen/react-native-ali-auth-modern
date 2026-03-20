package com.aliauthmodern

import android.graphics.Color
import com.facebook.react.bridge.*
import com.mobile.auth.gatewayauth.AuthUIConfig
import com.mobile.auth.gatewayauth.TokenResultListener
import com.mobile.auth.gatewayauth.PreLoginResultListener
import com.mobile.auth.gatewayauth.model.TokenRet
import com.mobile.auth.gatewayauth.PhoneNumberAuthHelper

class AliAuthModernModule(reactContext: ReactApplicationContext) : NativeAliAuthModernSpec(reactContext) {

    companion object {
        const val NAME = "AliAuthModern"
    }

    private var mPhoneNumberAuthHelper: PhoneNumberAuthHelper? = null

    override fun getName(): String = NAME

    // 初始化 SDK

    override fun init(code: String, promise: Promise) {
        UiThreadUtil.runOnUiThread {
            try {
                val dummyListener = object : TokenResultListener {
                    override fun onTokenSuccess(s: String?) {}
                    override fun onTokenFailed(s: String?) {}
                }
                
                // 阿里云推荐优先使用 Activity Context 避免有些设备获取底层服务失败
                val context = currentActivity ?: reactApplicationContext
                mPhoneNumberAuthHelper = PhoneNumberAuthHelper.getInstance(context, dummyListener)
                
                if (mPhoneNumberAuthHelper == null) {
                    promise.reject("INIT_ERROR", "SDK 初始化失败: getInstance 返回 null，请检查依赖是否包含所有平台so库，或是SDK自身内部异常。")
                    return@runOnUiThread
                }

                mPhoneNumberAuthHelper?.setAuthSDKInfo(code)
                promise.resolve(true)
            } catch (e: Exception) {
                promise.reject("INIT_ERROR", "SDK 初始化异常: ${e.message}")
            }
        }
    }

    // 执行登录

    override fun login(config: ReadableMap, promise: Promise) {
        val helper = mPhoneNumberAuthHelper
        if (helper == null) {
            promise.reject("NOT_INITIALIZED", "请先调用 init() 初始化 SDK")
            return
        }

        val uiBuilder = AuthUIConfig.Builder()

        // 导航栏
        if (config.hasKey("navColor")) {
            uiBuilder.setNavColor(Color.parseColor(config.getString("navColor")))
        }
        if (config.hasKey("navTitle")) {
            uiBuilder.setNavText(config.getString("navTitle"))
        }
        if (config.hasKey("navTitleColor")) {
            uiBuilder.setNavTextColor(Color.parseColor(config.getString("navTitleColor")))
        }
        if (config.hasKey("navTitleSize")) {
            uiBuilder.setNavTextSizeDp(config.getInt("navTitleSize"))
        }
        if (config.hasKey("navIsHidden")) {
            uiBuilder.setNavColor(Color.TRANSPARENT)
            uiBuilder.setNavText("")
        }
        if (config.hasKey("hideNavBackItem")) {
            uiBuilder.setNavReturnImgPath("")
        }

        // Logo
        if (config.hasKey("logoIsHidden")) {
            uiBuilder.setLogoHidden(config.getBoolean("logoIsHidden"))
        }
        if (config.hasKey("logoImage")) {
            uiBuilder.setLogoImgPath(config.getString("logoImage"))
        }
        if (config.hasKey("logoWidth")) {
            uiBuilder.setLogoWidth(config.getInt("logoWidth"))
        }
        if (config.hasKey("logoHeight")) {
            uiBuilder.setLogoHeight(config.getInt("logoHeight"))
        }

        // 号码
        if (config.hasKey("numberColor")) {
            uiBuilder.setNumberColor(Color.parseColor(config.getString("numberColor")))
        }
        if (config.hasKey("numberSize")) {
            uiBuilder.setNumberSizeDp(config.getInt("numberSize"))
        }

        // Slogan
        if (config.hasKey("sloganIsHidden")) {
            uiBuilder.setSloganHidden(config.getBoolean("sloganIsHidden"))
        }
        if (config.hasKey("sloganText")) {
            uiBuilder.setSloganText(config.getString("sloganText"))
        }
        if (config.hasKey("sloganTextColor")) {
            uiBuilder.setSloganTextColor(Color.parseColor(config.getString("sloganTextColor")))
        }

        // 登录按钮
        if (config.hasKey("mainColor")) {
            val colorStr = config.getString("mainColor")
            val drawable = android.graphics.drawable.GradientDrawable()
            drawable.setColor(Color.parseColor(colorStr))
            drawable.cornerRadius = 10f
            uiBuilder.setLogBtnBackgroundDrawable(drawable)
        }
        if (config.hasKey("loginBtnText")) {
            uiBuilder.setLogBtnText(config.getString("loginBtnText"))
        }
        if (config.hasKey("loginBtnTextColor")) {
            uiBuilder.setLogBtnTextColor(Color.parseColor(config.getString("loginBtnTextColor")))
        }
        if (config.hasKey("loginBtnTextSize")) {
            uiBuilder.setLogBtnTextSizeDp(config.getInt("loginBtnTextSize"))
        }

        // 切换按钮
        if (config.hasKey("changeBtnIsHidden")) {
            uiBuilder.setSwitchAccHidden(config.getBoolean("changeBtnIsHidden"))
        }
        if (config.hasKey("changeBtnTitle")) {
            uiBuilder.setSwitchAccText(config.getString("changeBtnTitle"))
        }

        // 协议
        if (config.hasKey("privacyName") && config.hasKey("privacyUrl")) {
            uiBuilder.setAppPrivacyOne(config.getString("privacyName"), config.getString("privacyUrl"))
        }
        if (config.hasKey("privacyTwoName") && config.hasKey("privacyTwoUrl")) {
            uiBuilder.setAppPrivacyTwo(config.getString("privacyTwoName"), config.getString("privacyTwoUrl"))
        }
        if (config.hasKey("privacyThreeName") && config.hasKey("privacyThreeUrl")) {
            uiBuilder.setAppPrivacyThree(config.getString("privacyThreeName"), config.getString("privacyThreeUrl"))
        }
        if (config.hasKey("checkBoxIsChecked")) {
            helper.setProtocolChecked(config.getBoolean("checkBoxIsChecked"))
        }
        if (config.hasKey("checkBoxIsHidden")) {
            uiBuilder.setCheckboxHidden(config.getBoolean("checkBoxIsHidden"))
        }
        if (config.hasKey("privacyBaseColor") && config.hasKey("privacyColor")) {
            uiBuilder.setAppPrivacyColor(
                Color.parseColor(config.getString("privacyBaseColor")),
                Color.parseColor(config.getString("privacyColor"))
            )
        }
        if (config.hasKey("privacyPreText")) {
            uiBuilder.setPrivacyConectTexts(arrayOf(config.getString("privacyPreText")))
        }
        if (config.hasKey("privacyAlignment")) {
            uiBuilder.setPrivacyAlertContentAlignment(config.getInt("privacyAlignment"))
        }

        // 背景
        if (config.hasKey("backgroundColor")) {
            val bgDrawable = android.graphics.drawable.ColorDrawable(Color.parseColor(config.getString("backgroundColor")))
            uiBuilder.setPageBackgroundDrawable(bgDrawable)
        }

        // 二次弹窗
        if (config.hasKey("privacyAlertIsNeedShow")) {
            uiBuilder.setPrivacyAlertIsNeedShow(config.getBoolean("privacyAlertIsNeedShow"))
        }
        if (config.hasKey("privacyAlertIsNeedAutoLogin")) {
            uiBuilder.setPrivacyAlertIsNeedAutoLogin(config.getBoolean("privacyAlertIsNeedAutoLogin"))
        }
        if (config.hasKey("privacyAlertTitleContent")) {
            uiBuilder.setPrivacyAlertTitleContent(config.getString("privacyAlertTitleContent"))
        }
        if (config.hasKey("privacyAlertBtnContent")) {
            uiBuilder.setPrivacyAlertBtnContent(config.getString("privacyAlertBtnContent"))
        }

        helper.setAuthUIConfig(uiBuilder.create())

        var isPromiseResolved = false

        helper.setAuthListener(object : TokenResultListener {
            override fun onTokenSuccess(json: String) {
                if (isPromiseResolved) return

                val tokenRet = try {
                    TokenRet.fromJson(json)
                } catch (e: Exception) {
                    isPromiseResolved = true
                    promise.reject("PARSE_ERROR", "解析阿里云返回数据失败")
                    return
                }

                android.util.Log.d("AliAuth", "TokenRet Code: ${tokenRet.code}")

                when (tokenRet.code) {
                    "600000" -> {
                        isPromiseResolved = true
                        promise.resolve(tokenRet.token)
                    }
                    "700000", "700001" -> {
                        isPromiseResolved = true
                        promise.reject(tokenRet.code, "用户取消登录")
                    }
                    "600011" -> {
                        isPromiseResolved = true
                        promise.reject(tokenRet.code, "手机未插卡或未开启数据网络")
                    }
                    "600017" -> {
                        isPromiseResolved = true
                        promise.reject(tokenRet.code, "鉴权失败：请检查后台包名和签名MD5")
                    }
                    "700002", "700003", "700004", "600001", "600002" -> {
                        // SDK各种中间态回调：点击登录、点击CheckBox、点击协议、唤起成功等
                        // 忽略中间状态，不触发 Promise resolve/reject
                    }
                    else -> {
                        isPromiseResolved = true
                        promise.reject(tokenRet.code, "登录失败，错误码：${tokenRet.code}")
                    }
                }
            }

            override fun onTokenFailed(json: String) {
                if (isPromiseResolved) return
                isPromiseResolved = true
                val tokenRet = TokenRet.fromJson(json)
                promise.reject(tokenRet.code, tokenRet.msg)
            }
        })

        helper.getLoginToken(reactApplicationContext, 5000)
        }

    // 退出登录页

    override fun quitLoginPage() {
        mPhoneNumberAuthHelper?.quitLoginPage()
    }

    // 获取 SDK 版本号

    override fun getVersion(promise: Promise) {
        try {
            val version = PhoneNumberAuthHelper.getVersion()
            promise.resolve(version ?: "")
        } catch (e: Exception) {
            promise.resolve("")
        }
    }

    // 检查环境是否支持

    override fun checkEnvAvailable(type: Double, promise: Promise) {
        val helper = mPhoneNumberAuthHelper
            if (helper == null) {
                promise.reject("NOT_INITIALIZED", "请先调用 init() 初始化 SDK")
                return
            }

            var isPromiseResolved = false

            helper.setAuthListener(object : TokenResultListener {
                override fun onTokenSuccess(json: String) {
                    if (isPromiseResolved) return
                    isPromiseResolved = true
                    promise.resolve(true)
                }

                override fun onTokenFailed(json: String) {
                    if (isPromiseResolved) return
                    isPromiseResolved = true
                    try {
                        val tokenRet = TokenRet.fromJson(json)
                        promise.reject(tokenRet.code, tokenRet.msg)
                    } catch (e: Exception) {
                        promise.reject("CHECK_ERROR", "环境检查返回未知错误")
                    }
                }
            })

            val serviceType = if (type.toInt() == 1)
                PhoneNumberAuthHelper.SERVICE_TYPE_AUTH
            else
                PhoneNumberAuthHelper.SERVICE_TYPE_LOGIN

            helper.checkEnvAvailable(serviceType)
        }

    // 加速拉起授权页

    override fun accelerateLoginPage(timeout: Double, promise: Promise) {
        val helper = mPhoneNumberAuthHelper
            if (helper == null) {
                promise.reject("NOT_INITIALIZED", "请先调用 init() 初始化 SDK")
                return
            }
            helper.accelerateLoginPage(timeout.toInt(), object : PreLoginResultListener {
                override fun onTokenSuccess(vendor: String?) {
                    promise.resolve(true)
                }
                override fun onTokenFailed(vendor: String?, ret: String?) {
                    try {
                        if (ret != null && ret.startsWith("{")) {
                            val tokenRet = TokenRet.fromJson(ret)
                            promise.reject(tokenRet.code, tokenRet.msg)
                        } else {
                            promise.reject(ret ?: "UNKNOWN", "加速失败")
                        }
                    } catch (e: Exception) {
                        promise.reject("ACCELERATE_ERROR", "加速失败，且解析错误信息异常: $ret")
                    }
                }
            })
        }

    // 加速本机号码校验

    override fun accelerateVerify(timeout: Double, promise: Promise) {
        val helper = mPhoneNumberAuthHelper
            if (helper == null) {
                promise.reject("NOT_INITIALIZED", "请先调用 init() 初始化 SDK")
                return
            }
            helper.accelerateVerify(timeout.toInt(), object : PreLoginResultListener {
                override fun onTokenSuccess(vendor: String?) {
                    promise.resolve(true)
                }
                override fun onTokenFailed(vendor: String?, ret: String?) {
                    try {
                        if (ret != null && ret.startsWith("{")) {
                            val tokenRet = TokenRet.fromJson(ret)
                            promise.reject(tokenRet.code, tokenRet.msg)
                        } else {
                            promise.reject(ret ?: "UNKNOWN", "加速校验失败")
                        }
                    } catch (e: Exception) {
                        promise.reject("ACCELERATE_VERIFY_ERROR", "加速校验失败，解析异常: $ret")
                    }
                }
            })
        }

    // 获取本机号码校验Token

    override fun getVerifyToken(timeout: Double, promise: Promise) {
        val helper = mPhoneNumberAuthHelper
            if (helper == null) {
                promise.reject("NOT_INITIALIZED", "请先调用 init() 初始化 SDK")
                return
            }
            helper.setAuthListener(object : TokenResultListener {
                override fun onTokenSuccess(json: String) {
                    val tokenRet = try { TokenRet.fromJson(json) } catch (e: Exception) {
                        promise.reject("PARSE_ERROR", "解析返回数据失败")
                        return
                    }
                    if (tokenRet.code == "600000") {
                        promise.resolve(tokenRet.token)
                    } else {
                        promise.reject(tokenRet.code, tokenRet.msg)
                    }
                }
                override fun onTokenFailed(json: String) {
                    val tokenRet = TokenRet.fromJson(json)
                    promise.reject(tokenRet.code, tokenRet.msg)
                }
            })
            helper.getVerifyToken(timeout.toInt())
        }

    // 手动隐藏登录loading

    override fun hideLoginLoading() {
        mPhoneNumberAuthHelper?.hideLoginLoading()
    }

    // 设置checkbox选中状态

    override fun setCheckboxIsChecked(checked: Boolean) {
        mPhoneNumberAuthHelper?.setProtocolChecked(checked)
    }

    // 查询checkbox是否勾选

    override fun queryCheckBoxIsChecked(promise: Promise) {
        val result = mPhoneNumberAuthHelper?.queryCheckBoxIsChecked() ?: false
        promise.resolve(result)
    }

    // 获取当前运营商名称

    override fun getCurrentCarrierName(promise: Promise) {
        val name = mPhoneNumberAuthHelper?.currentCarrierName ?: ""
        promise.resolve(name)
    }

    // 关闭二次授权弹窗

    override fun closePrivacyAlertView() {
        mPhoneNumberAuthHelper?.quitPrivacyPage()
    }
}

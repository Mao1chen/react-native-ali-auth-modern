import AliAuthModern from './NativeAliAuthModern';

// 类型定义

/**
 * 授权页 UI 配置
 */
export interface AliAuthUIConfig {
  // 导航栏
  /** 导航栏背景颜色 (hex) */
  navColor?: string;
  /** 导航栏标题 */
  navTitle?: string;
  /** 导航栏标题颜色 (hex) */
  navTitleColor?: string;
  /** 导航栏标题字号 */
  navTitleSize?: number;
  /** 是否隐藏导航栏 */
  navIsHidden?: boolean;
  /** 是否隐藏导航栏返回按钮 */
  hideNavBackItem?: boolean;

  // Logo
  /** 是否隐藏 logo */
  logoIsHidden?: boolean;
  /** logo 图片名称（需打包在原生工程中，如 Android drawable 或 iOS resource） */
  logoImage?: string;
  /** logo 宽度 */
  logoWidth?: number;
  /** logo 高度 */
  logoHeight?: number;

  // 号码
  /** 号码颜色 (hex) */
  numberColor?: string;
  /** 号码字号 */
  numberSize?: number;

  // Slogan
  /** slogan 文案 */
  sloganText?: string;
  /** 是否隐藏 slogan */
  sloganIsHidden?: boolean;
  /** slogan 颜色 (hex) */
  sloganTextColor?: string;

  // 登录按钮
  /** 主色调（登录按钮背景色，hex） */
  mainColor?: string;
  /** 登录按钮文案 */
  loginBtnText?: string;
  /** 登录按钮文字颜色 (hex) */
  loginBtnTextColor?: string;
  /** 登录按钮文字大小 */
  loginBtnTextSize?: number;

  // 切换按钮
  /** "切换其他登录方式" 文案 */
  changeBtnTitle?: string;
  /** 是否隐藏切换按钮 */
  changeBtnIsHidden?: boolean;

  // 协议和CheckBox
  /** 协议1名称 */
  privacyName?: string;
  /** 协议1链接 */
  privacyUrl?: string;
  /** 协议2名称 */
  privacyTwoName?: string;
  /** 协议2链接 */
  privacyTwoUrl?: string;
  /** 协议3名称 */
  privacyThreeName?: string;
  /** 协议3链接 */
  privacyThreeUrl?: string;
  /** checkbox 默认是否勾选 */
  checkBoxIsChecked?: boolean;
  /** 是否隐藏 checkbox */
  checkBoxIsHidden?: boolean;
  /** 协议非点击文案颜色 (hex) */
  privacyBaseColor?: string;
  /** 协议点击文案颜色 (hex) */
  privacyColor?: string;
  /** 协议前缀文案（默认: "我已阅读并同意"） */
  privacyPreText?: string;
  /** 协议后缀文案 */
  privacySufText?: string;
  /** 协议对齐方式 0=左 1=中 2=右 */
  privacyAlignment?: number;

  // 背景
  /** 授权页背景色 (hex) */
  backgroundColor?: string;

  // 二次弹窗
  /** 是否显示二次确认弹窗 */
  privacyAlertIsNeedShow?: boolean;
  /** 二次弹窗点击按钮是否自动登录 */
  privacyAlertIsNeedAutoLogin?: boolean;
  /** 二次弹窗标题 */
  privacyAlertTitleContent?: string;
  /** 二次弹窗按钮文案 */
  privacyAlertBtnContent?: string;

  // 动画
  /** 授权页弹出方向 (iOS: 0=底部 1=右 2=顶部 3=左) */
  presentDirection?: number;
}

/**
 * 阿里云号码认证 SDK 返回码
 * @see https://help.aliyun.com/document_detail/85351.html
 */
export const AliAuthErrorCode = {
  /** 成功 */
  SUCCESS: '600000',
  /** 唤起授权页成功 */
  LOGIN_PAGE_PRESENT_SUCCESS: '600001',
  /** 唤起授权页失败 */
  LOGIN_PAGE_PRESENT_FAILED: '600002',
  /** 获取运营商配置信息失败 */
  GET_OPERATOR_INFO_FAILED: '600004',
  /** 未检测到 SIM 卡 */
  NO_SIM_CARD: '600007',
  /** 蜂窝网络未开启或不稳定 */
  NO_CELLULAR_NETWORK: '600008',
  /** 无法判断运营商 */
  UNKNOWN_OPERATOR: '600009',
  /** 未知异常 */
  UNKNOWN_ERROR: '600010',
  /** 获取 Token 失败 */
  GET_TOKEN_FAILED: '600011',
  /** 预取号失败 */
  GET_MASK_PHONE_FAILED: '600012',
  /** 接口超时 */
  TIMEOUT: '600015',
  /** AppID/AppKey 解析失败 */
  AUTH_FAILED: '600017',
  /** 用户点击返回取消登录 */
  USER_CANCEL: '700000',
  /** 用户点击切换按钮取消登录 */
  USER_SWITCH: '700001',
  /** 用户点击登录按钮 */
  CLICK_LOGIN_BTN: '700002',
  /** 用户点击 CheckBox */
  CLICK_CHECKBOX: '700003',
  /** 用户点击协议 */
  CLICK_PROTOCOL: '700004',
} as const;

export type AliAuthErrorCodeType =
  (typeof AliAuthErrorCode)[keyof typeof AliAuthErrorCode];

/** 服务类型 */
export const AliAuthType = {
  /** 本机号码校验 */
  VERIFY: 1,
  /** 一键登录 */
  LOGIN: 2,
} as const;

// 方法导出

/**
 * 初始化阿里云一键登录
 * @param code 阿里云后台获取的秘钥
 */
export function init(code: string): Promise<boolean> {
  return AliAuthModern!.init(code);
}

/**
 * 拉起授权页并获取 Token
 * @param config UI 自定义配置
 */
export function login(config: AliAuthUIConfig = {}): Promise<string> {
  return AliAuthModern!.login(config);
}

/** 退出授权页 */
export function quitLoginPage(): void {
  AliAuthModern!.quitLoginPage();
}

/** 获取 SDK 版本号 */
export function getVersion(): Promise<string> {
  return AliAuthModern!.getVersion();
}

/**
 * 检查当前环境是否支持一键登录或号码校验
 * @param type 1=本机号码校验 2=一键登录，也可使用 AliAuthType
 */
export function checkEnvAvailable(
  type: number = AliAuthType.LOGIN
): Promise<boolean> {
  return AliAuthModern!.checkEnvAvailable(type);
}

/**
 * 加速拉起授权页（预热），减少 login 等待时间
 * @param timeout 超时时间（秒），默认 3
 */
export function accelerateLoginPage(timeout: number = 3): Promise<boolean> {
  return AliAuthModern!.accelerateLoginPage(timeout);
}

/**
 * 加速本机号码校验（预热）
 * @param timeout 超时时间（秒），默认 3
 */
export function accelerateVerify(timeout: number = 3): Promise<boolean> {
  return AliAuthModern!.accelerateVerify(timeout);
}

/**
 * 获取本机号码校验 Token（不弹 UI，直接校验）
 * @param timeout 超时时间（秒），默认 3
 */
export function getVerifyToken(timeout: number = 3): Promise<string> {
  return AliAuthModern!.getVerifyToken(timeout);
}

/** 手动隐藏登录按钮的 loading 动画 */
export function hideLoginLoading(): void {
  AliAuthModern!.hideLoginLoading();
}

/** 设置协议 checkbox 选中状态 */
export function setCheckboxIsChecked(checked: boolean): void {
  AliAuthModern!.setCheckboxIsChecked(checked);
}

/** 查询协议 checkbox 是否勾选 */
export function queryCheckBoxIsChecked(): Promise<boolean> {
  return AliAuthModern!.queryCheckBoxIsChecked();
}

/**
 * 获取当前运营商名称
 * @note 仅 Android 有效，iOS 返回空字符串
 */
export function getCurrentCarrierName(): Promise<string> {
  return AliAuthModern!.getCurrentCarrierName();
}

/** 关闭二次授权弹窗 */
export function closePrivacyAlertView(): void {
  AliAuthModern!.closePrivacyAlertView();
}

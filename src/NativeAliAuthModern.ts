import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export interface Spec extends TurboModule {
  // 初始化 SDK
  init(code: string): Promise<boolean>;

  // 拉起登录页，config 用 UnsafeObject 以支持灵活的 UI 配置
  login(config: Object): Promise<string>;

  // 退出登录页
  quitLoginPage(): void;

  // 获取 SDK 版本号
  getVersion(): Promise<string>;

  // 检查环境是否支持 (type: 1=本机号码校验, 2=一键登录)
  checkEnvAvailable(type: number): Promise<boolean>;

  // 加速拉起授权页
  accelerateLoginPage(timeout: number): Promise<boolean>;

  // 加速本机号码校验
  accelerateVerify(timeout: number): Promise<boolean>;

  // 获取本机号码校验 Token
  getVerifyToken(timeout: number): Promise<string>;

  // 手动隐藏登录 loading
  hideLoginLoading(): void;

  // 设置协议 checkbox 选中状态
  setCheckboxIsChecked(checked: boolean): void;

  // 查询协议 checkbox 是否勾选
  queryCheckBoxIsChecked(): Promise<boolean>;

  // 获取当前运营商名称 (仅 Android 有效，iOS 返回空字符串)
  getCurrentCarrierName(): Promise<string>;

  // 关闭二次授权弹窗
  closePrivacyAlertView(): void;
}

export default TurboModuleRegistry.get<Spec>('AliAuthModern') || null;

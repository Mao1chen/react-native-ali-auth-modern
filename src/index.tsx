import AliAuthModern from './NativeAliAuthModern';

export interface AliAuthUIConfig {
  mainColor?: string;
  privacyName?: string;
  privacyUrl?: string;
}

/**
 * 初始化阿里云一键登录
 * @param authCode 阿里云后台获取的秘钥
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

/**
 * 销毁/退出授权页
 */
export function quitLoginPage(): void {
  AliAuthModern!.quitLoginPage();
}

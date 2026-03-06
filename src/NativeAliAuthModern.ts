import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export interface Spec extends TurboModule {
  // 初始化 SDK
  init(code: string): Promise<boolean>;

  // 拉起登录页，config 暂时用 UnsafeObject 以支持灵活的 UI 配置
  login(config: Object): Promise<string>;

  // 退出登录页
  quitLoginPage(): void;
}

export default TurboModuleRegistry.get<Spec>('AliAuth') || null;

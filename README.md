# react-native-ali-auth-modern

Aliyun One-Pass Login (Mobile Number Auth) for React Native.
Supports TurboModule, RN 0.81+, and Expo 54+.

阿里云本机号码一键登录 React Native 插件。基于最新 React Native 架构 (TurboModules) 构建，支持 React Native 0.81+ 和 Expo 54+。

## 特性

- **TurboModule 架构**: 采用 React Native 最新架构，实现极致的跨线程通信性能。
- **现代化支持**: 专为 React Native 0.81 及以上版本设计。
- **全平台支持**: 同时支持 iOS 和 Android 平台。
- **高度同步**: API 简洁清晰，利用 Promise 进行异步处理。
- **TypeScript**: 100% TypeScript 编写，提供完整的类型提示。

## 安装

由于本插件基于 TurboModule 架构，只支持启用了新架构（New Architecture）的 React Native 项目。

```sh
npm install react-native-ali-auth-modern
# 或者
yarn add react-native-ali-auth-modern
```

### iOS

在 iOS 目录下执行 pod install：

```sh
cd ios && pod install
```

## 使用方法

### 1. 初始化 SDK

在调起授权页之前，需要使用从阿里云控制台获取的秘钥（Auth Code）初始化 SDK。
建议在 `App.tsx` 的生命周期早期或者入口处进行初始化。

```typescript
import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { init } from 'react-native-ali-auth-modern';

export default function App() {
  useEffect(() => {
    // 替换为您在阿里云后台申请的各平台秘钥
    const authCode = Platform.select({
      android: 'YOUR_ANDROID_AUTH_CODE',
      ios: 'YOUR_IOS_AUTH_CODE',
      default: '',
    });

    init(authCode)
      .then(() => console.log('阿里云本机号码认证 SDK 初始化成功'))
      .catch((e) => console.error('SDK 初始化失败', e));
  }, []);

  // ...
}
```

### 2. 拉起授权页并获取 Token

调用 `login` 方法拉起一键登录授权页。您可以传入可选的 UI 配置来修改授权页颜色和自定义协议。

当用户同意协议并点击授权后，Promise 将 Resolve 获取到的 Token。接着您可以将该 Token 发送到您的服务端换取真实手机号。

```typescript
import { login, quitLoginPage } from 'react-native-ali-auth-modern';

const handleLogin = async () => {
  try {
    const token = await login({
      mainColor: '#2eccfa', // 主题色（支持 Hex）
      privacyName: '隐私协议', // 自定义协议名称
      privacyUrl: 'https://www.aliyun.com', // 自定义协议链接
    });

    console.log('获取 Token 成功:', token);

    // TODO: 将 token 发送到后端服务器换取手机手机号
  } catch (error) {
    console.error('登录被用户取消或发生错误', error);
  } finally {
    // 如果想要手动退出登录页面可以调用此方法
    // 通常点击左上角返回按钮会自动退出
    // quitLoginPage();
  }
};
```

## API 参考

### `init(code: string): Promise<boolean>`

初始化阿里云 SDK。

- **`code`** (string): 阿里云控制台获取的秘钥。
- **Returns**: Promise 解析为 boolean 类型，代表初始化是否成功。

### `login(config?: AliAuthUIConfig): Promise<string>`

拉起授权页一键登录并获取 Token。

- **`config`** (AliAuthUIConfig, Optional):
  - `mainColor?: string`: 授权页面的主要控制色，支持十六进制色值（如 `#2eccfa`）。
  - `privacyName?: string`: 开发者自定义隐私协议的名称。
  - `privacyUrl?: string`: 开发者自定义隐私协议的 URL 链接。
- **Returns**: Promise 解析为 string 类型的 Token，可用于服务端换取真实手机号。若用户取消登录或发生错误将会被 reject。

### `quitLoginPage(): void`

手动销毁/退出授权页面。通常情况下，授权页有自带的返回按钮，但在某些自定义场景下，您可以在获取 Token 成功后手动调用此 API 来关闭授权页。

## License

MIT

---

Made with [create-react-native-library](https://github.com/callstack/react-native-builder-bob)

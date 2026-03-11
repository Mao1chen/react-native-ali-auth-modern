# react-native-ali-auth-modern

[中文文档](./README.md)

Alibaba Cloud Phone Number Authentication (One-Click Login) React Native module, built on TurboModule architecture, supporting React Native 0.81+ and Expo 54+.

<p align="center">
  <img src="assets/wecom-temp-155322-49db554a9e7863f0114d141ea5cce8ae.jpg" width="300" />
  <img src="assets/wecom-temp-123243-a55a22d4dcb43d61bd013ea93fa4b92b.jpg" width="300" />
</p>

## Installation

```bash
npm install react-native-ali-auth-modern
# or
yarn add react-native-ali-auth-modern
```

### iOS

```bash
cd ios && pod install
```

### Android

No additional configuration needed, auto-linking is supported.

## Best Practice

```typescript
import {
  init,
  login,
  quitLoginPage,
  checkEnvAvailable,
  accelerateLoginPage,
  AliAuthErrorCode,
  AliAuthType,
} from 'react-native-ali-auth-modern';

// Initialize SDK on app launch (call once)
await init('your_alibaba_cloud_secret');

// Check if one-click login is supported
await checkEnvAvailable(AliAuthType.LOGIN);

// Pre-warm the authorization page (speeds up login popup)
await accelerateLoginPage(3);

// User taps login
try {
  const token = await login({
    mainColor: '#007AFF',
    loginBtnText: 'One-Click Login',
    privacyName: 'Privacy Policy',
    privacyUrl: 'https://example.com/privacy',
    privacyAlertIsNeedShow: true,
    privacyAlertBtnContent: 'Agree and Continue',
  });

  // Send token to backend to get phone number
  const { phone, jwt } = await api.verifyPhoneToken(token);

  // Dismiss authorization page → navigate to home
  quitLoginPage();
  navigation.replace('Home');
} catch (e: any) {
  quitLoginPage();
  if (e.code === AliAuthErrorCode.USER_CANCEL) {
    // User cancelled, handle silently
  } else {
    Alert.alert('Login Failed', e.message);
  }
}
```

## API

### init(code)

Initialize the SDK. Call once during app lifecycle.

| Param | Type     | Description                           |
| ----- | -------- | ------------------------------------- |
| code  | `string` | App secret from Alibaba Cloud console |

Returns `Promise<boolean>`

### login(config)

Open the authorization page and get a login token.

Returns `Promise<string>` — token string on success

### quitLoginPage()

Dismiss the authorization page. Called from JS to control dismiss timing.

### checkEnvAvailable(type)

Check if the current environment supports one-click login or number verification.

| Param | Type     | Description                                                                                            |
| ----- | -------- | ------------------------------------------------------------------------------------------------------ |
| type  | `number` | `1` = phone number verification, `2` = one-click login. Use `AliAuthType.VERIFY` / `AliAuthType.LOGIN` |

Returns `Promise<boolean>`

### accelerateLoginPage(timeout)

Pre-warm the authorization page for faster popup.

| Param   | Type     | Default | Description        |
| ------- | -------- | ------- | ------------------ |
| timeout | `number` | `3`     | Timeout in seconds |

Returns `Promise<boolean>`

### accelerateVerify(timeout)

Pre-warm phone number verification.

| Param   | Type     | Default | Description        |
| ------- | -------- | ------- | ------------------ |
| timeout | `number` | `3`     | Timeout in seconds |

Returns `Promise<boolean>`

### getVerifyToken(timeout)

Get phone number verification token (no UI, verifies current phone number directly).

| Param   | Type     | Default | Description        |
| ------- | -------- | ------- | ------------------ |
| timeout | `number` | `3`     | Timeout in seconds |

Returns `Promise<string>`

### getVersion()

Get SDK version string.

Returns `Promise<string>`

### getCurrentCarrierName()

Get current carrier name. Android only, returns empty string on iOS.

Returns `Promise<string>`

### hideLoginLoading()

Manually hide the login button's loading animation.

### setCheckboxIsChecked(checked)

Set the privacy agreement checkbox state.

| Param   | Type      | Description      |
| ------- | --------- | ---------------- |
| checked | `boolean` | Whether to check |

### queryCheckBoxIsChecked()

Query whether the privacy checkbox is checked.

Returns `Promise<boolean>`

### closePrivacyAlertView()

Dismiss the secondary privacy confirmation dialog.

## AliAuthUIConfig Parameters

UI configuration object for `login()`. All parameters are optional.

### Navigation Bar

| Param           | Type      | Description                           |
| --------------- | --------- | ------------------------------------- |
| navColor        | `string`  | Navigation bar background color (hex) |
| navTitle        | `string`  | Navigation bar title text             |
| navTitleColor   | `string`  | Navigation bar title color (hex)      |
| navTitleSize    | `number`  | Navigation bar title font size        |
| navIsHidden     | `boolean` | Hide navigation bar                   |
| hideNavBackItem | `boolean` | Hide back button                      |

### Logo

| Param        | Type      | Description                                                                              |
| ------------ | --------- | ---------------------------------------------------------------------------------------- |
| logoIsHidden | `boolean` | Hide logo                                                                                |
| logoImage    | `string`  | Logo image name (must be bundled in native project, e.g. Android drawable or iOS Assets) |
| logoWidth    | `number`  | Logo width                                                                               |
| logoHeight   | `number`  | Logo height                                                                              |

### Phone Number

| Param       | Type     | Description                   |
| ----------- | -------- | ----------------------------- |
| numberColor | `string` | Phone number mask color (hex) |
| numberSize  | `number` | Phone number font size        |

### Slogan

| Param           | Type      | Description        |
| --------------- | --------- | ------------------ |
| sloganText      | `string`  | Slogan text        |
| sloganIsHidden  | `boolean` | Hide slogan        |
| sloganTextColor | `string`  | Slogan color (hex) |

### Login Button

| Param             | Type     | Description                         |
| ----------------- | -------- | ----------------------------------- |
| mainColor         | `string` | Login button background color (hex) |
| loginBtnText      | `string` | Login button label                  |
| loginBtnTextColor | `string` | Login button text color (hex)       |
| loginBtnTextSize  | `number` | Login button text size              |

### Switch Button

| Param             | Type      | Description                           |
| ----------------- | --------- | ------------------------------------- |
| changeBtnTitle    | `string`  | "Switch to other login methods" label |
| changeBtnIsHidden | `boolean` | Hide switch button                    |

### Privacy Agreement & CheckBox

| Param             | Type      | Description                              |
| ----------------- | --------- | ---------------------------------------- |
| privacyName       | `string`  | Privacy policy 1 name                    |
| privacyUrl        | `string`  | Privacy policy 1 URL                     |
| privacyTwoName    | `string`  | Privacy policy 2 name                    |
| privacyTwoUrl     | `string`  | Privacy policy 2 URL                     |
| privacyThreeName  | `string`  | Privacy policy 3 name                    |
| privacyThreeUrl   | `string`  | Privacy policy 3 URL                     |
| checkBoxIsChecked | `boolean` | Default checkbox state                   |
| checkBoxIsHidden  | `boolean` | Hide checkbox                            |
| privacyBaseColor  | `string`  | Non-clickable text color (hex)           |
| privacyColor      | `string`  | Clickable text color (hex)               |
| privacyPreText    | `string`  | Privacy prefix text                      |
| privacySufText    | `string`  | Privacy suffix text                      |
| privacyAlignment  | `number`  | Alignment: `0`=left `1`=center `2`=right |

### Background

| Param           | Type     | Description                               |
| --------------- | -------- | ----------------------------------------- |
| backgroundColor | `string` | Authorization page background color (hex) |

### Secondary Confirmation Dialog

Shown when user taps login without checking the privacy checkbox.

| Param                       | Type      | Description                            |
| --------------------------- | --------- | -------------------------------------- |
| privacyAlertIsNeedShow      | `boolean` | Enable secondary confirmation dialog   |
| privacyAlertIsNeedAutoLogin | `boolean` | Auto-login after tapping dialog button |
| privacyAlertTitleContent    | `string`  | Dialog title                           |
| privacyAlertBtnContent      | `string`  | Dialog button label                    |

### Animation

| Param            | Type     | Description                                                                 |
| ---------------- | -------- | --------------------------------------------------------------------------- |
| presentDirection | `number` | Page transition direction (iOS only): `0`=bottom `1`=right `2`=top `3`=left |

## Error Codes

Access via `e.code` in catch block. Use `AliAuthErrorCode` constants:

| Constant                   | Code   | Description                       |
| -------------------------- | ------ | --------------------------------- |
| SUCCESS                    | 600000 | Token obtained successfully       |
| LOGIN_PAGE_PRESENT_SUCCESS | 600001 | Authorization page shown          |
| LOGIN_PAGE_PRESENT_FAILED  | 600002 | Authorization page failed to show |
| GET_OPERATOR_INFO_FAILED   | 600004 | Failed to get carrier config      |
| NO_SIM_CARD                | 600007 | No SIM card detected              |
| NO_CELLULAR_NETWORK        | 600008 | Cellular network unavailable      |
| UNKNOWN_OPERATOR           | 600009 | Cannot determine carrier          |
| UNKNOWN_ERROR              | 600010 | Unknown error                     |
| GET_TOKEN_FAILED           | 600011 | Failed to get token               |
| GET_MASK_PHONE_FAILED      | 600012 | Pre-fetch phone number failed     |
| TIMEOUT                    | 600015 | Request timeout                   |
| AUTH_FAILED                | 600017 | AppID/AppKey parsing failed       |
| USER_CANCEL                | 700000 | User tapped back to cancel        |
| USER_SWITCH                | 700001 | User tapped switch button         |
| CLICK_LOGIN_BTN            | 700002 | User tapped login button          |
| CLICK_CHECKBOX             | 700003 | User tapped checkbox              |
| CLICK_PROTOCOL             | 700004 | User tapped privacy link          |

## Requirements

- React Native >= 0.81
- iOS >= 12.0
- Android minSdkVersion >= 24
- Xcode >= 15
- JDK 17

## License

MIT

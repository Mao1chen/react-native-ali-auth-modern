import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import {
  init,
  login,
  quitLoginPage,
  checkEnvAvailable,
  accelerateLoginPage,
  AliAuthErrorCode,
  AliAuthType,
} from 'react-native-ali-auth-modern';

export default function App(): React.ReactNode {
  const [envReady, setEnvReady] = React.useState(false);

  React.useEffect(() => {
    const setup = async () => {
      try {
        // 初始化SDK（只需调用一次）
        await init(
          Platform.select({
            android:
              'HWou++ONpIm7YSoZHwrOeCC77jzMzYYrHXR5O7uKNohRlVhr6cBjZiucKQhlBtMiK5VTvHczHF0B+6Qyh5Lo5Vn9bExBDsaogZdtXjBNIAumhXw65QUrWTgR+VckCipbyYamoVQNfow4108Yxj6VPfy2+c6ck+S4HSPEMY77pHWM2a6aDoh3Rxg8TttpEXz1RU8rchPeKd/7WNpFD2QWkoQ2SJlASFy1U+pQXUbhhtZ7ndNiYljUAhgopX+W5PdRxIqhbXsXNhKHu3MGnlI2mQGUCoQZXc0Kps6oWn4/UW9/friufI1jMg==',
            ios: 'wJ4vrPNiLzIv9C2NOfXS/elc9clJ7OCzsdr29E2SHQJ1+HQAAB9C50XH8REZSRLOT8QSLaJdzCButKPWvjq4Wqz+WUw5lcQdkGJfsJKF4QI3LJjdJgOYTDZRhX36CH/5JpE+j+xS/AsTICrN1bx2Yq44RwgXMpe5pl+hYYrs32Ig+5fi9uf/Jus1TX4lEJ3b5T8gH1U9sQ9upVrOmP8ONIz/d/9LkTo4COzG4lVubNztt4S08Ug3zK71UrH7tydGrapAodkvP/U=',
            default: '',
          })
        );
        console.log('SDK 初始化成功');

        // 检查环境是否支持一键登录
        await checkEnvAvailable(AliAuthType.LOGIN);
        console.log('环境检查通过');

        // 预热授权页（加速后续 login 调用）
        await accelerateLoginPage(3);
        console.log('授权页预热完成');

        setEnvReady(true);
      } catch (e: any) {
        console.warn('一键登录不可用，走其他登录方式:', e.code, e.message);
        // 模拟器或无SIM卡时会走到这里，可降级为短信验证码登录
      }
    };

    setup();
  }, []);

  // 一键登录
  const handleLogin = async () => {
    if (!envReady) {
      Alert.alert('提示', '一键登录不可用，请使用短信验证码登录');
      return;
    }

    try {
      const token = await login({
        // 登录按钮
        mainColor: '#2eccfa',
        loginBtnText: '本机号码一键登录',
        // 协议
        privacyName: '隐私协议',
        privacyUrl: 'https://www.aliyun.com',
        privacyPreText: '我已阅读并同意',
        checkBoxIsChecked: false,
        // 二次弹窗（未勾选协议时点登录会弹出）
        privacyAlertIsNeedShow: true,
        privacyAlertIsNeedAutoLogin: true,
        privacyAlertTitleContent: '请阅读并同意以下协议',
        privacyAlertBtnContent: '同意并继续',
        // 切换按钮
        changeBtnTitle: '其他方式登录',
      });

      console.log('获取 Token 成功:', token);

      // 拿 token 去后端换手机号 + 登录凭证
      // const { jwt, phone } = await api.verifyPhoneToken(token);

      // 保存登录态
      // await AsyncStorage.setItem('token', jwt);

      // 关闭授权页
      quitLoginPage();

      // 跳转主页
      // navigation.replace('Home');
      Alert.alert('登录成功', `Token: ${token.substring(0, 20)}...`);
    } catch (e: any) {
      quitLoginPage();

      switch (e.code) {
        case AliAuthErrorCode.USER_CANCEL:
        case AliAuthErrorCode.USER_SWITCH:
          console.log('用户取消登录');
          break;
        case AliAuthErrorCode.NO_SIM_CARD:
        case AliAuthErrorCode.GET_TOKEN_FAILED:
          Alert.alert('登录失败', '请检查手机是否插卡并开启数据网络');
          break;
        case AliAuthErrorCode.TIMEOUT:
          Alert.alert('登录失败', '网络超时，请重试');
          break;
        default:
          Alert.alert('登录失败', `错误码：${e.code}，${e.message}`);
      }
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>手机号一键登录测试</Text>
      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>点击拉起授权页</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F5',
  },
  title: { fontSize: 20, marginBottom: 10, fontWeight: 'bold' },
  status: { fontSize: 14, marginBottom: 20, color: '#666' },
  button: { backgroundColor: '#007AFF', padding: 15, borderRadius: 8 },
  buttonText: { color: '#FFF', fontSize: 16 },
});

import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { init, login } from 'react-native-ali-auth-modern';

export default function App(): React.ReactNode {
  React.useEffect(() => {
    init(
      Platform.select({
        android:
          'HWou++ONpIm7YSoZHwrOeCC77jzMzYYrHXR5O7uKNohRlVhr6cBjZiucKQhlBtMiK5VTvHczHF0B+6Qyh5Lo5Vn9bExBDsaogZdtXjBNIAumhXw65QUrWTgR+VckCipbyYamoVQNfow4108Yxj6VPfy2+c6ck+S4HSPEMY77pHWM2a6aDoh3Rxg8TttpEXz1RU8rchPeKd/7WNpFD2QWkoQ2SJlASFy1U+pQXUbhhtZ7ndNiYljUAhgopX+W5PdRxIqhbXsXNhKHu3MGnlI2mQGUCoQZXc0Kps6oWn4/UW9/friufI1jMg==',
        ios: 'wJ4vrPNiLzIv9C2NOfXS/elc9clJ7OCzsdr29E2SHQJ1+HQAAB9C50XH8REZSRLOT8QSLaJdzCButKPWvjq4Wqz+WUw5lcQdkGJfsJKF4QI3LJjdJgOYTDZRhX36CH/5JpE+j+xS/AsTICrN1bx2Yq44RwgXMpe5pl+hYYrs32Ig+5fi9uf/Jus1TX4lEJ3b5T8gH1U9sQ9upVrOmP8ONIz/d/9LkTo4COzG4lVubNztt4S08Ug3zK71UrH7tydGrapAodkvP/U=',
        default: '',
      })
    )
      .then(() => console.log('SDK 初始化成功'))
      .catch((e) => console.error('SDK 初始化失败', e));
  }, []);

  const handleLogin = async () => {
    try {
      const result = await login({
        mainColor: '#2eccfa',
        privacyName: '隐私协议',
        privacyUrl: 'https://www.aliyun.com',
      });
      // 拿到token去后台换取手机号
      console.log('获取 Token 成功:', result);
      Alert.alert('登录成功', JSON.stringify(result));
    } catch (e) {
      console.error('登录取消或失败', e);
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
  title: { fontSize: 20, marginBottom: 20, fontWeight: 'bold' },
  button: { backgroundColor: '#007AFF', padding: 15, borderRadius: 8 },
  buttonText: { color: '#FFF', fontSize: 16 },
});

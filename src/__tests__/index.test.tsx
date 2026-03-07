import { init, login, quitLoginPage } from '../index';

// Mock NativeAliAuthModern
const mockInit = jest.fn();
const mockLogin = jest.fn();
const mockQuitLoginPage = jest.fn();

jest.mock('../NativeAliAuthModern', () => ({
  __esModule: true,
  default: {
    init: (...args: unknown[]) => mockInit(...args),
    login: (...args: unknown[]) => mockLogin(...args),
    quitLoginPage: (...args: unknown[]) => mockQuitLoginPage(...args),
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
});

describe('init', () => {
  it('应使用秘钥调用原生 init 方法', async () => {
    mockInit.mockResolvedValue(true);
    const result = await init('test-auth-code');
    expect(mockInit).toHaveBeenCalledWith('test-auth-code');
    expect(result).toBe(true);
  });

  it('当原生模块返回失败时应抛出错误', async () => {
    mockInit.mockRejectedValue(new Error('INIT_FAILED'));
    await expect(init('bad-code')).rejects.toThrow('INIT_FAILED');
  });
});

describe('login', () => {
  it('不传配置时应使用空对象调用原生 login 方法', async () => {
    mockLogin.mockResolvedValue('mock-token-123');
    const token = await login();
    expect(mockLogin).toHaveBeenCalledWith({});
    expect(token).toBe('mock-token-123');
  });

  it('应将 UI 配置传递给原生 login 方法', async () => {
    mockLogin.mockResolvedValue('mock-token-456');
    const config = {
      mainColor: '#2eccfa',
      privacyName: '隐私协议',
      privacyUrl: 'https://example.com',
    };
    const token = await login(config);
    expect(mockLogin).toHaveBeenCalledWith(config);
    expect(token).toBe('mock-token-456');
  });

  it('当用户取消时应返回 reject', async () => {
    mockLogin.mockRejectedValue(new Error('USER_CANCEL'));
    await expect(login()).rejects.toThrow('USER_CANCEL');
  });
});

describe('quitLoginPage', () => {
  it('应调用原生 quitLoginPage 方法', () => {
    quitLoginPage();
    expect(mockQuitLoginPage).toHaveBeenCalled();
  });
});

#import "AliAuthModern.h"
#import <ATAuthSDK/ATAuthSDK.h>

// Helper: parse hex color string to UIColor
static UIColor *colorFromHex(NSString *hex) {
    if (!hex || hex.length == 0) return nil;
    hex = [hex stringByReplacingOccurrencesOfString:@"#" withString:@""];
    unsigned int val = 0;
    [[NSScanner scannerWithString:hex] scanHexInt:&val];
    if (hex.length == 6) {
        return [UIColor colorWithRed:((val >> 16) & 0xFF) / 255.0
                               green:((val >> 8) & 0xFF) / 255.0
                                blue:(val & 0xFF) / 255.0
                               alpha:1.0];
    }
    if (hex.length == 8) {
        return [UIColor colorWithRed:((val >> 24) & 0xFF) / 255.0
                               green:((val >> 16) & 0xFF) / 255.0
                                blue:((val >> 8) & 0xFF) / 255.0
                               alpha:(val & 0xFF) / 255.0];
    }
    return nil;
}

@implementation AliAuthModern

RCT_EXPORT_MODULE()

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params
{
    return std::make_shared<facebook::react::NativeAliAuthModernSpecJSI>(params);
}

// 初始化 SDK

RCT_EXPORT_METHOD(init:(NSString *)code
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)
{
    __block BOOL hasResponded = NO;

    [[TXCommonHandler sharedInstance] setAuthSDKInfo:code complete:^(NSDictionary * _Nonnull resultDic) {
        if (hasResponded) return;
        hasResponded = YES;
        if ([resultDic[@"resultCode"] isEqualToString:PNSCodeSuccess]) {
            resolve(@YES);
        } else {
            NSString *errCode = resultDic[@"resultCode"] ?: @"UNKNOWN";
            NSString *errMsg = resultDic[@"msg"] ?: @"SDK 初始化失败";
            reject(@"INIT_FAILED", [NSString stringWithFormat:@"SDK 初始化失败，错误码：%@，%@", errCode, errMsg], nil);
        }
    }];

    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(10 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
        if (hasResponded) return;
        hasResponded = YES;
        reject(@"INIT_TIMEOUT", @"SDK 初始化超时，请确认是否在真机环境且已开启蜂窝数据", nil);
    });
}

// 执行登录

RCT_EXPORT_METHOD(login:(NSDictionary *)config
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)
{
    TXCustomModel *model = [[TXCustomModel alloc] init];

    // 导航栏
    if (config[@"navColor"]) {
        model.navColor = colorFromHex(config[@"navColor"]);
    }
    if (config[@"navTitle"]) {
        UIColor *titleColor = config[@"navTitleColor"] ? colorFromHex(config[@"navTitleColor"]) : [UIColor blackColor];
        CGFloat titleSize = config[@"navTitleSize"] ? [config[@"navTitleSize"] floatValue] : 17;
        model.navTitle = [[NSAttributedString alloc] initWithString:config[@"navTitle"]
                                                        attributes:@{
                                                            NSForegroundColorAttributeName: titleColor,
                                                            NSFontAttributeName: [UIFont systemFontOfSize:titleSize]
                                                        }];
    }
    if (config[@"navIsHidden"]) {
        model.navIsHidden = [config[@"navIsHidden"] boolValue];
    }
    if (config[@"hideNavBackItem"]) {
        model.hideNavBackItem = [config[@"hideNavBackItem"] boolValue];
    }

    // Logo
    if (config[@"logoIsHidden"]) {
        model.logoIsHidden = [config[@"logoIsHidden"] boolValue];
    }
    if (config[@"logoImage"]) {
        model.logoImage = [UIImage imageNamed:config[@"logoImage"]];
    }
    if (config[@"logoWidth"] && config[@"logoHeight"]) {
        CGFloat lw = [config[@"logoWidth"] floatValue];
        CGFloat lh = [config[@"logoHeight"] floatValue];
        model.logoFrameBlock = ^CGRect(CGSize screenSize, CGSize superViewSize, CGRect frame) {
            frame.size = CGSizeMake(lw, lh);
            frame.origin.x = (superViewSize.width - lw) / 2.0;
            return frame;
        };
    }

    // 号码
    if (config[@"numberColor"]) {
        model.numberColor = colorFromHex(config[@"numberColor"]);
    }
    if (config[@"numberSize"]) {
        model.numberFont = [UIFont systemFontOfSize:[config[@"numberSize"] floatValue]];
    }

    // Slogan
    if (config[@"sloganIsHidden"]) {
        model.sloganIsHidden = [config[@"sloganIsHidden"] boolValue];
    }
    if (config[@"sloganText"]) {
        UIColor *sloganColor = config[@"sloganTextColor"] ? colorFromHex(config[@"sloganTextColor"]) : [UIColor grayColor];
        model.sloganText = [[NSAttributedString alloc] initWithString:config[@"sloganText"]
                                                          attributes:@{NSForegroundColorAttributeName: sloganColor}];
    }

    // 登录按钮
    if (config[@"loginBtnText"]) {
        UIColor *btnTextColor = config[@"loginBtnTextColor"] ? colorFromHex(config[@"loginBtnTextColor"]) : [UIColor whiteColor];
        CGFloat btnTextSize = config[@"loginBtnTextSize"] ? [config[@"loginBtnTextSize"] floatValue] : 16;
        model.loginBtnText = [[NSAttributedString alloc] initWithString:config[@"loginBtnText"]
                                                            attributes:@{
                                                                NSForegroundColorAttributeName: btnTextColor,
                                                                NSFontAttributeName: [UIFont systemFontOfSize:btnTextSize]
                                                            }];
    }

    // 切换按钮
    if (config[@"changeBtnIsHidden"]) {
        model.changeBtnIsHidden = [config[@"changeBtnIsHidden"] boolValue];
    }
    if (config[@"changeBtnTitle"]) {
        model.changeBtnTitle = [[NSAttributedString alloc] initWithString:config[@"changeBtnTitle"]
                                                              attributes:@{NSForegroundColorAttributeName: [UIColor systemBlueColor]}];
    }

    // 协议
    if (config[@"privacyName"] && config[@"privacyUrl"]) {
        model.privacyOne = @[config[@"privacyName"], config[@"privacyUrl"]];
    }
    if (config[@"privacyTwoName"] && config[@"privacyTwoUrl"]) {
        model.privacyTwo = @[config[@"privacyTwoName"], config[@"privacyTwoUrl"]];
    }
    if (config[@"privacyThreeName"] && config[@"privacyThreeUrl"]) {
        model.privacyThree = @[config[@"privacyThreeName"], config[@"privacyThreeUrl"]];
    }
    if (config[@"checkBoxIsChecked"]) {
        model.checkBoxIsChecked = [config[@"checkBoxIsChecked"] boolValue];
    }
    if (config[@"checkBoxIsHidden"]) {
        model.checkBoxIsHidden = [config[@"checkBoxIsHidden"] boolValue];
    }
    if (config[@"privacyBaseColor"] && config[@"privacyColor"]) {
        model.privacyColors = @[colorFromHex(config[@"privacyBaseColor"]), colorFromHex(config[@"privacyColor"])];
    }
    if (config[@"privacyPreText"]) {
        model.privacyPreText = config[@"privacyPreText"];
    }
    if (config[@"privacySufText"]) {
        model.privacySufText = config[@"privacySufText"];
    }
    if (config[@"privacyAlignment"]) {
        model.privacyAlignment = (NSTextAlignment)[config[@"privacyAlignment"] integerValue];
    }

    // 背景
    if (config[@"backgroundColor"]) {
        model.backgroundColor = colorFromHex(config[@"backgroundColor"]);
    }

    // 二次弹窗
    if (config[@"privacyAlertIsNeedShow"]) {
        model.privacyAlertIsNeedShow = [config[@"privacyAlertIsNeedShow"] boolValue];
    }
    if (config[@"privacyAlertIsNeedAutoLogin"]) {
        model.privacyAlertIsNeedAutoLogin = [config[@"privacyAlertIsNeedAutoLogin"] boolValue];
    }
    if (config[@"privacyAlertTitleContent"]) {
        model.privacyAlertTitleContent = config[@"privacyAlertTitleContent"];
    }
    if (config[@"privacyAlertBtnContent"]) {
        model.privacyAlertBtnContent = config[@"privacyAlertBtnContent"];
    }

    // 动画方向
    if (config[@"presentDirection"]) {
        model.presentDirection = (PNSPresentationDirection)[config[@"presentDirection"] integerValue];
    }

    UIViewController *rootVC = [UIApplication sharedApplication].delegate.window.rootViewController;
    if (rootVC.presentedViewController) {
        rootVC = rootVC.presentedViewController;
    }

    __block BOOL isResolved = NO;

    [[TXCommonHandler sharedInstance] getLoginTokenWithTimeout:5.0
                                                    controller:rootVC
                                                         model:model
                                                      complete:^(NSDictionary * _Nonnull resultDic) {

        if (isResolved) return;

        NSString *code = resultDic[@"resultCode"];

        if ([code isEqualToString:PNSCodeSuccess]) {
            NSString *token = resultDic[@"token"];
            if (token && token.length > 0) {
                isResolved = YES;
                resolve(token);
            } else {
                isResolved = YES;
                reject(@"NO_TOKEN", @"返回结果成功，但token为空", nil);
            }
        } else if ([code isEqualToString:PNSCodeLoginControllerClickChangeBtn] || [code isEqualToString:PNSCodeLoginControllerClickCancel]) {
            isResolved = YES;
            reject(code, @"用户取消登录", nil);
        } else if ([code isEqualToString:@"600011"]) {
            isResolved = YES;
            reject(code, @"手机未插卡或未开启数据网络", nil);
        } else if ([code isEqualToString:@"600017"]) {
            isResolved = YES;
            reject(code, @"鉴权失败：请检查后台包名和签名MD5", nil);
        } else if ([code isEqualToString:PNSCodeInterfaceTimeout]) {
            isResolved = YES;
            reject(code, @"获取Token超时", nil);
        } else {
            if ([code isEqualToString:PNSCodeLoginControllerClickLoginBtn] ||
                [code isEqualToString:PNSCodeLoginControllerClickProtocol] ||
                [code isEqualToString:PNSCodeLoginControllerClickCheckBoxBtn] ||
                [code isEqualToString:PNSCodeLoginControllerPresentSuccess] ||
                [code isEqualToString:PNSCodeLoginControllerPresentFailed]) {
                // 中间态，不触发 reject
            } else {
                isResolved = YES;
                reject(code, [NSString stringWithFormat:@"登录失败，错误码：%@", code], nil);
            }
        }
    }];
}

// 退出登录页

RCT_EXPORT_METHOD(quitLoginPage)
{
    dispatch_async(dispatch_get_main_queue(), ^{
        [[TXCommonHandler sharedInstance] cancelLoginVCAnimated:YES complete:nil];
    });
}

// 获取 SDK 版本号

RCT_EXPORT_METHOD(getVersion:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)
{
    NSString *version = [[TXCommonHandler sharedInstance] getVersion];
    resolve(version ?: @"");
}

// 检查环境是否支持

RCT_EXPORT_METHOD(checkEnvAvailable:(double)type
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)
{
    PNSAuthType authType = (int)type == 1 ? PNSAuthTypeVerifyToken : PNSAuthTypeLoginToken;
    [[TXCommonHandler sharedInstance] checkEnvAvailableWithAuthType:authType complete:^(NSDictionary * _Nullable resultDic) {
        if ([resultDic[@"resultCode"] isEqualToString:PNSCodeSuccess]) {
            resolve(@YES);
        } else {
            NSString *errCode = resultDic[@"resultCode"] ?: @"UNKNOWN";
            NSString *errMsg = resultDic[@"msg"] ?: @"环境检查失败";
            reject(errCode, errMsg, nil);
        }
    }];
}

// 加速拉起授权页

RCT_EXPORT_METHOD(accelerateLoginPage:(double)timeout
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)
{
    [[TXCommonHandler sharedInstance] accelerateLoginPageWithTimeout:timeout complete:^(NSDictionary * _Nonnull resultDic) {
        if ([resultDic[@"resultCode"] isEqualToString:PNSCodeSuccess]) {
            resolve(@YES);
        } else {
            NSString *errCode = resultDic[@"resultCode"] ?: @"UNKNOWN";
            NSString *errMsg = resultDic[@"msg"] ?: @"加速失败";
            reject(errCode, errMsg, nil);
        }
    }];
}

// 加速本机号码校验

RCT_EXPORT_METHOD(accelerateVerify:(double)timeout
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)
{
    [[TXCommonHandler sharedInstance] accelerateVerifyWithTimeout:timeout complete:^(NSDictionary * _Nonnull resultDic) {
        if ([resultDic[@"resultCode"] isEqualToString:PNSCodeSuccess]) {
            resolve(@YES);
        } else {
            NSString *errCode = resultDic[@"resultCode"] ?: @"UNKNOWN";
            NSString *errMsg = resultDic[@"msg"] ?: @"加速失败";
            reject(errCode, errMsg, nil);
        }
    }];
}

// 获取本机号码校验Token

RCT_EXPORT_METHOD(getVerifyToken:(double)timeout
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)
{
    [[TXCommonHandler sharedInstance] getVerifyTokenWithTimeout:timeout complete:^(NSDictionary * _Nonnull resultDic) {
        if ([resultDic[@"resultCode"] isEqualToString:PNSCodeSuccess]) {
            resolve(resultDic[@"token"] ?: @"");
        } else {
            NSString *errCode = resultDic[@"resultCode"] ?: @"UNKNOWN";
            NSString *errMsg = resultDic[@"msg"] ?: @"获取校验Token失败";
            reject(errCode, errMsg, nil);
        }
    }];
}

// 手动隐藏登录loading

RCT_EXPORT_METHOD(hideLoginLoading)
{
    dispatch_async(dispatch_get_main_queue(), ^{
        [[TXCommonHandler sharedInstance] hideLoginLoading];
    });
}

// 设置checkbox选中状态

RCT_EXPORT_METHOD(setCheckboxIsChecked:(BOOL)checked)
{
    dispatch_async(dispatch_get_main_queue(), ^{
        [[TXCommonHandler sharedInstance] setCheckboxIsChecked:checked];
    });
}

// 查询checkbox是否勾选

RCT_EXPORT_METHOD(queryCheckBoxIsChecked:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)
{
    dispatch_async(dispatch_get_main_queue(), ^{
        BOOL isChecked = [[TXCommonHandler sharedInstance] queryCheckBoxIsChecked];
        resolve(@(isChecked));
    });
}

// 获取当前运营商名称

RCT_EXPORT_METHOD(getCurrentCarrierName:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)
{
    // iOS SDK 没有此方法，返回空字符串
    resolve(@"");
}

// 关闭二次授权弹窗

RCT_EXPORT_METHOD(closePrivacyAlertView)
{
    dispatch_async(dispatch_get_main_queue(), ^{
        [[TXCommonHandler sharedInstance] closePrivactAlertView];
    });
}

@end

#import "AliAuthModern.h"
#import <ATAuthSDK/ATAuthSDK.h>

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
    [[TXCommonHandler sharedInstance] setAuthSDKInfo:code complete:^(NSDictionary * _Nonnull resultDic) {
        if ([resultDic[@"resultCode"] isEqualToString:PNSCodeSuccess]) {
            resolve(@YES);
        } else {
            resolve(@YES);
        }
    }];
}

// 执行登录
RCT_EXPORT_METHOD(login:(NSDictionary *)config
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)
{
    TXCustomModel *model = [[TXCustomModel alloc] init];
    
    // JS传过来的点击隐私协议和用户服务协议
    if (config[@"privacyName"] && config[@"privacyUrl"]) {
        model.privacyOne = @[config[@"privacyName"], config[@"privacyUrl"]];
    }
    
    // UI颜色配置示例
    if (config[@"mainColor"]) {
        // model.logBtnBackgroundPath = ...
    }
    
    UIViewController *rootVC = [UIApplication sharedApplication].delegate.window.rootViewController;
    if (rootVC.presentedViewController) {
        rootVC = rootVC.presentedViewController;
    }
    
    [[TXCommonHandler sharedInstance] getLoginTokenWithTimeout:5.0 
                                                    controller:rootVC 
                                                         model:model 
                                                      complete:^(NSDictionary * _Nonnull resultDic) {
        
        NSString *code = resultDic[@"resultCode"];
        
        if ([code isEqualToString:PNSCodeSuccess]) {
            NSString *token = resultDic[@"token"];
            if (token && token.length > 0) {
                resolve(token);
            } else {
                reject(@"NO_TOKEN", @"返回结果成功，但token为空", nil);
            }
            [[TXCommonHandler sharedInstance] cancelLoginVCAnimated:YES complete:nil];
        } else if ([code isEqualToString:PNSCodeLoginControllerClickChangeBtn] || [code isEqualToString:PNSCodeLoginControllerClickCancel]) {
            reject(@"USER_CANCEL", @"用户取消登录", nil);
            [[TXCommonHandler sharedInstance] cancelLoginVCAnimated:YES complete:nil];
        } else if ([code isEqualToString:@"600011"]) {
            reject(@"NO_SIM_CARD", @"手机未插卡或未开启数据网络", nil);
            [[TXCommonHandler sharedInstance] cancelLoginVCAnimated:YES complete:nil];
        } else if ([code isEqualToString:@"600017"]) {
            reject(@"AUTH_FAILED", @"鉴权失败：请检查后台包名和签名MD5", nil);
            [[TXCommonHandler sharedInstance] cancelLoginVCAnimated:YES complete:nil];
        } else if ([code isEqualToString:PNSCodeInterfaceTimeout]) {
            reject(@"600015", @"获取Token超时", nil);
            [[TXCommonHandler sharedInstance] cancelLoginVCAnimated:YES complete:nil];
        } else {
            // 其他情况
            if ([code isEqualToString:PNSCodeLoginControllerClickLoginBtn] || 
                [code isEqualToString:PNSCodeLoginControllerClickProtocol] || 
                [code isEqualToString:PNSCodeLoginControllerClickCheckBoxBtn] || 
                [code isEqualToString:PNSCodeLoginControllerPresentSuccess] || 
                [code isEqualToString:PNSCodeLoginControllerPresentFailed]) {
                // 不触发 reject 的中间态
            } else {
                reject(code, [NSString stringWithFormat:@"登录失败，错误码：%@", code], nil);
                [[TXCommonHandler sharedInstance] cancelLoginVCAnimated:YES complete:nil];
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

@end

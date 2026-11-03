import UIKit
import Capacitor
import AVFoundation

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // 遊戲的聲音（語音、音樂、音效）當成「播放媒體」：手機切到靜音模式也聽得到，跟看影片一樣
        StarlightAudio.playback()
        // App 用 scene：applicationWillEnterForeground／applicationDidBecomeActive 不一定會被呼叫，
        // 所以改用通知（回到前景、變成作用中、聲音被電話或別的 App 中斷後結束、系統媒體服務重置）
        StarlightAudio.startObserving()
        return true
    }

    func applicationWillResignActive(_ application: UIApplication) {
        // Sent when the application is about to move from active to inactive state. This can occur for certain types of temporary interruptions (such as an incoming phone call or SMS message) or when the user quits the application and it begins the transition to the background state.
        // Use this method to pause ongoing tasks, disable timers, and invalidate graphics rendering callbacks. Games should use this method to pause the game.
    }

    func applicationDidEnterBackground(_ application: UIApplication) {
        // Use this method to release shared resources, save user data, invalidate timers, and store enough application state information to restore your application to its current state in case it is terminated later.
        // If your application supports background execution, this method is called instead of applicationWillTerminate: when the user quits.
    }

    func applicationWillEnterForeground(_ application: UIApplication) {
        StarlightAudio.playback()
        // Called as part of the transition from the background to the active state; here you can undo many of the changes made on entering the background.
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        StarlightAudio.playback()
        // Restart any tasks that were paused (or not yet started) while the application was inactive. If the application was previously in the background, optionally refresh the user interface.
    }

    func applicationWillTerminate(_ application: UIApplication) {
        // Called when the application is about to terminate. Save data if appropriate. See also applicationDidEnterBackground:.
    }

    func application(_ application: UIApplication,
                     configurationForConnecting connectingSceneSession: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: "Default Configuration",
                                          sessionRole: connectingSceneSession.role)
        config.delegateClass = SceneDelegate.self
        return config
    }
}

enum StarlightAudio {
    private static var observers: [NSObjectProtocol] = []

    /// 設定成「播放媒體」並重新啟用。被中斷或切到背景後 iOS 不會自動重新啟用，要自己再叫一次。
    static func playback() {
        let session = AVAudioSession.sharedInstance()
        do {
            try session.setCategory(.playback, mode: .default, options: [.mixWithOthers])
        } catch {
            print("audio session category:", error)
        }
        do {
            try session.setActive(true)
        } catch {
            print("audio session active:", error)
        }
    }

    static func startObserving() {
        guard observers.isEmpty else { return }
        let center = NotificationCenter.default
        observers.append(center.addObserver(forName: UIApplication.willEnterForegroundNotification, object: nil, queue: .main) { _ in
            StarlightAudio.playback()
            StarlightAudio.notifyWeb("starlightforeground")
        })
        observers.append(center.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { _ in
            StarlightAudio.playback()
        })
        observers.append(center.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: .main) { note in
            guard let raw = note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
                  let type = AVAudioSession.InterruptionType(rawValue: raw) else { return }
            if type == .ended {
                StarlightAudio.playback()
                StarlightAudio.notifyWeb("starlightaudio")
            }
        })
        observers.append(center.addObserver(forName: AVAudioSession.mediaServicesWereResetNotification, object: nil, queue: .main) { _ in
            StarlightAudio.playback()
            StarlightAudio.notifyWeb("starlightaudio")
        })
    }

    /// 通知網頁（index.html）重建 Web Audio：window 上會收到同名事件
    static func notifyWeb(_ name: String) {
        for scene in UIApplication.shared.connectedScenes {
            guard let windowScene = scene as? UIWindowScene else { continue }
            for window in windowScene.windows {
                if let bridgeVC = window.rootViewController as? CAPBridgeViewController {
                    bridgeVC.bridge?.triggerWindowJSEvent(eventName: name)
                }
            }
        }
    }
}

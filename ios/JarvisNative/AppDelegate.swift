import UIKit
import WebKit
import SpotifyiOS

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?

    func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
    ) -> Bool {
        let window = UIWindow(frame: UIScreen.main.bounds)
        window.rootViewController = JarvisViewController()
        window.makeKeyAndVisible()
        self.window = window
        return true
    }
}

final class JarvisViewController: UIViewController, WKScriptMessageHandler {
    private var webView: WKWebView!

    override func loadView() {
        let contentController = WKUserContentController()
        contentController.add(self, name: "jarvisNative")

        let configuration = WKWebViewConfiguration()
        configuration.userContentController = contentController
        configuration.allowsInlineMediaPlayback = true

        webView = WKWebView(frame: .zero, configuration: configuration)
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        view = webView
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 2.0/255.0, green: 6.0/255.0, blue: 17.0/255.0, alpha: 1.0)
        guard let url = URL(string: "https://mimizld.github.io/jarvis/") else { return }
        webView.load(URLRequest(url: url))
    }

    func userContentController(
        _ userContentController: WKUserContentController,
        didReceive message: WKScriptMessage
    ) {
        guard message.name == "jarvisNative" else { return }
        let response = String(describing: message.body)
            .replacingOccurrences(of: "\\", with: "\\\\")
            .replacingOccurrences(of: "'", with: "\\'")
        webView.evaluateJavaScript(
            "window.dispatchEvent(new CustomEvent('jarvisNativeMessage', { detail: { value: '\(response)' } }));"
        )
    }

    deinit {
        webView?.configuration.userContentController.removeScriptMessageHandler(forName: "jarvisNative")
    }
}

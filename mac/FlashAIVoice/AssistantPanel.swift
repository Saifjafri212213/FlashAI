import AppKit

/// A non-activating panel keeps the answer visible while another app has focus.
final class AssistantPanel: NSObject {
    private let window: NSPanel
    private let status = NSTextField(labelWithString: "Ready")
    private let body = NSTextView()
    private var question = ""
    private var answer = ""
    private var promptText: String?
    private var hindi = false
    var onOpenFlashAI: (() -> Void)?

    override init() {
        window = NSPanel(contentRect: NSRect(x: 0, y: 0, width: 430, height: 460),
                         styleMask: [.borderless, .nonactivatingPanel],
                         backing: .buffered, defer: false)
        super.init()
        window.isFloatingPanel = true
        window.level = .floating
        window.hidesOnDeactivate = false
        window.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
        window.isReleasedWhenClosed = false
        window.isMovableByWindowBackground = true
        window.backgroundColor = .clear
        window.isOpaque = false
        window.hasShadow = true

        let background = NSView()
        background.wantsLayer = true
        background.layer?.backgroundColor = NSColor(calibratedRed: 0.055, green: 0.07, blue: 0.13, alpha: 0.98).cgColor
        background.layer?.cornerRadius = 20
        background.layer?.borderWidth = 1
        background.layer?.borderColor = NSColor.white.withAlphaComponent(0.14).cgColor
        window.contentView = background

        let title = NSTextField(labelWithString: "✦  FlashAI")
        title.font = .systemFont(ofSize: 18, weight: .bold)
        title.textColor = .white
        title.setAccessibilityIdentifier("flashai-panel-title")
        status.font = .systemFont(ofSize: 12, weight: .medium)
        status.textColor = NSColor(calibratedRed: 0.53, green: 0.72, blue: 1, alpha: 1)
        status.setAccessibilityIdentifier("flashai-panel-status")

        let close = NSButton(title: "✕", target: self, action: #selector(hide))
        close.isBordered = false
        close.font = .systemFont(ofSize: 18, weight: .medium)
        close.contentTintColor = .lightGray
        close.setAccessibilityLabel("Close FlashAI window")

        let divider = NSBox()
        divider.boxType = .separator

        let scroll = NSScrollView()
        scroll.drawsBackground = false
        scroll.hasVerticalScroller = true
        scroll.borderType = .noBorder
        body.isEditable = false
        body.isSelectable = true
        body.drawsBackground = false
        body.textContainerInset = NSSize(width: 0, height: 6)
        body.textContainer?.widthTracksTextView = true
        body.isVerticallyResizable = true
        body.isHorizontallyResizable = false
        body.frame = NSRect(x: 0, y: 0, width: 386, height: 320)
        body.autoresizingMask = [.width]
        body.textContainer?.containerSize = NSSize(width: 386, height: CGFloat.greatestFiniteMagnitude)
        body.setAccessibilityIdentifier("flashai-panel-conversation")
        scroll.documentView = body

        let open = NSButton(title: "Open FlashAI ↗", target: self, action: #selector(openFlashAI))
        open.bezelStyle = .rounded
        open.contentTintColor = .white
        open.font = .systemFont(ofSize: 12, weight: .medium)

        for view in [title, status, close, divider, scroll, open] {
            view.translatesAutoresizingMaskIntoConstraints = false
            background.addSubview(view)
        }
        NSLayoutConstraint.activate([
            title.leadingAnchor.constraint(equalTo: background.leadingAnchor, constant: 22),
            title.topAnchor.constraint(equalTo: background.topAnchor, constant: 20),
            close.trailingAnchor.constraint(equalTo: background.trailingAnchor, constant: -20),
            close.centerYAnchor.constraint(equalTo: title.centerYAnchor),
            close.widthAnchor.constraint(equalToConstant: 26),
            status.leadingAnchor.constraint(equalTo: title.leadingAnchor),
            status.topAnchor.constraint(equalTo: title.bottomAnchor, constant: 5),
            divider.leadingAnchor.constraint(equalTo: background.leadingAnchor, constant: 22),
            divider.trailingAnchor.constraint(equalTo: background.trailingAnchor, constant: -22),
            divider.topAnchor.constraint(equalTo: status.bottomAnchor, constant: 15),
            scroll.leadingAnchor.constraint(equalTo: background.leadingAnchor, constant: 22),
            scroll.trailingAnchor.constraint(equalTo: background.trailingAnchor, constant: -22),
            scroll.topAnchor.constraint(equalTo: divider.bottomAnchor, constant: 12),
            scroll.bottomAnchor.constraint(equalTo: open.topAnchor, constant: -12),
            open.leadingAnchor.constraint(equalTo: background.leadingAnchor, constant: 20),
            open.bottomAnchor.constraint(equalTo: background.bottomAnchor, constant: -18),
        ])
        render()
    }

    func show() {
        if !window.isVisible, let screen = NSScreen.main {
            let visible = screen.visibleFrame
            window.setFrameOrigin(NSPoint(x: visible.maxX - window.frame.width - 24,
                                          y: visible.maxY - window.frame.height - 24))
        }
        window.orderFrontRegardless()
    }

    func begin(hindi: Bool, prompt: String? = nil) {
        self.hindi = hindi
        self.promptText = prompt
        question = ""
        answer = ""
        setStatus(hindi ? "सुन रहा हूँ…" : "Listening…")
        render()
        show()
    }

    func updateQuestion(_ text: String, hindi: Bool) {
        self.hindi = hindi
        question = text
        answer = ""
        setStatus(hindi ? "सुन रहा हूँ…" : "Listening…")
        render()
    }

    func setStatus(_ message: String) { status.stringValue = message }

    func showAnswer(_ text: String, hindi: Bool) {
        self.hindi = hindi
        answer = text
        setStatus(hindi ? "जवाब तैयार है" : "Answer ready")
        render()
    }

    func showProblem(_ text: String, hindi: Bool) {
        self.hindi = hindi
        answer = text
        setStatus(hindi ? "संपर्क नहीं हो पाया" : "Connection problem")
        render()
    }

    @objc func hide() { window.orderOut(nil) }
    @objc private func openFlashAI() {
        if let onOpenFlashAI { onOpenFlashAI() }
        else { NSWorkspace.shared.open(URL(string: "http://localhost:4000")!) }
    }

    private func render() {
        let text = NSMutableAttributedString()
        let paragraph = NSMutableParagraphStyle()
        paragraph.lineSpacing = 5
        func append(_ value: String, size: CGFloat, weight: NSFont.Weight, color: NSColor) {
            text.append(NSAttributedString(string: value, attributes: [
                .font: NSFont.systemFont(ofSize: size, weight: weight),
                .foregroundColor: color,
                .paragraphStyle: paragraph,
            ]))
        }
        let muted = NSColor(calibratedWhite: 0.65, alpha: 1)
        if question.isEmpty && answer.isEmpty {
            let fallbackPrompt = hindi ? "आप क्या जानना चाहते हैं?" : "What do you want to know?"
            append(promptText ?? fallbackPrompt, size: 17, weight: .medium, color: .white)
        } else {
            if !question.isEmpty {
                append(hindi ? "आपने पूछा\n" : "YOU ASKED\n", size: 11, weight: .semibold, color: muted)
                append(question + "\n\n", size: 15, weight: .medium, color: .white)
            }
            if !answer.isEmpty {
                append("FLASH​AI\n", size: 11, weight: .semibold, color: muted)
                append(answer, size: 15, weight: .regular, color: .white)
            }
        }
        body.textStorage?.setAttributedString(text)
        body.scrollToBeginningOfDocument(nil)
    }
}

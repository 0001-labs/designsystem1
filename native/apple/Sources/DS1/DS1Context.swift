import Observation
import SwiftUI

public struct DS1ContextItem: Identifiable {
    public let id = UUID()
    let label: String
    let icon: DS1IconName?
    let danger: Bool
    let disabled: Bool
    let keepsOpen: Bool
    public let action: () -> Void
    public var title: String { label }
    public init(_ label: String, icon: DS1IconName? = nil, danger: Bool = false, disabled: Bool = false, keepsOpen: Bool = false, action: @escaping () -> Void) {
        self.label = label; self.icon = icon; self.danger = danger; self.disabled = disabled; self.keepsOpen = keepsOpen; self.action = action
    }
}

public struct DS1ContextSeparator { public init() {} }

public enum DS1ContextEntry {
    case item(DS1ContextItem)
    case separator

    public static func sections(_ entries: [DS1ContextEntry]) -> [[DS1ContextItem]] {
        var sections: [[DS1ContextItem]] = [[]]
        for entry in entries {
            switch entry {
            case .item(let item): sections[sections.count - 1].append(item)
            case .separator: if sections.last?.isEmpty == false { sections.append([]) }
            }
        }
        return sections.filter { !$0.isEmpty }
    }
}

@resultBuilder public enum DS1ContextBuilder {
    public static func buildExpression(_ item: DS1ContextItem) -> [DS1ContextEntry] { [.item(item)] }
    public static func buildExpression(_ separator: DS1ContextSeparator) -> [DS1ContextEntry] { [.separator] }
    public static func buildExpression(_ entries: [DS1ContextEntry]) -> [DS1ContextEntry] { entries }
    public static func buildBlock(_ parts: [DS1ContextEntry]...) -> [DS1ContextEntry] { parts.flatMap { $0 } }
    public static func buildOptional(_ part: [DS1ContextEntry]?) -> [DS1ContextEntry] { part ?? [] }
    public static func buildEither(first: [DS1ContextEntry]) -> [DS1ContextEntry] { first }
    public static func buildEither(second: [DS1ContextEntry]) -> [DS1ContextEntry] { second }
    public static func buildArray(_ parts: [[DS1ContextEntry]]) -> [DS1ContextEntry] { parts.flatMap { $0 } }
    public static func buildLimitedAvailability(_ part: [DS1ContextEntry]) -> [DS1ContextEntry] { part }
}

public struct DS1ContextPanel<Header: View>: View {
    @Environment(\.ds1Scale) private var scale
    @Environment(\.ds1Typeface) private var typeface
    let sections: [[DS1ContextItem]]
    let maxWidth: CGFloat?
    let close: () -> Void
    let header: Header

    public init(_ entries: [DS1ContextEntry], maxWidth: CGFloat? = nil, close: @escaping () -> Void, @ViewBuilder header: () -> Header) {
        self.sections = DS1ContextEntry.sections(entries); self.maxWidth = maxWidth; self.close = close; self.header = header()
    }

    private static var fill: DS1Color { DS1Color(light: 0x2a2a2a, dark: 0x1e1e1e) }
    private static var hover: DS1Color { DS1Color(light: 0x595959, dark: 0x505050) }

    public var body: some View {
        VStack(alignment: .leading, spacing: 2 * DS1Metrics.line) {
            header
            ForEach(Array(sections.enumerated()), id: \.offset) { _, items in
                VStack(alignment: .leading, spacing: DS1Metrics.line) { ForEach(items) { item in row(item) } }
            }
        }
        .fixedSize()
        .clipShape(RoundedRectangle(cornerRadius: scale.radius, style: .continuous))
        .accessibilityElement(children: .contain)
        .accessibilityAddTraits(.isModal)
    }

    private func row(_ item: DS1ContextItem) -> some View {
        Button {
            if !item.keepsOpen { close() }
            item.action()
        } label: {
            HStack(spacing: 0) {
                Text(item.label)
                    .font(DS1Typeface.font(typeface, size: scale.type))
                    .tracking(scale.tracking)
                    .ds1Clipped()
                    .frame(maxWidth: maxWidth, alignment: .leading)
                    .layoutPriority(1)
                Color.clear.frame(minWidth: 0, idealWidth: 1, maxWidth: .infinity, maxHeight: 0)
                if let icon = item.icon { DS1Icon(icon, size: .large).padding(.leading, scale(2)) }
            }
            .frame(height: scale.control)
            .padding(.horizontal, scale(4))
            .frame(minWidth: scale.squares(4), maxWidth: .infinity, minHeight: scale.unit - DS1Metrics.line, maxHeight: scale.unit - DS1Metrics.line, alignment: .bottomLeading)
            .foregroundStyle(item.danger ? DS1Color.tuned400 : DS1Color(0xffffff))
            .contentShape(Rectangle())
        }
        .buttonStyle(RowStyle())
        .disabled(item.disabled)
        .opacity(item.disabled ? 0.5 : 1)
        .accessibilityLabel(item.label)
    }

    private struct RowStyle: ButtonStyle {
        func makeBody(configuration: Configuration) -> some View {
            configuration.label.background(configuration.isPressed ? DS1ContextPanel.hover : DS1ContextPanel.fill)
        }
    }
}

extension DS1ContextPanel where Header == EmptyView {
    public init(_ entries: [DS1ContextEntry], maxWidth: CGFloat? = nil, close: @escaping () -> Void) {
        self.init(entries, maxWidth: maxWidth, close: close) { EmptyView() }
    }
}

#if os(iOS)
import UIKit

@MainActor @Observable public final class DS1ContextPresenter {
    struct Open: Identifiable {
        let id = UUID()
        let entries: [DS1ContextEntry]
        let point: CGPoint?
        let header: AnyView?
    }
    var open: Open? { didSet { Self.showing = open != nil } }
    public private(set) var lastPoint: CGPoint?
    public private(set) static var showing = false

    public init() {}

    public func show(_ entries: [DS1ContextEntry], at point: CGPoint) {
        guard !DS1ContextEntry.sections(entries).isEmpty else { return }
        UIImpactFeedbackGenerator(style: .medium).impactOccurred()
        present(entries, at: point, header: nil)
    }

    public func show<Header: View>(_ entries: [DS1ContextEntry] = [], at point: CGPoint? = nil, @ViewBuilder header: () -> Header) {
        present(entries, at: point ?? lastPoint, header: AnyView(header()))
    }

    public func close() { open = nil }

    private func present(_ entries: [DS1ContextEntry], at point: CGPoint?, header: AnyView?) {
        UIApplication.shared.sendAction(#selector(UIResponder.resignFirstResponder), to: nil, from: nil, for: nil)
        open = Open(entries: entries, point: point, header: header)
        lastPoint = point
    }
}

extension EnvironmentValues {
    @Entry public var ds1Context: DS1ContextPresenter?
}

private struct DS1ContextHost: ViewModifier {
    @State private var presenter = DS1ContextPresenter()
    func body(content: Content) -> some View {
        content
            .environment(\.ds1Context, presenter)
            .overlay {
                if let open = presenter.open {
                    DS1Viewport { geometry, scale in
                        ZStack(alignment: .topLeading) {
                            Color.clear.contentShape(Rectangle())
                                .onTapGesture { presenter.close() }
                                .gesture(DragGesture(minimumDistance: 4).onChanged { _ in presenter.close() })
                                .accessibilityLabel(DS1Words.shared.text("Close"))
                                .accessibilityAddTraits(.isButton)
                            DS1ContextPlacement(open: open, bounds: geometry.frame(in: .global), scale: scale, close: presenter.close)
                                .id(open.id)
                        }
                    }
                    .ignoresSafeArea()
                    .transition(.opacity.animation(.easeOut(duration: 0.12)))
                }
            }
    }
}

private struct DS1ContextPlacement: View {
    let open: DS1ContextPresenter.Open
    let bounds: CGRect
    let scale: DS1Scale
    let close: () -> Void
    @State private var size: CGSize = .zero
    private var point: CGPoint { open.point ?? CGPoint(x: bounds.midX, y: bounds.midY) }
    var body: some View {
        DS1ContextPanel(open.entries, maxWidth: bounds.width * 0.6 - scale(21), close: close) { open.header }
            .onGeometryChange(for: CGSize.self) { $0.size } action: { size = $0 }
            .offset(x: max(4, min(point.x - bounds.minX, bounds.width - size.width - 4)),
                    y: max(4, min(point.y - bounds.minY, bounds.height - size.height - 4)))
            .opacity(size == .zero ? 0 : 1)
    }
}

private final class TouchPointRecognizer: UIGestureRecognizer {
    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent) { state = .failed }
}

private struct TouchPointReader: UIGestureRecognizerRepresentable {
    let read: (CGPoint) -> Void
    final class Coordinator: NSObject, UIGestureRecognizerDelegate {
        var read: (CGPoint) -> Void = { _ in }
        func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer, shouldRecognizeSimultaneouslyWith other: UIGestureRecognizer) -> Bool { true }
        func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer, shouldReceive touch: UITouch) -> Bool {
            read(touch.location(in: nil))
            return false
        }
    }
    func makeCoordinator(converter: CoordinateSpaceConverter) -> Coordinator { Coordinator() }
    func makeUIGestureRecognizer(context: Context) -> TouchPointRecognizer {
        let recognizer = TouchPointRecognizer()
        recognizer.cancelsTouchesInView = false
        recognizer.delaysTouchesBegan = false
        recognizer.delaysTouchesEnded = false
        recognizer.delegate = context.coordinator
        return recognizer
    }
    func updateUIGestureRecognizer(_ recognizer: TouchPointRecognizer, context: Context) { context.coordinator.read = read }
}

private final class HeldPoint { var point: CGPoint? }

private struct DS1ContextTrigger: ViewModifier {
    let enabled: Bool
    let entries: () -> [DS1ContextEntry]
    @Environment(\.ds1Context) private var context
    @State private var held = HeldPoint()
    @State private var frame: CGRect = .zero
    func body(content: Content) -> some View {
        if enabled, let context {
            content
                .onGeometryChange(for: CGRect.self) { $0.frame(in: .global) } action: { frame = $0 }
                .gesture(TouchPointReader { held.point = $0 })
                .highPriorityGesture(LongPressGesture(minimumDuration: 0.5, maximumDistance: 10).onEnded { _ in
                    context.show(entries(), at: held.point ?? CGPoint(x: frame.minX, y: frame.maxY))
                })
                .accessibilityAction(named: "Actions") { context.show(entries(), at: CGPoint(x: frame.minX, y: frame.maxY)) }
        } else { content }
    }
}

extension View {
    public func ds1ContextHost() -> some View { modifier(DS1ContextHost()) }
    public func ds1ContextMenu(enabled: Bool = true, @DS1ContextBuilder _ entries: @escaping () -> [DS1ContextEntry]) -> some View {
        modifier(DS1ContextTrigger(enabled: enabled, entries: entries))
    }
}

public struct DS1ContextButton<Label: View>: View {
    @Environment(\.ds1Context) private var context
    @State private var frame: CGRect = .zero
    let entries: () -> [DS1ContextEntry]
    let label: Label
    public init(@DS1ContextBuilder _ entries: @escaping () -> [DS1ContextEntry], @ViewBuilder label: () -> Label) {
        self.entries = entries; self.label = label()
    }
    public var body: some View {
        Button { context?.show(entries(), at: CGPoint(x: frame.minX, y: frame.maxY)) } label: { label }
            .onGeometryChange(for: CGRect.self) { $0.frame(in: .global) } action: { frame = $0 }
    }
}
#endif

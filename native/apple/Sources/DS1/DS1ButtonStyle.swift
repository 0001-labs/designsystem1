import SwiftUI

public struct DS1ButtonStyle: ButtonStyle {
    public enum Kind: Sendable { case plain, secondary, primary }

    let kind: Kind
    let accent: Color?
    let segment: Bool
    let icon: VerticalAlignment?
    public init(_ kind: Kind = .plain, accent: Color? = nil, segment: Bool = false) {
        self.init(kind, accent: accent, segment: segment, icon: nil)
    }
    init(_ kind: Kind, accent: Color? = nil, segment: Bool = false, icon: VerticalAlignment?) {
        self.kind = kind; self.accent = accent; self.segment = segment; self.icon = icon
    }

    public func makeBody(configuration: Configuration) -> some View {
        Face(configuration: configuration, style: self)
    }

    struct Face: View {
        @Environment(\.ds1Scale) private var scale
        @Environment(\.ds1Typeface) private var typeface
        @Environment(\.isEnabled) private var enabled
        @Environment(\.dynamicTypeSize) private var textSize
        let configuration: Configuration
        let style: DS1ButtonStyle

        var body: some View {
            let icon = style.icon != nil
            let filled = style.kind != .plain
            let grows = typeface?.followsTextSize == true && textSize > .large && !icon
            WholeSquares(unit: filled && !icon && !style.segment ? scale.unit : nil, centered: true) {
                Group {
                    if icon { configuration.label }
                    else if grows && textSize.isAccessibilitySize { configuration.label.fixedSize(horizontal: false, vertical: true) }
                    else { configuration.label.ds1Clipped() }
                }
                .environment(\.ds1ButtonFilled, filled)
                .font(DS1Typeface.font(typeface, size: scale.type, follows: true))
                .tracking(scale.tracking)
                .baselineOffset(0)
                .padding(.horizontal, filled && !icon ? scale.buttonInset : 0)
            }
            .modifier(ButtonInk(primary: style.kind == .primary, accent: style.accent))
            .frame(minWidth: icon ? scale.control : nil)
            .frame(height: grows ? nil : scale.control)
            .background(background, in: RoundedRectangle(cornerRadius: scale.radius, style: .continuous))
            .frame(minHeight: scale.unit, alignment: Alignment(horizontal: .center, vertical: style.icon ?? .bottom))
            .contentShape(Rectangle())
            .opacity(!enabled ? 0.5 : configuration.isPressed ? 0.7 : 1)
        }

        private var background: AnyShapeStyle {
            switch style.kind {
            case .plain: AnyShapeStyle(Color.clear)
            case .secondary: AnyShapeStyle(DS1Color.fill)
            case .primary: style.accent.map { AnyShapeStyle($0) } ?? AnyShapeStyle(DS1Color.accent)
            }
        }
    }
}

private struct ButtonInk: ViewModifier {
    let primary: Bool
    let accent: Color?
    func body(content: Content) -> some View {
        if primary, let accent { content.modifier(AccentInk(accent: accent)) }
        else { content.foregroundStyle(primary ? DS1Color.onAccent : DS1Color.text) }
    }
}

private struct AccentInk: ViewModifier {
    @Environment(\.self) private var environment
    let accent: Color
    func body(content: Content) -> some View { content.foregroundStyle(DS1Color.ink(on: accent, in: environment)) }
}

struct DS1TextButton: View {
    @Environment(\.ds1Scale) private var scale
    let title: String
    let action: () -> Void

    var body: some View {
        Button(action: action) { Text(DS1Font.attributed(title, scale: scale)) }
    }
}

public struct DS1ButtonLabel: View {
    public enum Side: Sendable { case leading, trailing }

    @Environment(\.ds1Scale) private var scale
    @Environment(\.ds1ButtonFilled) private var filled
    let text: String
    let icon: DS1IconName
    let side: Side

    public init(_ text: String, icon: DS1IconName, side: Side = .trailing) {
        self.text = text; self.icon = icon; self.side = side
    }

    public var body: some View {
        HStack(spacing: 0) {
            if side == .leading { glyph }
            Text(DS1Font.attributed(text, scale: scale))
            if side == .trailing { glyph }
        }
    }

    private var glyph: some View {
        DS1Icon(icon, size: .large)
            .padding(side == .trailing ? .trailing : .leading, filled ? -scale(4) : 0)
    }
}

private struct DS1ButtonFilledKey: EnvironmentKey {
    static let defaultValue = false
}

extension EnvironmentValues {
    var ds1ButtonFilled: Bool {
        get { self[DS1ButtonFilledKey.self] }
        set { self[DS1ButtonFilledKey.self] = newValue }
    }
}

extension ButtonStyle where Self == DS1ButtonStyle {
    public static var ds1: DS1ButtonStyle { DS1ButtonStyle() }
    public static func ds1(_ kind: DS1ButtonStyle.Kind, accent: Color? = nil, segment: Bool = false) -> DS1ButtonStyle {
        DS1ButtonStyle(kind, accent: accent, segment: segment)
    }
    public static func ds1Icon(_ kind: DS1ButtonStyle.Kind = .plain, accent: Color? = nil, alignment: VerticalAlignment = .top) -> DS1ButtonStyle {
        DS1ButtonStyle(kind, accent: accent, icon: alignment)
    }
}

public struct DS1IconButton: View {
    @Environment(\.ds1Scale) private var scale
    let icon: DS1IconName
    let label: Text
    let kind: DS1ButtonStyle.Kind
    let size: DS1Icon.Size
    let alignment: VerticalAlignment
    let action: () -> Void
    public init(_ icon: DS1IconName, label: String, kind: DS1ButtonStyle.Kind = .plain, size: DS1Icon.Size = .regular, alignment: VerticalAlignment = .top, action: @escaping () -> Void) {
        self.init(icon, label: Text(label), kind: kind, size: size, alignment: alignment, action: action)
    }
    public init(_ icon: DS1IconName, label: Text, kind: DS1ButtonStyle.Kind = .plain, size: DS1Icon.Size = .regular, alignment: VerticalAlignment = .top, action: @escaping () -> Void) {
        self.icon = icon; self.label = label; self.kind = kind; self.size = size; self.alignment = alignment; self.action = action
    }
    public var body: some View {
        Button(action: action) {
            DS1Icon(icon, size: size)
                .foregroundStyle(kind == .plain ? DS1Color.textMuted : kind == .primary ? DS1Color.onAccent : DS1Color.text)
                .frame(width: scale.control)
        }
        .buttonStyle(.ds1Icon(kind, alignment: alignment))
        .accessibilityLabel(label)
    }
}

public struct DS1DangerButton: View {
    let label: String
    let action: () -> Void
    public init(_ label: String, action: @escaping () -> Void) { self.label = label; self.action = action }
    public var body: some View {
        Button(action: action) { DS1ControlText(label, colour: .danger) }.buttonStyle(.ds1(.secondary))
    }
}

import SwiftUI

public struct DS1Typeface: Equatable, Sendable {
    public let id: String
    public let followsTextSize: Bool
    public let font: @Sendable (CGFloat) -> Font
    public init(id: String, followsTextSize: Bool = false, font: @escaping @Sendable (CGFloat) -> Font) {
        self.id = id; self.followsTextSize = followsTextSize; self.font = font
    }
    static func font(_ typeface: DS1Typeface?, size: CGFloat, follows: Bool = false) -> Font {
        guard let typeface else { return DS1Font.font(.regular, size: size) }
        #if os(iOS)
        if follows && typeface.followsTextSize { return typeface.font(UIFontMetrics(forTextStyle: .body).scaledValue(for: size)) }
        #endif
        return typeface.font(size)
    }
    public static func == (a: Self, b: Self) -> Bool { a.id == b.id && a.followsTextSize == b.followsTextSize }
}

extension EnvironmentValues {
    @Entry public var ds1Typeface: DS1Typeface?
}

private struct ClippedLine: Layout {
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        guard let view = subviews.first else { return .zero }
        let ideal = view.sizeThatFits(.unspecified)
        return CGSize(width: min(ideal.width, max(0, proposal.width ?? ideal.width)), height: ideal.height)
    }
    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        subviews.first?.place(at: CGPoint(x: bounds.minX, y: bounds.midY), anchor: .leading, proposal: .unspecified)
    }
}

private struct ClippedText: ViewModifier {
    @Environment(\.ds1Scale) private var scale
    let fade: CGFloat?
    func body(content: Content) -> some View {
        let width = fade ?? scale(12)
        ViewThatFits(in: .horizontal) {
            content.lineLimit(1).fixedSize(horizontal: true, vertical: false)
            ClippedLine { content.lineLimit(1) }
                .clipped()
                .mask {
                    HStack(spacing: 0) {
                        Color.black
                        LinearGradient(colors: [.black, .clear], startPoint: .leading, endPoint: .trailing).frame(width: width)
                    }
                }
        }
    }
}

extension View {
    public func ds1Clipped(fade: CGFloat? = nil) -> some View { modifier(ClippedText(fade: fade)) }
}

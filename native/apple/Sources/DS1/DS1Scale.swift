import SwiftUI

public struct DS1Scale: Equatable, Sendable {
    public let factor: CGFloat
    public var corner: CGFloat = DS1Metrics.radius {
        didSet { inset = corner > DS1Metrics.radius ? 5 : corner > 0 ? 2.5 : 0.5 }
    }
    private var inset: CGFloat = 4

    public init(factor: CGFloat) { self.factor = factor }

    mutating func shape(like other: DS1Scale) { corner = other.corner; inset = other.inset }

    public static func device(width: CGFloat, pixels: CGFloat? = nil) -> DS1Scale {
        let clamped = min(DS1Metrics.scaleMax, max(DS1Metrics.scaleMin, width / DS1Metrics.scaleBase))
        if let pixels, pixels > 0 {
            let perSquare = DS1Metrics.square * pixels
            return DS1Scale(factor: (clamped * perSquare).rounded(.down) / perSquare)
        }
        let step = pow(10, CGFloat(DS1Metrics.scaleDecimals))
        return DS1Scale(factor: (clamped * step).rounded() / step)
    }

    public func columnWidth(in width: CGFloat, measure: CGFloat, margin: CGFloat) -> CGFloat {
        max(0, min(squares(measure), width - 2 * margin))
    }

    public static let desktop = DS1Scale(factor: 1)

    public func callAsFunction(_ length: CGFloat) -> CGFloat { length * factor }
    public func squares(_ squares: CGFloat) -> CGFloat { squares * unit }

    public var unit: CGFloat { DS1Metrics.square * factor }
    public var half: CGFloat { DS1Metrics.half * factor }
    public var control: CGFloat { DS1Metrics.control * factor }
    public var row: CGFloat { DS1Metrics.row * factor }
    public var itemWidth: CGFloat { DS1Metrics.itemWidth * factor }
    public var itemHeight: CGFloat { DS1Metrics.itemHeight * factor }
    public var type: CGFloat { DS1Metrics.typeDefault * factor }
    public var small: CGFloat { DS1Metrics.typeSmall * factor }
    public var heading: CGFloat { DS1Metrics.typeHeading * factor }
    public var display: CGFloat { DS1Metrics.typeDisplay * factor }
    public var leading: CGFloat { DS1Metrics.leading * factor }
    public var tracking: CGFloat { DS1Metrics.tracking * factor }
    public var displayTracking: CGFloat { DS1Metrics.displayTracking * factor }
    public var line: CGFloat { DS1Metrics.line }
    public var radius: CGFloat { min(corner * factor, control / 2) }
    public var buttonInset: CGFloat { inset * factor }

    public func wholeSquares(in width: CGFloat) -> CGFloat { max(0, (width / unit).rounded(.down)) * unit }
}

private struct DS1ScaleKey: EnvironmentKey {
    static let defaultValue = DS1Scale.desktop
}

extension EnvironmentValues {
    public var ds1Scale: DS1Scale {
        get { self[DS1ScaleKey.self] }
        set { self[DS1ScaleKey.self] = newValue }
    }
}

public struct DS1Viewport<Content: View>: View {
    @Environment(\.displayScale) private var pixels
    @Environment(\.ds1Scale) private var outer
    let corner: CGFloat?
    let content: (GeometryProxy, DS1Scale) -> Content

    public init(corner: CGFloat? = nil, @ViewBuilder content: @escaping (GeometryProxy, DS1Scale) -> Content) {
        self.corner = corner
        self.content = content
    }

    public var body: some View {
        GeometryReader { geometry in
            let scale = scale(width: geometry.size.width)
            content(geometry, scale)
                .environment(\.ds1Scale, scale)
                .font(DS1Font.font(.regular, size: scale.type))
        }
    }
    private func scale(width: CGFloat) -> DS1Scale {
        #if os(macOS)
        var scale = DS1Scale.desktop
        #else
        var scale = DS1Scale.device(width: width, pixels: pixels)
        #endif
        scale.shape(like: outer)
        if let corner { scale.corner = corner }
        return scale
    }
}

extension View {
    public func ds1Scaled(corner: CGFloat? = nil) -> some View {
        DS1Viewport(corner: corner) { _, _ in self }
    }
    public func ds1Corner(_ corner: CGFloat) -> some View {
        transformEnvironment(\.ds1Scale) { $0.corner = corner }
    }
}

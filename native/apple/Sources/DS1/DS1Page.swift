import SwiftUI

public typealias DS1View<Content: View> = DS1Page<Content>

public struct DS1Page<Content: View>: View {
    let measure: CGFloat
    let grid: Bool
    let bleed: CGFloat
    let content: Content

    public init(measure: CGFloat = 32, grid: Bool = false, bleed: CGFloat = 0, @ViewBuilder content: () -> Content) {
        self.measure = measure
        self.grid = grid
        self.bleed = bleed
        self.content = content()
    }

    @Environment(\.ds1Paper) private var paper
    @Environment(\.displayScale) private var pixels

    public var body: some View {
        DS1Viewport { geometry, scale in
            let width = min(scale.squares(measure), scale.wholeSquares(in: geometry.size.width - 2 * scale.unit))
            let inset = ((geometry.size.width - width) / 2 * pixels).rounded(.down) / pixels
            ScrollView {
                VStack(alignment: .leading, spacing: 0) { content }
                    .frame(width: width + 2 * scale(bleed), alignment: .leading)
                    .padding(.vertical, scale.unit)
                    .padding(.leading, inset - scale(bleed))
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .frame(minHeight: geometry.size.height, alignment: .top)
                    .background(alignment: .topLeading) {
                        if grid { DS1PaperGrid(origin: CGPoint(x: inset, y: 0)) }
                    }
            }
            .background { Rectangle().fill(paper).ignoresSafeArea() }
        }
    }
}

public struct DS1PaperGrid: View {
    @Environment(\.ds1Scale) private var scale
    let colour: DS1Color
    let origin: CGPoint?

    public init(_ colour: DS1Color = DS1Color.slate.withOpacity(0.169), origin: CGPoint? = nil) {
        self.colour = colour
        self.origin = origin
    }

    public var body: some View {
        Canvas { context, size in
            let step = scale.unit
            var path = Path()
            var x = (origin?.x ?? size.width / 2).truncatingRemainder(dividingBy: step)
            while x <= size.width {
                path.move(to: CGPoint(x: x, y: 0))
                path.addLine(to: CGPoint(x: x, y: size.height))
                x += step
            }
            var y = (origin?.y ?? 0).truncatingRemainder(dividingBy: step)
            while y <= size.height {
                path.move(to: CGPoint(x: 0, y: y))
                path.addLine(to: CGPoint(x: size.width, y: y))
                y += step
            }
            context.stroke(path, with: .style(colour), lineWidth: DS1Metrics.line)
        }
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }
}

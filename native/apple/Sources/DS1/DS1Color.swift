import SwiftUI
#if canImport(UIKit)
import UIKit
#elseif canImport(AppKit)
import AppKit
#endif

public struct DS1Color: ShapeStyle, Hashable, Sendable {
    public let light: UInt32
    public let dark: UInt32
    public let lightOpacity: Double
    public let darkOpacity: Double

    public init(light: UInt32, dark: UInt32, lightOpacity: Double = 1, darkOpacity: Double = 1) {
        self.light = light
        self.dark = dark
        self.lightOpacity = lightOpacity
        self.darkOpacity = darkOpacity
    }

    public init(_ value: UInt32, opacity: Double = 1) {
        self.init(light: value, dark: value, lightOpacity: opacity, darkOpacity: opacity)
    }

    public func value(dark isDark: Bool) -> (red: Double, green: Double, blue: Double, opacity: Double) {
        let v = isDark ? dark : light
        return (Double((v >> 16) & 0xff) / 255, Double((v >> 8) & 0xff) / 255, Double(v & 0xff) / 255, isDark ? darkOpacity : lightOpacity)
    }

    public func resolve(in environment: EnvironmentValues) -> Color.Resolved {
        let v = value(dark: environment.colorScheme == .dark)
        return Color.Resolved(colorSpace: .sRGB, red: Float(v.red), green: Float(v.green), blue: Float(v.blue), opacity: Float(v.opacity))
    }

    public func withOpacity(_ opacity: Double) -> DS1Color {
        DS1Color(light: light, dark: dark, lightOpacity: lightOpacity * opacity, darkOpacity: darkOpacity * opacity)
    }

    #if canImport(UIKit)
    public var uiColor: UIColor {
        UIColor { traits in
            let v = value(dark: traits.userInterfaceStyle == .dark)
            return UIColor(red: v.red, green: v.green, blue: v.blue, alpha: v.opacity)
        }
    }
    public var color: Color { Color(uiColor: uiColor) }
    #elseif canImport(AppKit)
    public var nsColor: NSColor {
        NSColor(name: nil) { appearance in
            let v = value(dark: appearance.bestMatch(from: [.aqua, .darkAqua]) == .darkAqua)
            return NSColor(srgbRed: v.red, green: v.green, blue: v.blue, alpha: v.opacity)
        }
    }
    public var color: Color { Color(nsColor: nsColor) }
    #endif
}

public struct DS1PaletteEntry: Hashable, Sendable {
    public let name: String
    public let colour: DS1Color
    public let pastelName: String
    public let pastel: DS1Color
    public let ink: Bool
}

private struct DS1PaperKey: EnvironmentKey {
    static let defaultValue = DS1Color.paper
}

extension EnvironmentValues {
    public var ds1Paper: DS1Color {
        get { self[DS1PaperKey.self] }
        set { self[DS1PaperKey.self] = newValue }
    }
}

extension View {
    public func ds1Paper(_ paper: DS1Color) -> some View {
        environment(\.ds1Paper, paper)
    }
}

extension DS1Color {
    public static func contrast(_ a: DS1Color, _ b: DS1Color, paper: DS1Color = .paper, dark: Bool) -> Double {
        func solid(_ colour: DS1Color) -> (Double, Double, Double) {
            let c = colour.value(dark: dark), p = paper.value(dark: dark)
            return (c.red * c.opacity + p.red * (1 - c.opacity), c.green * c.opacity + p.green * (1 - c.opacity), c.blue * c.opacity + p.blue * (1 - c.opacity))
        }
        func luminance(_ rgb: (Double, Double, Double)) -> Double {
            func linear(_ v: Double) -> Double { v <= 0.04045 ? v / 12.92 : pow((v + 0.055) / 1.055, 2.4) }
            return 0.2126 * linear(rgb.0) + 0.7152 * linear(rgb.1) + 0.0722 * linear(rgb.2)
        }
        let (x, y) = (luminance(solid(a)), luminance(solid(b)))
        return (max(x, y) + 0.05) / (min(x, y) + 0.05)
    }

    public static func ink(on fill: Color, in environment: EnvironmentValues) -> DS1Color {
        let c = fill.resolve(in: environment)
        func byte(_ value: Float) -> UInt32 { UInt32((min(1, max(0, value)) * 255).rounded()) }
        let solid = DS1Color(byte(c.red) << 16 | byte(c.green) << 8 | byte(c.blue), opacity: Double(c.opacity))
        let dark = environment.colorScheme == .dark
        if contrast(.onAccent, solid, paper: environment.ds1Paper, dark: dark) >= 4.5 { return .onAccent }
        let (black, white) = (DS1Color(0x000000), DS1Color(0xffffff))
        let onWhite = contrast(white, solid, paper: environment.ds1Paper, dark: dark)
        return onWhite >= 4.5 || onWhite > contrast(black, solid, paper: environment.ds1Paper, dark: dark) ? white : black
    }

    public static func readable(_ preferred: DS1Color, on fills: [DS1Color], paper: DS1Color = .paper, dark: Bool) -> DS1Color? {
        let worst = { (ink: DS1Color) in fills.map { contrast(ink, $0, paper: paper, dark: dark) }.min() ?? .infinity }
        if worst(preferred) >= 4.5 { return preferred }
        let (black, white) = (DS1Color(0x000000), DS1Color(0xffffff))
        let best = worst(black) >= worst(white) ? black : white
        return worst(best) >= 4.5 ? best : nil
    }
}

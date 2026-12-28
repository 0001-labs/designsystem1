import ImageIO
import SwiftUI
import XCTest
@testable import DS1

@MainActor
final class Catalogue: XCTestCase {
    private struct Piece {
        let name: String
        let view: AnyView
        let squares: Bool
        init<V: View>(_ name: String, squares: Bool = true, @ViewBuilder _ view: () -> V) { self.name = name; self.squares = squares; self.view = AnyView(view()) }
    }

    private var pieces: [Piece] {
        let days = (1 ... 7).map { DS1CalendarDay("2026-12-\($0)", label: "\($0)", today: $0 == 3, marks: $0 == 5 ? [.sharp] : [], description: "December \($0)") }
        return [
            Piece("text") { DS1LineText("Arrows → stay in Inter ↗", tone: .muted) },
            Piece("arrow button") { Button("Next →") {}.buttonStyle(.ds1(.secondary)) },
            Piece("figures") { DS1Figures("1 234,50 kr") },
            Piece("wrapped text") { DS1LineText("A longer sentence that wraps onto a second line inside the column.", wrap: true).frame(width: 200) },
            Piece("wrapped display") { DS1LineText("A display heading that wraps", style: .display, wrap: true).frame(width: 160) },
            Piece("buttons") {
                HStack(spacing: 8) {
                    Button("Plain") {}.buttonStyle(.ds1)
                    Button("Secondary") {}.buttonStyle(.ds1(.secondary))
                    Button {} label: { DS1ButtonLabel("Next", icon: .info) }.buttonStyle(.ds1(.primary))
                    DS1IconButton(.check, label: "Done") {}
                    DS1DangerButton("Delete") {}
                }
            },
            Piece("row") { DS1Row(rule: true) { DS1LineText("A row") } },
            Piece("rule", squares: false) { DS1Rule() },
            Piece("checkbox") { DS1Checkbox("Remember", isOn: .constant(true)) },
            Piece("radio") { DS1Radio("Monthly", selected: true) {} },
            Piece("switch", squares: false) { Toggle("Sounds", isOn: .constant(true)).toggleStyle(DS1SwitchStyle()) },
            Piece("choice") { DS1Choice("Grid", selected: true) {} },
            Piece("split button", squares: false) { DS1SplitButton([DS1Segment(1, "Day"), DS1Segment(2, "Week")], selection: 1) { _ in } },
            Piece("tabs") { DS1Tabs([DS1Segment(1, "One"), DS1Segment(2, "Two")], selection: .constant(1)) },
            Piece("select") { DS1Select([DS1Option(1, "First"), DS1Option(2, "Second")], selection: .constant(1), label: "Order") },
            Piece("field") { DS1Field("Name", text: .constant("Ada"), label: "Name") },
            Piece("text field", squares: false) { TextField("Search", text: .constant("")).textFieldStyle(DS1FieldStyle()) },
            Piece("badge") { DS1Badge("New", icon: .check) },
            Piece("tag") { DS1Tag("Design", accent: .apple) },
            Piece("token") { DS1Token("ada@example.com", removeLabel: "Remove") {} },
            Piece("swatch", squares: false) { DS1Swatch(DS1Color.sharp.color, selected: true) },
            Piece("link", squares: false) { DS1Link("Open") {} },
            Piece("avatar", squares: false) { DS1AvatarGroup { DS1Avatar(initial: "A"); DS1Avatar(initial: "B") } },
            Piece("stat") { DS1Stat("Spent", value: "1 200 kr", caption: "This month") },
            Piece("bars") { DS1Bars([DS1BarItem(label: "Jan", value: 3), DS1BarItem(label: "Feb", value: 5, tone: .up)]) },
            Piece("comparison") { DS1ComparisonBars(current: 4, previous: 3, label: "Food") },
            Piece("calendar") { DS1Calendar(weekdays: ["M", "T", "W", "T", "F", "S", "S"], days: days, value: .constant("2026-12-3")) },
            Piece("notice") { DS1Notice(tone: .warning, heading: "Check this", text: "Something needs a look.") },
            Piece("empty") { DS1Empty(heading: "Nothing yet", text: "Add the first one.") },
            Piece("loading", squares: false) { DS1Loading() },
            Piece("menu", squares: false) { DS1Menu { DS1MenuLabel("Sort"); DS1MenuItem("Name", selected: true) {}; DS1MenuSeparator(); DS1MenuItem("Delete", danger: true) {} } },
            Piece("accent buttons") {
                HStack(spacing: 8) {
                    Button("Save") {}.buttonStyle(.ds1(.primary, accent: DS1Color.sharp.color))
                    Button {} label: { DS1Icon(.star, size: .large) }.buttonStyle(.ds1Icon(.primary, accent: DS1Color.yellow.color, alignment: .bottom))
                }
            },
            Piece("clipped button") { Button("A label that is wider than its place") {}.buttonStyle(.ds1(.secondary)).frame(width: 120, alignment: .leading) },
            Piece("context", squares: false) { DS1ContextPanel([.item(DS1ContextItem("Move to Doing") {}), .item(DS1ContextItem("Star", icon: .star) {}), .separator, .item(DS1ContextItem("Delete", icon: .delete, danger: true) {})], close: {}) },
            Piece("overlay", squares: false) { DS1OverlayBox(title: "Rename", description: "Choose a new name.", onClose: {}) { DS1Field(text: .constant("Ada")) } footer: { Button("Save") {}.buttonStyle(.ds1(.primary)) } },
            Piece("accordion") { DS1Accordion("Details", isOpen: .constant(true)) { DS1LineText("Inside") } },
            Piece("sidebar") { DS1Sidebar([DS1SidebarItem(id: "a", label: "Inbox", current: true), DS1SidebarItem(id: "b", label: "Later", depth: 1)]) { _ in } },
            Piece("table") { DS1Table([("Rent", "9 000"), ("Food", "3 100")], columns: [DS1Column("Item") { $0.0 }, DS1Column("Amount", numeric: true) { $0.1 }]) },
            Piece("cycle") { DS1ThemeCycle() },
        ]
    }

    private func render(_ piece: Piece, scale: DS1Scale, pixels: CGFloat, scheme: ColorScheme) -> CGImage? {
        let renderer = ImageRenderer(content: piece.view
            .background(DS1Color.paper)
            .environment(\.ds1Scale, scale)
            .environment(\.colorScheme, scheme)
            .frame(width: scale.squares(16), alignment: .leading)
            .fixedSize(horizontal: false, vertical: true))
        renderer.scale = pixels
        return renderer.cgImage
    }

    func testCalendarDatesReadOnTheirFills() {
        let marks: [[DS1Color]] = [[.sharp], [.apple], [.tuned600], [.yellow], [.pink], [.sharp, .apple], [DS1Color(0x2985bd)]]
        let days = marks.enumerated().map { DS1CalendarDay("2026-12-\($0.offset + 10)", label: "\($0.offset + 10)", marks: $0.element, description: "") }
            + [DS1CalendarDay("2026-12-3", label: "3", today: true, description: ""), DS1CalendarDay("2026-12-4", label: "4", description: "")]
        let calendar = DS1Calendar(weekdays: [], days: days, value: .constant("2026-12-4"))
        for dark in [false, true] {
            for day in days {
                let fills = calendar.fills(for: day, paper: .paper, dark: dark)
                let ink = calendar.ink(for: day, marked: true, paper: .paper, dark: dark)
                for fill in fills {
                    XCTAssertGreaterThanOrEqual(DS1Color.contrast(ink, fill, dark: dark), 4.5, "\(day.label) in \(dark ? "dark" : "light")")
                }
            }
        }
    }

    func testInkReadsOnEveryAccent() {
        for dark in [false, true] {
            var environment = EnvironmentValues()
            environment.colorScheme = dark ? .dark : .light
            for accent in [DS1Color.sharp, .apple, .yellow, .tuned600, .pink, .fill, DS1Color(0x000000), DS1Color(0xffffff)] {
                XCTAssertGreaterThanOrEqual(DS1Color.contrast(DS1Color.ink(on: accent.color, in: environment), accent, dark: dark), 4.5)
            }
        }
    }

    func testMenuDropsEmptySections() {
        let item = DS1ContextEntry.item(DS1ContextItem("One") {})
        XCTAssertEqual(DS1ContextEntry.sections([.separator, item, .separator, .separator, item, .separator]).map(\.count), [1, 1])
    }

    #if os(macOS)
    func testNumberFieldUsesOnlyTheDesignBackground() {
        let field = TextField("Count", value: .constant(42), format: .number).textFieldStyle(.ds1)
        let host = NSHostingView(rootView: field.frame(width: DS1Scale.desktop.squares(3)))
        host.setFrameSize(host.fittingSize)
        host.layoutSubtreeIfNeeded()
        var views: [NSView] = [host]
        while let view = views.popLast() {
            if let input = view as? NSTextField {
                XCTAssertFalse(input.isBezeled)
                XCTAssertFalse(input.drawsBackground)
                return
            }
            views.append(contentsOf: view.subviews)
        }
        XCTFail("Expected a native number field")
    }
    #endif

    func testEveryPieceRendersAtDesktopAndPhoneScale() throws {
        let folder = ProcessInfo.processInfo.environment["DS1_CATALOGUE"].map { URL(fileURLWithPath: $0) }
        for (scale, pixels) in [(DS1Scale.desktop, CGFloat(2)), (DS1Scale.device(width: 390, pixels: 3), CGFloat(3))] {
            for scheme in [ColorScheme.light, .dark] { for piece in pieces {
                let image = try XCTUnwrap(render(piece, scale: scale, pixels: pixels, scheme: scheme), "\(piece.name) at \(scale.factor) did not render")
                XCTAssertGreaterThan(image.width, 0, piece.name)
                XCTAssertGreaterThan(image.height, 0, piece.name)
                if piece.squares {
                    let height = CGFloat(image.height) / pixels
                    XCTAssertEqual(height, (height / scale.unit).rounded() * scale.unit, accuracy: 1.01 / pixels, "\(piece.name) at \(scale.factor) is \(height / scale.unit) squares high")
                }
                guard let folder else { continue }
                try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
                let file = folder.appendingPathComponent("\(piece.name) \(scale.factor) \(scheme).png") as CFURL
                let png = try XCTUnwrap(CGImageDestinationCreateWithURL(file, "public.png" as CFString, 1, nil))
                CGImageDestinationAddImage(png, image, nil)
                XCTAssertTrue(CGImageDestinationFinalize(png), piece.name)
            } }
        }
    }
}

import CoreText
import SwiftUI
import XCTest
@testable import DS1

final class Arrows: XCTestCase {
    private func drawn(_ character: Character, in font: CTFont) -> String {
        let string = String(character) as CFString
        return CTFontCopyPostScriptName(CTFontCreateForString(font, string, CFRange(location: 0, length: CFStringGetLength(string)))) as String
    }

    func testEveryTextFaceHandsArrowsToInter() {
        for face in [DS1Font.Face.regular, .medium, .compressed, .mono] where DS1Font.isAvailable(face) {
            let font = DS1Font.ctFont(face, size: 14)
            for arrow in "←↑→↓↔⇧⟶⤓⬆" { XCTAssertEqual(drawn(arrow, in: font), "Inter-Regular", "\(face) draws \(arrow)") }
            for letter in "Aa2%" { XCTAssertEqual(drawn(letter, in: font), face.rawValue, "\(face) draws \(letter)") }
        }
    }

    func testEveryViewTakesItsFaceFromDS1Font() throws {
        let sources = URL(fileURLWithPath: #filePath).deletingLastPathComponent().appendingPathComponent("../../Sources/DS1").standardized
        let files = try XCTUnwrap(FileManager.default.enumerator(at: sources, includingPropertiesForKeys: nil)).compactMap { $0 as? URL }.filter { $0.pathExtension == "swift" }
        XCTAssertFalse(files.isEmpty)
        for file in files where file.lastPathComponent != "DS1Font.swift" {
            let source = try String(contentsOf: file, encoding: .utf8)
            for face in [".system(", "Font.custom(", ".custom(", "UIFont(", "NSFont(", "CTFontCreateWithName("] {
                XCTAssertFalse(source.contains(face), "\(file.lastPathComponent) uses \(face); take faces from DS1Font so arrows stay in Inter")
            }
        }
    }

    @MainActor
    func testSwiftUITextDrawsArrowsInInter() throws {
        func ink(_ font: Font) throws -> CGSize { try inkOf(Text("→").font(font)) }
        func inkOf(_ view: some View) throws -> CGSize {
            let renderer = ImageRenderer(content: view.foregroundStyle(.black).padding(8).background(.white))
            renderer.scale = 2
            let image = try XCTUnwrap(renderer.cgImage)
            let context = try XCTUnwrap(CGContext(data: nil, width: image.width, height: image.height, bitsPerComponent: 8, bytesPerRow: image.width, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: 0))
            context.draw(image, in: CGRect(x: 0, y: 0, width: image.width, height: image.height))
            let bytes = try XCTUnwrap(context.data).assumingMemoryBound(to: UInt8.self)
            var box = CGRect.null
            for y in 0 ..< image.height { for x in 0 ..< image.width where bytes[y * image.width + x] < 128 { box = box.union(CGRect(x: x, y: y, width: 1, height: 1)) } }
            return box.size
        }
        let size: CGFloat = 40
        let inter = try ink(DS1Font.font(.arrows, size: size))
        let own = try ink(Font(CTFontCreateWithName(DS1Font.Face.regular.rawValue as CFString, size, nil)))
        XCTAssertNotEqual(own, inter, "Inter's arrow must look different from the text face's own, or this test proves nothing")
        for face in [DS1Font.Face.regular, .medium, .compressed, .mono] where DS1Font.isAvailable(face) {
            XCTAssertEqual(try ink(DS1Font.font(face, size: size)), inter, "\(face) draws its own arrow")
        }
        let scaled = try inkOf(Text("→").frame(width: 80, height: 40).ds1Scaled().frame(width: 80, height: 40))
        XCTAssertEqual(scaled, try ink(DS1Font.font(.arrows, size: DS1Scale.desktop.type)), "plain text in a DS1 view takes the system face")
    }

    func testBundledSubset() {
        let font = DS1Font.ctFont(.arrows, size: 14)
        XCTAssertEqual(CTFontCopyPostScriptName(font) as String, "Inter-Regular")
        let arrows = "←↑→↓↔↕↖↗↘↙↩↪↰↱↳↴↵↺↻⇐⇒⇔⇞⇟⇤⇥⇧⇪⟵⟶⟷⟸⟹⟺⤓⬆"
        XCTAssertEqual(DS1Font.arrowCharacters, CharacterSet(charactersIn: arrows))
        for arrow in arrows { XCTAssertGreaterThan(DS1Font.advance(of: arrow, in: font), 0) }
    }

    func testArrowsKeepTheTextSizeAndRunOfTheSurroundingFace() {
        let scale = DS1Scale(factor: 1.5)
        for style in [DS1TextStyle.text, .small, .heading, .display] {
            for face in [DS1Font.Face.regular, .medium, .compressed, .mono] {
                let sample = "A←↑→↓⟶⤓⬆︎B"
                let text = DS1Font.attributed(sample, style: style, scale: scale, face: face, figures: true)
                XCTAssertEqual(String(text.characters), sample)
                for index in text.characters.indices {
                    let range = index ..< text.characters.index(after: index)
                    XCTAssertEqual(text[range].font, DS1Font.font(face, size: style.size(scale)))
                }
            }
        }
    }
}

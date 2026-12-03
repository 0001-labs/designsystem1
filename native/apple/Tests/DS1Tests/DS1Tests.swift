import CoreText
import SwiftUI
import XCTest
@testable import DS1

final class DS1Tests: XCTestCase {
    func testPaletteFollowsItsSource() {
        XCTAssertEqual(DS1Color.apple.light, 0x99ff73)
        XCTAssertEqual(DS1Color.apple.dark, 0x529d36)
        XCTAssertEqual(DS1Color.sharpPastel.light, 0xccccff)
        XCTAssertEqual(DS1Color.accent, DS1Color(0x99ff73))
        XCTAssertEqual(DS1Color.palette.count, 25)
    }

    func testScaleMatchesScalingTs() {
        XCTAssertEqual(DS1Scale.device(width: 280).factor, 1)
        XCTAssertEqual(DS1Scale.device(width: 393).factor, 1.404)
        XCTAssertEqual(DS1Scale.device(width: 402).factor, 1.436)
        XCTAssertEqual(DS1Scale.device(width: 200).factor, 0.75)
        XCTAssertEqual(DS1Scale.device(width: 1024).factor, 2)
        XCTAssertEqual(DS1Scale.device(width: 393, pixels: 3).unit * 3, 84)
        XCTAssertEqual(DS1Scale.device(width: 402, pixels: 3).unit * 3, 86)
        XCTAssertEqual(DS1Scale.device(width: 440, pixels: 3).unit * 3, 94)
        XCTAssertEqual(DS1Scale.device(width: 1024, pixels: 2).factor, 2)
        let scale = DS1Scale.device(width: 393)
        XCTAssertEqual(scale.unit, 20 * 1.404, accuracy: 0.0001)
        XCTAssertEqual(scale.line, 1)
        XCTAssertEqual(scale.wholeSquares(in: 393 - 2 * scale.unit), 11 * scale.unit, accuracy: 0.0001)
    }

    func testEveryCopiedFaceLoads() throws {
        let folder = try XCTUnwrap(Bundle.module.url(forResource: "Fonts", withExtension: nil))
        let files = try FileManager.default.contentsOfDirectory(at: folder, includingPropertiesForKeys: nil).filter { $0.pathExtension == "woff2" }
        let copied = DS1Font.Face.allCases.filter(DS1Font.isAvailable)
        XCTAssertEqual(copied.count, files.count, "\(files.map(\.lastPathComponent).sorted()) registered \(copied.map(\.rawValue))")
        XCTAssertTrue(copied.contains(.mono) && copied.contains(.arrows))
        for face in copied {
            XCTAssertEqual(CTFontCopyPostScriptName(DS1Font.ctFont(face, size: 14)) as String, face.rawValue)
        }
    }

    func testFiguresAreDigitsAndTheSignsOfNumbers() {
        XCTAssertTrue(DS1Font.arrowCharacters.contains("→"))
        for character in "aZ ()".unicodeScalars { XCTAssertFalse(DS1Font.figureCharacters.contains(character), "\(character)") }
        for character in "0123456789$€¥£₩−-+.,%".unicodeScalars {
            XCTAssertEqual(DS1Font.figureCharacters.contains(character), DS1Font.isAvailable(.figures), "\(character)")
        }
    }

    func testDigitsStandInCellsOfOneWidth() throws {
        try XCTSkipUnless(DS1Font.isAvailable(.figures), "The figures face is not among the copied fonts")
        let font = DS1Font.ctFont(.figures, size: 14)
        let cell = DS1Font.advance(of: "0", in: font)
        XCTAssertEqual(cell, 14 * 0.77, accuracy: 0.01)
        let figures = DS1Font.ctFont(.figures, size: 14 * DS1Font.figureScale)
        let text = DS1Font.attributed("1", scale: .desktop, figures: true)
        let one = DS1Font.advance(of: "1", in: figures)
        XCTAssertEqual(text.runs.first?.kern ?? 0, (DS1Font.advance(of: "0", in: figures) - one) / 2, accuracy: 0.01)
    }

    func testEveryIconIsInTheCatalogue() {
        #if canImport(UIKit)
        for name in DS1IconName.allCases { XCTAssertNotNil(UIImage(named: name.rawValue, in: .module, with: nil), name.rawValue) }
        #else
        let missing = DS1IconName.allCases.filter { Bundle.module.image(forResource: $0.rawValue) == nil }
        XCTAssertEqual(missing, [])
        #endif
    }
}

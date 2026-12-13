import CoreText
import SwiftUI
import XCTest
@testable import DS1

final class Arrows: XCTestCase {
    func testBundledSubset() {
        let font = DS1Font.ctFont(.arrows, size: 14)
        XCTAssertEqual(CTFontCopyPostScriptName(font) as String, "Inter-Regular")
        let arrows = "←↑→↓↔↕↖↗↘↙↩↪↰↱↳↴↵↺↻⇐⇒⇔⇞⇟⇤⇥⇧⇪⟵⟶⟷⟸⟹⟺⤓⬆"
        XCTAssertEqual(DS1Font.arrowCharacters, CharacterSet(charactersIn: arrows))
        for arrow in arrows { XCTAssertGreaterThan(DS1Font.advance(of: arrow, in: font), 0) }
    }

    func testArrowsKeepTheTextSizeAndSurroundingFace() {
        let scale = DS1Scale(factor: 1.5)
        for style in [DS1TextStyle.text, .small, .heading, .display] {
            for face in [DS1Font.Face.regular, .medium, .compressed, .mono] {
                let sample = "A←↑→↓⟶⤓⬆︎B"
                let text = DS1Font.attributed(sample, style: style, scale: scale, face: face, figures: true)
                XCTAssertEqual(String(text.characters), sample)
                for index in text.characters.indices {
                    let expected = "AB".contains(text.characters[index]) ? face : .arrows
                    let range = index ..< text.characters.index(after: index)
                    XCTAssertEqual(text[range].font, DS1Font.font(expected, size: style.size(scale)))
                }
            }
        }
    }
}

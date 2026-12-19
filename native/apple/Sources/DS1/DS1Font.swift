import CoreText
import Foundation
import SwiftUI

public enum DS1Font {
    public enum Face: String, CaseIterable, Sendable {
        case regular = "GTAmerica-Regular"
        case medium = "GTAmerica-Medium"
        case compressed = "GTAmerica-CompressedRegular"
        case mono = "Iosevka-Extended"
        case arrows = "Inter-Regular"
        case figures = "OlivettiDot-Regular"
    }

    private static let descriptors: [String: CTFontDescriptor] = {
        guard let folder = Bundle.module.url(forResource: "Fonts", withExtension: nil),
              let files = try? FileManager.default.contentsOfDirectory(at: folder, includingPropertiesForKeys: nil)
        else { return [:] }
        var names = [String: CTFontDescriptor]()
        for file in files where file.pathExtension == "woff2" || file.pathExtension == "ttf" || file.pathExtension == "otf" {
            guard let data = try? Data(contentsOf: file) as CFData,
                  let descriptors = CTFontManagerCreateFontDescriptorsFromData(data) as? [CTFontDescriptor]
            else { continue }
            CTFontManagerRegisterFontsForURL(file as CFURL, .process, nil)
            for d in descriptors {
                if let name = CTFontDescriptorCopyAttribute(d, kCTFontNameAttribute) as? String { names[name] = d }
            }
        }
        return names
    }()

    public static let registered = Set(descriptors.keys)

    private static let faces: [Face: CTFontDescriptor] = {
        guard let inter = descriptors[Face.arrows.rawValue] else { return [:] }
        let arrows = CTFontCopyCharacterSet(CTFontCreateWithFontDescriptor(inter, 12, nil)) as CharacterSet
        var faces = [Face: CTFontDescriptor]()
        for face in [Face.regular, .medium, .compressed, .mono] where descriptors[face.rawValue] != nil {
            var attributes: [CFString: Any] = [kCTFontNameAttribute: face.rawValue]
            if face != .mono {
                attributes[kCTFontFeatureSettingsAttribute] = [[kCTFontOpenTypeFeatureTag: "ss05", kCTFontOpenTypeFeatureValue: 1]]
            }
            var own = CTFontCopyCharacterSet(CTFontCreateWithFontDescriptor(CTFontDescriptorCreateWithAttributes(attributes as CFDictionary), 12, nil)) as CharacterSet
            own.subtract(arrows)
            attributes[kCTFontCharacterSetAttribute] = own as CFCharacterSet
            attributes[kCTFontCascadeListAttribute] = [inter]
            faces[face] = CTFontDescriptorCreateWithAttributes(attributes as CFDictionary)
        }
        return faces
    }()

    public static func isAvailable(_ face: Face) -> Bool { registered.contains(face.rawValue) }

    public static func ctFont(_ face: Face, size: CGFloat) -> CTFont {
        guard let descriptor = descriptors[face.rawValue] else {
            #if canImport(UIKit)
            let system = face == .mono ? UIFont.monospacedSystemFont(ofSize: size, weight: .regular) : UIFont.systemFont(ofSize: size, weight: face == .medium ? .medium : .regular)
            #else
            let system = face == .mono ? NSFont.monospacedSystemFont(ofSize: size, weight: .regular) : NSFont.systemFont(ofSize: size, weight: face == .medium ? .medium : .regular)
            #endif
            return system as CTFont
        }
        return CTFontCreateWithFontDescriptor(faces[face] ?? descriptor, size, nil)
    }

    public static func font(_ face: Face, size: CGFloat) -> Font { Font(ctFont(face, size: size)) }

    static func characters(of face: Face) -> CharacterSet {
        guard isAvailable(face) else { return CharacterSet() }
        return CTFontCopyCharacterSet(ctFont(face, size: 12)) as CharacterSet
    }

    public static let arrowCharacters: CharacterSet = characters(of: .arrows)

    public static let figureCharacters: CharacterSet = {
        var signs = CharacterSet.decimalDigits
        signs.formUnion(CharacterSet(charactersIn: "+-\u{2212}.,%"))
        for scalar in (0x20 ... 0x20CF).compactMap(Unicode.Scalar.init) where scalar.properties.generalCategory == .currencySymbol {
            signs.insert(scalar)
        }
        return signs.intersection(characters(of: .figures))
    }()
}

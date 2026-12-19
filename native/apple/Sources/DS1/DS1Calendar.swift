import SwiftUI

public struct DS1CalendarDay: Identifiable {
    public var id: String
    public var label: String
    public var inMonth: Bool
    public var today: Bool
    public var marks: [DS1Color]
    public var description: String
    public init(_ day: String, label: String, inMonth: Bool = true, today: Bool = false, marks: [DS1Color] = [], description: String) {
        id = day; self.label = label; self.inMonth = inMonth; self.today = today; self.marks = marks; self.description = description
    }
}

public struct DS1Calendar: View {
    @Environment(\.ds1Scale) private var scale
    @Environment(\.ds1Paper) private var paper
    @Environment(\.colorScheme) private var scheme
    let weekdays: [String]
    let days: [DS1CalendarDay]
    @Binding var value: String
    public init(weekdays: [String], days: [DS1CalendarDay], value: Binding<String>) {
        self.weekdays = weekdays; self.days = days; _value = value
    }

    static let today = DS1Color.tuned600
    static let selected = DS1Color.sharp500
    static let markedInk = DS1Color(0xffffff)

    func ink(for day: DS1CalendarDay, marked: Bool, paper: DS1Color, dark: Bool) -> DS1Color {
        if value == day.id { return Self.markedInk }
        if day.today { return Self.markedInk }
        if !day.inMonth { return DS1Color.title }
        if !day.marks.isEmpty { return DS1Color.readable(DS1Color.text, on: day.marks, paper: paper, dark: dark) ?? DS1Color.text }
        return marked ? DS1Color.title : DS1Color.text
    }

    func fills(for day: DS1CalendarDay, paper: DS1Color, dark: Bool) -> [DS1Color] {
        if value == day.id { return [Self.selected] }
        if day.today { return [Self.today] }
        if day.marks.isEmpty || DS1Color.readable(DS1Color.text, on: day.marks, paper: paper, dark: dark) == nil { return [paper] }
        return day.marks
    }

    public var body: some View {
        let marked = days.contains { !$0.marks.isEmpty }
        VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 0) {
                ForEach(Array(weekdays.prefix(7).enumerated()), id: \.offset) { _, label in
                    DS1LineText(label, style: .small, tone: .title).frame(width: scale.unit)
                }
            }
            LazyVGrid(columns: Array(repeating: GridItem(.fixed(scale.unit), spacing: 0), count: 7), spacing: 0) {
                ForEach(days) { day in
                    Button { value = day.id } label: {
                        Text(DS1Font.attributed(day.label, scale: scale))
                            .foregroundStyle(ink(for: day, marked: marked, paper: paper, dark: scheme == .dark))
                            .frame(width: scale.unit * 0.9, height: scale.unit * 0.9)
                            .background {
                                if value == day.id { RoundedRectangle(cornerRadius: scale.radius).fill(Self.selected) }
                                else if day.today { Circle().fill(Self.today) }
                                else if !day.marks.isEmpty {
                                    let filled = fills(for: day, paper: paper, dark: scheme == .dark) == day.marks
                                    HStack(spacing: 0) { ForEach(Array(day.marks.enumerated()), id: \.offset) { _, colour in Rectangle().fill(colour) } }
                                        .frame(height: filled ? nil : scale.unit * 0.15)
                                        .frame(maxHeight: .infinity, alignment: .bottom)
                                        .clipShape(RoundedRectangle(cornerRadius: scale.radius))
                                }
                            }
                            .frame(width: scale.unit, height: scale.unit)
                            .contentShape(Rectangle())
                    }
                    .buttonStyle(.plain).accessibilityLabel(day.description)
                    .accessibilityIdentifier("ds1-calendar-\(day.id)")
                    .accessibilityAddTraits(value == day.id ? [.isSelected] : [])
                }
            }
        }.frame(width: scale.squares(7))
    }
}

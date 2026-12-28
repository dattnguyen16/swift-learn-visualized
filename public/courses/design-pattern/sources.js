// Nguồn của từng bước, mỗi bước ghi mã trong src. Chỉ liệt kê những nguồn đã đọc bản gốc.
const RG = 'https://refactoring.guru', MF = 'https://martinfowler.com', AP = 'https://developer.apple.com/documentation', SB = 'https://docs.swift.org/swift-book/documentation/the-swift-programming-language', EV = 'https://github.com/swiftlang/swift-evolution/blob/main/proposals', WK = 'https://en.wikipedia.org/wiki';
sources({
  // Pattern nói chung
  'rg-la-gi': [`${RG}/design-patterns/what-is-pattern`, 'Refactoring.Guru, What’s a design pattern?'],
  'rg-vi-sao': [`${RG}/design-patterns/why-learn-patterns`, 'Refactoring.Guru, Why should I learn patterns?'],
  'rg-che': [`${RG}/design-patterns/criticism`, 'Refactoring.Guru, Criticism of patterns'],
  'rg-lich-su': [`${RG}/design-patterns/history`, 'Refactoring.Guru, History of patterns'],
  'rg-nhom': [`${RG}/design-patterns/classification`, 'Refactoring.Guru, Classification of patterns'],
  gof: [`${WK}/Design_Patterns`, 'Wikipedia, Design Patterns (cuốn sách năm 1994)'],
  norvig: ['https://norvig.com/design-patterns/design-patterns.pdf', 'Peter Norvig, Design Patterns in Dynamic Programming (1996)'],
  yagni: [`${MF}/bliki/Yagni.html`, 'Martin Fowler, Yagni'],
  metz: ['https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction', 'Sandi Metz, The Wrong Abstraction'],
  // Code khó sửa
  smell: [`${MF}/bliki/CodeSmell.html`, 'Martin Fowler, Code Smell'],
  'sm-shotgun': [`${RG}/smells/shotgun-surgery`, 'Refactoring.Guru, Shotgun Surgery'],
  'sm-divergent': [`${RG}/smells/divergent-change`, 'Refactoring.Guru, Divergent Change'],
  'sm-switch': [`${RG}/smells/switch-statements`, 'Refactoring.Guru, Switch Statements'],
  'sm-large': [`${RG}/smells/large-class`, 'Refactoring.Guru, Large Class'],
  'sm-primitive': [`${RG}/smells/primitive-obsession`, 'Refactoring.Guru, Primitive Obsession'],
  'sm-params': [`${RG}/smells/long-parameter-list`, 'Refactoring.Guru, Long Parameter List'],
  'sm-spec': [`${RG}/smells/speculative-generality`, 'Refactoring.Guru, Speculative Generality'],
  'sm-middle': [`${RG}/smells/middle-man`, 'Refactoring.Guru, Middle Man'],
  'sm-dup': [`${RG}/smells/duplicate-code`, 'Refactoring.Guru, Duplicate Code'],
  // SOLID
  srp: ['https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html', 'Robert C. Martin, The Single Responsibility Principle'],
  ocp: ['https://blog.cleancoder.com/uncle-bob/2014/05/12/TheOpenClosedPrinciple.html', 'Robert C. Martin, The Open Closed Principle'],
  solid: ['https://blog.cleancoder.com/uncle-bob/2020/10/18/Solid-Relevance.html', 'Robert C. Martin, Solid Relevance'],
  'solid-wiki': [`${WK}/SOLID`, 'Wikipedia, SOLID'],
  lsp: [`${WK}/Liskov_substitution_principle`, 'Wikipedia, Liskov substitution principle'],
  isp: [`${WK}/Interface_segregation_principle`, 'Wikipedia, Interface segregation principle'],
  dip: [`${WK}/Dependency_inversion_principle`, 'Wikipedia, Dependency inversion principle'],
  oop: [`${WK}/Object-oriented_programming`, 'Wikipedia, Object-oriented programming'],
  // Swift và tài liệu của Apple
  'sb-protocol': [`${SB}/protocols`, 'The Swift Programming Language, Protocols'],
  'sb-ke-thua': [`${SB}/inheritance`, 'The Swift Programming Language, Inheritance'],
  'sb-enum': [`${SB}/enumerations`, 'The Swift Programming Language, Enumerations'],
  'ap-struct': [`${AP}/swift/choosing-between-structures-and-classes`, 'Apple, Choosing Between Structures and Classes'],
  'ap-testing': [`${AP}/testing/parameterizedtesting`, 'Apple, Implementing parameterized tests'],
  'ap-pop': ['https://developer.apple.com/videos/play/wwdc2015/408/', 'Apple, WWDC15 Protocol-Oriented Programming in Swift']
});

import Foundation
import ImageIO
import UniformTypeIdentifiers

// CGImage cropping uses explicit pixel coordinates, including zero offsets.
let sourceURL = URL(fileURLWithPath: CommandLine.arguments[1])
let outputURL = URL(fileURLWithPath: CommandLine.arguments[2], isDirectory: true)
guard let source = CGImageSourceCreateWithURL(sourceURL as CFURL, nil),
      let image = CGImageSourceCreateImageAtIndex(source, 0, nil),
      image.width == 1024, image.height == 1536 else { fatalError("Unexpected atlas dimensions") }
let suits = ["espadas", "oros", "copas", "bastos"]
let parts = ["symbol", "sota", "caballo", "rey"]
for (row, suit) in suits.enumerated() {
    for (column, part) in parts.enumerated() {
        let rect = CGRect(x: column * 256, y: row * 384, width: 256, height: 384)
        guard let crop = image.cropping(to: rect), crop.width == 256, crop.height == 384 else { fatalError("Invalid crop") }
        let file = outputURL.appendingPathComponent("\(suit)-\(part).png")
        guard let destination = CGImageDestinationCreateWithURL(file as CFURL, UTType.png.identifier as CFString, 1, nil) else { fatalError("Cannot write crop") }
        CGImageDestinationAddImage(destination, crop, nil)
        guard CGImageDestinationFinalize(destination) else { fatalError("Cannot save crop") }
    }
}

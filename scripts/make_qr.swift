import AppKit
import CoreImage
import Foundation

let args = CommandLine.arguments
guard args.count >= 3 else {
    fputs("usage: swift make_qr.swift <url> <output.png>\n", stderr)
    exit(1)
}

let url = args[1]
let outputPath = args[2]

guard let filter = CIFilter(name: "CIQRCodeGenerator") else {
    fputs("QR filter unavailable\n", stderr)
    exit(1)
}
filter.setValue(url.data(using: .utf8), forKey: "inputMessage")
filter.setValue("M", forKey: "inputCorrectionLevel")

guard let output = filter.outputImage else {
    fputs("Could not make QR code\n", stderr)
    exit(1)
}
let scaled = output.transformed(by: CGAffineTransform(scaleX: 14, y: 14))
let rep = NSCIImageRep(ciImage: scaled)
let image = NSImage(size: rep.size)
image.addRepresentation(rep)
guard let tiff = image.tiffRepresentation,
      let bitmap = NSBitmapImageRep(data: tiff),
      let png = bitmap.representation(using: .png, properties: [:]) else {
    fputs("Could not encode PNG\n", stderr)
    exit(1)
}

// Add a warm paper margin so it sits nicely on a cream background.
let margin: CGFloat = 42
let canvasSize = NSSize(width: image.size.width + margin * 2, height: image.size.height + margin * 2)
let canvas = NSImage(size: canvasSize)
canvas.lockFocus()
NSColor(calibratedRed: 0.957, green: 0.937, blue: 0.898, alpha: 1).setFill()
NSBezierPath(rect: NSRect(origin: .zero, size: canvasSize)).fill()
image.draw(in: NSRect(x: margin, y: margin, width: image.size.width, height: image.size.height))
canvas.unlockFocus()

guard let finalTiff = canvas.tiffRepresentation,
      let finalBitmap = NSBitmapImageRep(data: finalTiff),
      let finalPng = finalBitmap.representation(using: .png, properties: [:]) else {
    fputs("Could not encode final PNG\n", stderr)
    exit(1)
}
try finalPng.write(to: URL(fileURLWithPath: outputPath))
print("wrote \(outputPath) for \(url)")

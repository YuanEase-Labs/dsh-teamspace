import { crc32 } from 'node:zlib'

// Small uncompressed Office parts for CI, including Windows without zip(1).
export function office(parts) {
  const blocks = [],
    records = []
  let pos = 0
  for (const [path, text] of Object.entries(parts)) {
    const file = Buffer.from(path),
      data = Buffer.from(text)
    const head = Buffer.alloc(30)
    head.writeUInt32LE(0x04034b50)
    head.writeUInt16LE(20, 4)
    head.writeUInt32LE(crc32(data), 14)
    head.writeUInt32LE(data.length, 18)
    head.writeUInt32LE(data.length, 22)
    head.writeUInt16LE(file.length, 26)
    const entry = Buffer.alloc(46)
    entry.writeUInt32LE(0x02014b50)
    entry.writeUInt16LE(20, 4)
    head.copy(entry, 6, 4, 30)
    entry.writeUInt32LE(pos, 42)
    blocks.push(head, file, data)
    records.push(entry, file)
    pos += 30 + file.length + data.length
  }
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50)
  end.writeUInt16LE(records.length / 2, 8)
  end.writeUInt16LE(records.length / 2, 10)
  end.writeUInt32LE(Buffer.concat(records).length, 12)
  end.writeUInt32LE(pos, 16)
  return Buffer.concat([...blocks, ...records, end]).toString('base64')
}

export function pdf() {
  const text = 'BT /F1 14 Tf 30 100 Td (Pressure 725 kPa) Tj ET'
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 200] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Length ' + text.length + ' >>\nstream\n' + text + '\nendstream',
  ]
  let result = '%PDF-1.4\n',
    xref = 'xref\n0 6\n0000000000 65535 f \n'
  objects.forEach((v, i) => {
    xref += String(result.length).padStart(10, '0') + ' 00000 n \n'
    result += i + 1 + ' 0 obj\n' + v + '\nendobj\n'
  })
  return Buffer.from(
    result + xref + 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + result.length + '\n%%EOF\n',
  ).toString('base64')
}

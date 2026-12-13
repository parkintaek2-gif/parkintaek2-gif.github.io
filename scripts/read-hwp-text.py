# read-hwp-text.py — HWP(5.x) 본문 글을 뽑아 텍스트 파일로 남긴다. python scripts/read-hwp-text.py <hwp> <out.txt>
import sys, zlib, struct, olefile

src, out = sys.argv[1], sys.argv[2]
ole = olefile.OleFileIO(src)
header = ole.openstream('FileHeader').read()
compressed = bool(header[36] & 1)
lines = []
for entry in sorted(e for e in ole.listdir() if e[0] == 'BodyText'):
    data = ole.openstream(entry).read()
    if compressed:
        data = zlib.decompress(data, -15)
    i = 0
    while i < len(data):
        h = struct.unpack_from('<I', data, i)[0]
        tag, level, size = h & 0x3FF, (h >> 10) & 0x3FF, (h >> 20) & 0xFFF
        i += 4
        if size == 0xFFF:
            size = struct.unpack_from('<I', data, i)[0]
            i += 4
        if tag == 67:  # HWPTAG_PARA_TEXT
            rec = data[i:i + size]
            chars = []
            j = 0
            while j + 1 < len(rec):
                c = struct.unpack_from('<H', rec, j)[0]
                if c in (1, 2, 3, 11, 12, 14, 15, 16, 17, 18, 21, 22, 23):
                    j += 16  # 확장 제어 문자(8글자 폭)
                    continue
                if c in (4, 5, 6, 7, 8, 9, 19, 20):
                    j += 16
                    if c == 9:
                        chars.append('\t')
                    continue
                if c in (10, 13):
                    chars.append('\n')
                elif c >= 32:
                    chars.append(chr(c))
                j += 2
            lines.append(''.join(chars).strip())
        i += size
open(out, 'w', encoding='utf8').write('\n'.join(lines))
print(len(lines), 'paragraphs')

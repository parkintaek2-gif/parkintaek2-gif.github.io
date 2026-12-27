// git hook 용 ASCII 이름의 진입점. hook 파일에는 한글 경로를 쓰지 않는다.
import { spawnSync } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const 곳 = path.dirname(fileURLToPath(import.meta.url)); const [폴더, 이름] = process.argv[2] === 'klifemap' ? [path.join(곳, '../../klifemap/public'), '케이라이프맵'] : [path.join(곳, '../dist/100y'), '백년지도'];
process.exit(spawnSync(process.execPath, [path.join(곳, 'check-화면-순한글.mjs'), 폴더, 이름], { stdio: 'inherit' }).status ?? 1);

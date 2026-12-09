import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const BUILDS_DIR = path.join(ROOT_DIR, 'builds');

const INCLUDE_FILES = [
    'background.js',
    'content.js',
    'i18n.js',
    'popup.css',
    'popup.html',
    'popup.js'
];

const INCLUDE_DIRS = [
    '_locales',
    'assets'
];

const EXCLUDED_ASSET_FILES = new Set([
    'assets/banner.png',
    'assets/promotional-block.png',
    'assets/screenshot-1.png',
    'assets/screenshot-2.png',
    'assets/screenshot-3.png',
    'assets/screenshot-4.png',
    'assets/logo-512.png',
    'assets/logo-1024.png',
    'assets/logo-alt-128.png',
    'assets/logo-alt-512.png',
    'assets/logo-alt-1024.png'
]);

const CRC32_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
        let c = i;
        for (let k = 0; k < 8; k++) {
            c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
        }
        table[i] = c >>> 0;
    }
    return table;
})();

function crc32(buf) {
    let crc = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
        crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
}

function toDosTimeDate(date) {
    const d = date instanceof Date ? date : new Date();
    const dosTime = ((d.getHours() & 0x1f) << 11) | ((d.getMinutes() & 0x3f) << 5) | ((d.getSeconds() >> 1) & 0x1f);
    const dosDate = (((Math.max(1980, d.getFullYear()) - 1980) & 0x7f) << 9) | (((d.getMonth() + 1) & 0x0f) << 5) | (d.getDate() & 0x1f);
    return { dosTime, dosDate };
}

function createZipBuffer(entries) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const entry of entries) {
        const nameBuf = Buffer.from(entry.name, 'utf8');
        const dataBuf = entry.data;
        const crc = crc32(dataBuf);
        const compressed = zlib.deflateRawSync(dataBuf, { level: 9 });
        const useStore = compressed.length >= dataBuf.length;
        const method = useStore ? 0 : 8;
        const payload = useStore ? dataBuf : compressed;
        const { dosTime, dosDate } = toDosTimeDate(entry.mtime);

        const localHeader = Buffer.alloc(30);
        localHeader.writeUInt32LE(0x04034b50, 0);
        localHeader.writeUInt16LE(20, 4);
        localHeader.writeUInt16LE(0x0800, 6);
        localHeader.writeUInt16LE(method, 8);
        localHeader.writeUInt16LE(dosTime, 10);
        localHeader.writeUInt16LE(dosDate, 12);
        localHeader.writeUInt32LE(crc, 14);
        localHeader.writeUInt32LE(payload.length, 18);
        localHeader.writeUInt32LE(dataBuf.length, 22);
        localHeader.writeUInt16LE(nameBuf.length, 26);
        localHeader.writeUInt16LE(0, 28);

        localParts.push(localHeader, nameBuf, payload);

        const centralHeader = Buffer.alloc(46);
        centralHeader.writeUInt32LE(0x02014b50, 0);
        centralHeader.writeUInt16LE(20, 4);
        centralHeader.writeUInt16LE(20, 6);
        centralHeader.writeUInt16LE(0x0800, 8);
        centralHeader.writeUInt16LE(method, 10);
        centralHeader.writeUInt16LE(dosTime, 12);
        centralHeader.writeUInt16LE(dosDate, 14);
        centralHeader.writeUInt32LE(crc, 16);
        centralHeader.writeUInt32LE(payload.length, 20);
        centralHeader.writeUInt32LE(dataBuf.length, 24);
        centralHeader.writeUInt16LE(nameBuf.length, 28);
        centralHeader.writeUInt16LE(0, 30);
        centralHeader.writeUInt16LE(0, 32);
        centralHeader.writeUInt16LE(0, 34);
        centralHeader.writeUInt16LE(0, 36);
        centralHeader.writeUInt32LE(0, 38);
        centralHeader.writeUInt32LE(offset, 42);

        centralParts.push(centralHeader, nameBuf);
        offset += localHeader.length + nameBuf.length + payload.length;
    }

    const centralDir = Buffer.concat(centralParts);
    const eocd = Buffer.alloc(22);
    eocd.writeUInt32LE(0x06054b50, 0);
    eocd.writeUInt16LE(0, 4);
    eocd.writeUInt16LE(0, 6);
    eocd.writeUInt16LE(entries.length, 8);
    eocd.writeUInt16LE(entries.length, 10);
    eocd.writeUInt32LE(centralDir.length, 12);
    eocd.writeUInt32LE(offset, 16);
    eocd.writeUInt16LE(0, 20);

    return Buffer.concat([...localParts, centralDir, eocd]);
}

function collectDirFiles(dirRel, out) {
    const dirAbs = path.join(ROOT_DIR, dirRel);
    const items = fs.readdirSync(dirAbs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const item of items) {
        if (item.name === '.DS_Store' || item.name === 'Thumbs.db' || item.name === 'desktop.ini') continue;
        const rel = `${dirRel}/${item.name}`.replace(/\\/g, '/');
        if (item.isDirectory()) {
            collectDirFiles(rel, out);
        } else if (item.isFile() && !EXCLUDED_ASSET_FILES.has(rel)) {
            out.push(rel);
        }
    }
}

function buildTarget(targetName, manifestFile, outputZipName) {
    const manifestPath = path.join(ROOT_DIR, manifestFile);
    const manifestRaw = fs.readFileSync(manifestPath, 'utf8');
    const manifestJson = JSON.parse(manifestRaw);

    const fileList = [...INCLUDE_FILES];
    for (const dir of INCLUDE_DIRS) {
        collectDirFiles(dir, fileList);
    }

    const entries = [
        {
            name: 'manifest.json',
            data: Buffer.from(JSON.stringify(manifestJson, null, 4) + '\n', 'utf8'),
            mtime: fs.statSync(manifestPath).mtime
        }
    ];

    for (const rel of fileList.sort()) {
        const abs = path.join(ROOT_DIR, rel);
        entries.push({
            name: rel,
            data: fs.readFileSync(abs),
            mtime: fs.statSync(abs).mtime
        });
    }

    fs.mkdirSync(BUILDS_DIR, { recursive: true });
    const outPath = path.join(BUILDS_DIR, outputZipName);
    fs.writeFileSync(outPath, createZipBuffer(entries));
    const sizeKb = (fs.statSync(outPath).size / 1024).toFixed(1);
    console.log(`[${targetName}] Built ${path.relative(ROOT_DIR, outPath)} (${entries.length} files, ${sizeKb} KB)`);
}

function main() {
    const chromeManifest = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'manifest.json'), 'utf8'));
    const firefoxManifest = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'manifest.firefox.json'), 'utf8'));

    if (chromeManifest.version !== firefoxManifest.version) {
        throw new Error(`Version mismatch: manifest.json (${chromeManifest.version}) !== manifest.firefox.json (${firefoxManifest.version})`);
    }

    const version = chromeManifest.version;
    const arg = process.argv[2] || 'all';

    if (arg === 'chrome' || arg === 'all') {
        buildTarget('chrome', 'manifest.json', `${version}-chrome.zip`);
    }
    if (arg === 'firefox' || arg === 'all') {
        buildTarget('firefox', 'manifest.firefox.json', `${version}-firefox.zip`);
    }
    if (arg !== 'all' && arg !== 'chrome' && arg !== 'firefox') {
        throw new Error(`Unknown target "${arg}". Use "all", "chrome", or "firefox".`);
    }
}

main();

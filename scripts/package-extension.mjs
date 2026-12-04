// Builds the zip file to upload to the Chrome Web Store:
// apps/research-desk-extension/research-desk-extension.zip (manifest.json at the top level).
// Run: npm run package:extension
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('../apps/research-desk-extension/dist', import.meta.url))
const zip = fileURLToPath(new URL('../apps/research-desk-extension/research-desk-extension.zip', import.meta.url))
if (!existsSync(`${dist}/manifest.json`)) throw new Error('Build the extension first (npm run build:extension).')
rmSync(zip, { force: true })
// "tar -a" writes a .zip with Windows 10+ and macOS tar. On Windows use the system tar
// (Git's tar, often first in PATH, cannot write zip files).
const tar = process.platform === 'win32' ? join(process.env.SystemRoot ?? 'C:/Windows', 'System32', 'tar.exe') : 'tar'
execFileSync(tar, ['-a', '-c', '-f', '../research-desk-extension.zip', ...readdirSync(dist)], { cwd: dist, stdio: 'inherit' })
console.log(`Created ${zip}`)

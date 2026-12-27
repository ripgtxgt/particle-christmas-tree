import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const srcWasmDir = path.join(rootDir, 'node_modules', '@mediapipe', 'tasks-vision', 'wasm');
const destWasmDir = path.join(rootDir, 'public', 'wasm');

if (fs.existsSync(srcWasmDir)) {
  fs.mkdirSync(destWasmDir, { recursive: true });
  // Remove unused mask_tracker_* files if left over so dist/ stays lean (~40MB instead of ~71MB)
  for (const existing of fs.readdirSync(destWasmDir)) {
    if (existing.startsWith('mask_tracker_')) {
      fs.rmSync(path.join(destWasmDir, existing), { force: true });
    }
  }
  for (const file of fs.readdirSync(srcWasmDir)) {
    if (file.startsWith('vision_wasm_')) {
      fs.copyFileSync(path.join(srcWasmDir, file), path.join(destWasmDir, file));
    }
  }
  console.log('[sync-wasm] Synced MediaPipe vision WASM files to public/wasm');
}

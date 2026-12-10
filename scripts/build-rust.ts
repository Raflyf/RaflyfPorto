/**
 * Build the verified Rust ports in rust/ports (napi-rs) and copy each
 * cdylib artifact to native/lib/<crate>.node so the TypeScript loaders in
 * api/_rag-engine.ts and scripts/ferric-lens-kernel.ts can load them.
 * Without native/lib/*.node the pure TS fallbacks are used automatically.
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const portsDir = path.join(rootDir, 'rust', 'ports');
const outDir = path.join(rootDir, 'native', 'lib');
const artifactExt = process.platform === 'win32' ? '.dll' : process.platform === 'darwin' ? '.dylib' : '.so';

mkdirSync(outDir, { recursive: true });

for (const portName of readdirSync(portsDir).sort()) {
  const portDir = path.join(portsDir, portName);
  const manifest = readFileSync(path.join(portDir, 'Cargo.toml'), 'utf8');
  const libName =
    /\[lib\][\s\S]*?name\s*=\s*"([^"]+)"/.exec(manifest)?.[1] ??
    /^\s*name\s*=\s*"([^"]+)"/m.exec(manifest)?.[1];
  if (!libName) throw new Error(`Cannot determine lib name for ${portName}`);

  // Explicit shared short target dir: a global ~/.cargo/config.toml may redirect
  // it elsewhere, and a per-port target under the long ferric port name pushes
  // the link.exe output path to the 260-char MAX_PATH limit (LNK1104).
  const targetDir = path.join(rootDir, 'rust', 'target');
  const build = spawnSync('cargo', ['build', '--release', '--target-dir', targetDir], { cwd: portDir, stdio: 'inherit' });
  if (build.status !== 0) process.exit(build.status ?? 1);

  const artifact = path.join(targetDir, 'release', `${libName}${artifactExt}`);
  const dest = path.join(outDir, `${libName}.node`);
  copyFileSync(artifact, dest);
  console.log(`Built ${libName} -> native/lib/${libName}.node`);
}

import { transformSync } from 'rolldown/utils';

// Test vm loaders execute production source text directly. After the
// TypeScript migration that source carries annotations, so strip the types
// (erasable syntax only in production code) before handing it to node:vm.
// TypeScript 7 ships no JS transpile API, so use rolldown like
// terminal-performance.test.ts already does for TerminalAI.tsx.
export function stripTypes(code: string, fileName = 'module.tsx'): string {
  const { code: output, errors } = transformSync(fileName, String(code));
  if (errors.length > 0) {
    throw new Error(`stripTypes: transform failed: ${errors[0]?.message ?? 'unknown error'}`);
  }
  return output;
}

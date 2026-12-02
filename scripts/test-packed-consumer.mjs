import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

// Uses pinned pnpm via npx. Keep consumers outside the repository to prevent ancestor resolution.
const temp = mkdtempSync(join(tmpdir(), 'canvas-consumer-'));
const run = (cmd, args, cwd) =>
  execFileSync(cmd, args, { cwd, encoding: 'utf8', env: { ...process.env, NODE_PATH: '' } });
try {
  const source = resolve('packages/jest-canvas-mock-compare');
  run('yarn', ['workspace', 'jest-canvas-mock-compare', 'build'], process.cwd());
  for (const version of ['29.7.0', '30.3.0']) {
    for (const fixed of [false, true]) {
      const dir = join(temp, `${version}-${fixed}`);
      mkdirSync(dir);
      const staging = join(dir, 'package');
      mkdirSync(staging);
      run('cp', ['-R', join(source, 'dist'), staging], dir);
      const manifest = JSON.parse(readFileSync(join(source, 'package.json'), 'utf8'));
      delete manifest.devDependencies;
      delete manifest.scripts;
      if (!fixed) delete manifest.peerDependencies.expect;
      writeFileSync(join(staging, 'package.json'), JSON.stringify(manifest));
      run('npm', ['pack', '--ignore-scripts', '--pack-destination', dir], staging);
      writeFileSync(
        join(dir, 'package.json'),
        JSON.stringify({
          private: true,
          dependencies: {
            'jest-canvas-mock-compare': `file:./jest-canvas-mock-compare-${manifest.version}.tgz`,
            jest: version,

            'jest-snapshot': version,
            'jest-canvas-mock': '2.5.2',
          },
        })
      );
      writeFileSync(
        join(dir, '.npmrc'),
        'node-linker=isolated\nhoist=false\nshamefully-hoist=false\nauto-install-peers=true\n'
      );
      run('npx', ['--yes', 'pnpm@10.11.0', 'install', '--ignore-scripts'], dir);
      // Root auto-installed peers must not mask undeclared package dependencies.
      rmSync(join(dir, 'node_modules', 'expect'), { force: true });
      const probe = `const {createRequire}=require('node:module');const r=createRequire(require.resolve('jest-canvas-mock-compare'));r('expect');`;
      if (fixed) {
        run('node', ['-e', probe], dir);
        writeFileSync(
          join(dir, 'consumer.test.cjs'),
          "test('registers packed matchers', () => { const {matchers}=require('jest-canvas-mock-compare'); expect.extend(matchers); expect(typeof expect([]).toMatchCanvasSnapshot).toBe('function'); });"
        );
        run('npx', ['--yes', 'pnpm@10.11.0', 'exec', 'jest', '--runInBand', '--testRegex', 'consumer.test.cjs'], dir);
      } else {
        assert.throws(() => run('node', ['-e', probe], dir), /Cannot find module 'expect'/);
      }
      console.log(
        `Jest ${version}: ${fixed ? 'fixed package resolves expect and registers matchers' : 'missing peer fails resolution as expected'}`
      );
    }
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}

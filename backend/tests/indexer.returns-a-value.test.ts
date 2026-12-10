import { describe, it, expect } from 'vitest';
import { Project, SyntaxKind, type Node } from 'ts-morph';

import { returnsAValue } from '../src/Services/indexer/purity.js';

const parseFirstFunction = (code: string): Node => {
  const project = new Project({ useInMemoryFileSystem: true });
  const sourceFile = project.createSourceFile('sample.ts', code);
  const fn =
    sourceFile.getFirstDescendantByKind(SyntaxKind.FunctionDeclaration) ??
    sourceFile.getFirstDescendantByKind(SyntaxKind.ArrowFunction);
  if (!fn) {
    throw new Error('Expected a function or arrow function in test fixture');
  }
  return fn;
};

describe('returnsAValue', () => {
  it('returns true for a function with return <expr>', () => {
    const fn = parseFirstFunction(`
      function add(a: number, b: number) {
        return a + b;
      }
    `);
    expect(returnsAValue(fn)).toBe(true);
  });

  it('returns false for a bare return;', () => {
    const fn = parseFirstFunction(`
      function earlyExit(flag: boolean) {
        if (flag) return;
      }
    `);
    expect(returnsAValue(fn)).toBe(false);
  });

  it('returns false when there is no return at all', () => {
    const fn = parseFirstFunction(`
      function noop(x: number) {
        const y = x + 1;
      }
    `);
    expect(returnsAValue(fn)).toBe(false);
  });

  it('returns false when the only return belongs to a nested function', () => {
    const fn = parseFirstFunction(`
      function outer(items: number[]) {
        items.map((item) => {
          return item * 2;
        });
      }
    `);
    expect(returnsAValue(fn)).toBe(false);
  });

  it('returns true for an arrow function with an implicit return', () => {
    const fn = parseFirstFunction(`
      const double = (x: number) => x * 2;
    `);
    expect(returnsAValue(fn)).toBe(true);
  });
});

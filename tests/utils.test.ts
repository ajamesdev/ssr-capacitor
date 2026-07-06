import { describe, expect, it } from 'vitest';
import {
  isValidPackageName,
  replaceTokens,
  sortKeys,
  toAppId,
  toValidPackageName
} from '../src/utils.js';

describe('toValidPackageName', () => {
  it('lowercases and replaces spaces', () => {
    expect(toValidPackageName('My Cool App')).toBe('my-cool-app');
  });

  it('strips leading dots/underscores and squashes dashes', () => {
    expect(toValidPackageName('._weird---name!')).toBe('weird-name');
  });

  it('leaves valid names alone', () => {
    expect(toValidPackageName('already-valid')).toBe('already-valid');
  });
});

describe('isValidPackageName', () => {
  it('accepts plain and scoped names', () => {
    expect(isValidPackageName('my-app')).toBe(true);
    expect(isValidPackageName('@scope/my-app')).toBe(true);
  });

  it('rejects uppercase and spaces', () => {
    expect(isValidPackageName('My App')).toBe(false);
  });
});

describe('toAppId', () => {
  it('builds a reverse-DNS id', () => {
    expect(toAppId('my-app')).toBe('com.myapp.app');
  });

  it('prefixes segments that start with a digit', () => {
    expect(toAppId('7wonders')).toBe('com.x7wonders.app');
  });

  it('falls back when nothing usable remains', () => {
    expect(toAppId('---')).toBe('com.app.app');
  });
});

describe('replaceTokens', () => {
  it('replaces known tokens', () => {
    expect(replaceTokens('hello {{name}}', { name: 'world' })).toBe('hello world');
  });

  it('leaves unknown tokens untouched', () => {
    expect(replaceTokens('{{nope}}', {})).toBe('{{nope}}');
  });

  it('does not touch single braces (svelte/jsx syntax)', () => {
    expect(replaceTokens('{#if x}{value}{/if}', { value: 'y' })).toBe(
      '{#if x}{value}{/if}'
    );
  });
});

describe('sortKeys', () => {
  it('sorts object keys alphabetically', () => {
    expect(Object.keys(sortKeys({ b: 1, a: 2, c: 3 }))).toEqual(['a', 'b', 'c']);
  });
});

import { describe, expect, it } from 'vitest';
import { DEFAULT_AUTHORABLE_KINDS } from '../../src/domain/kinds';
import { DEFAULT_SETTINGS, readSettings, settingsAsText } from '../../src/domain/settings';

describe('readSettings', () => {
  it('is the defaults for a vault that has stored nothing', () => {
    expect(readSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(readSettings(undefined)).toEqual(DEFAULT_SETTINGS);
    expect(DEFAULT_SETTINGS).toEqual({
      authorablesFolder: 'authorables',
      authorsFolder: 'people',
      coversFolder: 'attachments',
      authorNotes: 'person',
      authorableKinds: DEFAULT_AUTHORABLE_KINDS,
    });
  });

  it('takes what the vault stored', () => {
    const stored = {
      authorablesFolder: 'books',
      authorsFolder: 'authors',
      coversFolder: 'covers',
      authorNotes: 'author',
      authorableKinds: ['novel', 'memoir'],
    };

    expect(readSettings(stored)).toEqual(stored);
  });

  it('fills in what is missing with the default', () => {
    expect(readSettings({ authorsFolder: 'authors' })).toEqual({
      ...DEFAULT_SETTINGS,
      authorsFolder: 'authors',
    });
  });

  it('trims a folder and drops the slashes around it', () => {
    expect(readSettings({ coversFolder: '  /library/covers/ ' }).coversFolder).toBe('library/covers');
  });

  it('takes the default for a folder that is blank or not text', () => {
    expect(readSettings({ authorablesFolder: '  ', authorsFolder: '/', coversFolder: 7 })).toEqual(
      DEFAULT_SETTINGS,
    );
  });

  it('takes the default for an author note style it does not know', () => {
    expect(readSettings({ authorNotes: 'editor' }).authorNotes).toBe('person');
    expect(readSettings({ authorNotes: null }).authorNotes).toBe('person');
  });

  it('reads the kinds as stored, or as typed one per line', () => {
    expect(readSettings({ authorableKinds: ['novel', 'memoir'] }).authorableKinds).toEqual([
      'novel',
      'memoir',
    ]);
    expect(readSettings({ authorableKinds: 'novel\n memoir \n' }).authorableKinds).toEqual([
      'novel',
      'memoir',
    ]);
  });

  it('takes the default kinds when the list is cleared', () => {
    expect(readSettings({ authorableKinds: '' }).authorableKinds).toEqual(DEFAULT_AUTHORABLE_KINDS);
  });

  it('ignores what it has no use for', () => {
    expect(readSettings({ theme: 'dark' })).toEqual(DEFAULT_SETTINGS);
    expect(readSettings('not an object')).toEqual(DEFAULT_SETTINGS);
  });
});

describe('settingsAsText', () => {
  const settings = readSettings({ authorsFolder: 'authors', authorableKinds: ['novel', 'memoir'] });

  it('shows each setting as the text someone edits, a list one entry per line', () => {
    expect(settingsAsText(settings)).toEqual({
      authorablesFolder: 'authorables',
      authorsFolder: 'authors',
      coversFolder: 'attachments',
      authorNotes: 'person',
      authorableKinds: 'novel\nmemoir',
    });
  });

  it('reads back as the same settings', () => {
    expect(readSettings(settingsAsText(settings))).toEqual(settings);
  });
});

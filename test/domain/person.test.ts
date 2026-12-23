import { describe, expect, it } from 'vitest';
import { personNote } from '../../src/domain/person';

describe('personNote', () => {
  it('gives an author the heading and the table of their works', () => {
    expect(personNote({ name: 'Brian Dillon', kind: 'author' }, 'people')).toEqual({
      path: 'people/Brian Dillon.md',
      properties: {
        kind: 'person',
        person_kind: 'author',
        first_name: 'Brian',
        last_name: 'Dillon',
      },
      body: '\n# Brian Dillon\n\n![[Authorables.base#this_author]]\n',
    });
  });

  it('gives a person without a kind only the heading', () => {
    const note = personNote({ name: 'John Doe', kind: null }, 'people');

    expect(note.properties.person_kind).toBeNull();
    expect(note.body).toBe('\n# John Doe\n');
  });

  it('gives an unknown kind no sections', () => {
    expect(personNote({ name: 'John Doe', kind: 'editor' }, 'people').body).toBe('\n# John Doe\n');
  });

  it('leaves a missing last name blank', () => {
    expect(personNote({ name: 'Plato', kind: null }, 'people').properties).toMatchObject({
      first_name: 'Plato',
      last_name: null,
    });
  });

  it('puts the note in the folder it is given', () => {
    expect(personNote({ name: 'John Doe', kind: null }, 'team/people').path).toBe(
      'team/people/John Doe.md',
    );
  });
});

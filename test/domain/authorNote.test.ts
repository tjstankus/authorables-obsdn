import { describe, expect, it } from 'vitest';
import { AUTHOR_NOTES } from '../../src/domain/authorNote';

describe('an author note in the person style', () => {
  it('is a person whose kind is author, with the table of their works', () => {
    expect(AUTHOR_NOTES.person('Brian Dillon', 'people')).toEqual({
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
});

describe('an author note in the author style', () => {
  it('is an author and nothing else, with the table of their works', () => {
    expect(AUTHOR_NOTES.author('Brian Dillon', 'authors')).toEqual({
      path: 'authors/Brian Dillon.md',
      properties: {
        kind: 'author',
        first_name: 'Brian',
        last_name: 'Dillon',
      },
      body: '\n# Brian Dillon\n\n![[Authorables.base#this_author]]\n',
    });
  });

  it('has the properties in the order they should read', () => {
    const { properties } = AUTHOR_NOTES.author('Ursula K. Guin', 'authors');

    expect(Object.entries(properties)).toEqual([
      ['kind', 'author'],
      ['first_name', 'Ursula K.'],
      ['last_name', 'Guin'],
    ]);
  });

  it('leaves a missing last name blank', () => {
    expect(AUTHOR_NOTES.author('Plato', 'authors').properties).toMatchObject({
      first_name: 'Plato',
      last_name: null,
    });
  });

  it('puts the note in the folder it is given', () => {
    expect(AUTHOR_NOTES.author('Jane Doe', 'library/authors').path).toBe(
      'library/authors/Jane Doe.md',
    );
  });
});

import { Notice, Plugin } from 'obsidian';
import { bookLookup, coverFinder } from './catalogues/catalogue';
import type { Log } from './catalogues/http';
import { EMPTY_FORM, type AuthorableForm } from './domain/authorable';
import { localDay } from './domain/readings';
import { AuthorableModal, type Submit } from './obsidian/authorableModal';
import { requestUrlHttp } from './obsidian/requestUrlHttp';
import { VaultNotes } from './obsidian/vaultNotes';
import { CreateAuthorable } from './workflows/createAuthorable';
import { FetchCover } from './workflows/fetchCover';
import { MarkReading } from './workflows/markReading';
import type { Action, NoteAtHand, Notify } from './workflows/notes';
import { PrefillForm } from './workflows/prefillForm';

/** Where each kind of file goes in the vault. */
const FOLDERS = { authorables: 'authorables', people: 'people', attachments: 'attachments' };

const notify: Notify = (message) => {
  new Notice(message);
};

const log: Log = (line) => {
  console.debug(`authorables: ${line}`);
};

/**
 * The composition root: builds the workflows from the catalogues and the
 * vault, and hands them to Obsidian. Which catalogues are asked, and in what
 * order, is decided in catalogues/catalogue.ts.
 */
export default class AuthorablesPlugin extends Plugin {
  override onload(): void {
    const http = requestUrlHttp;
    const notes = new VaultNotes(this.app);
    const covers = coverFinder(http, log);
    const prefill = new PrefillForm(bookLookup(http, log));
    const createAuthorable = new CreateAuthorable(notes, FOLDERS);
    const fetchCover = new FetchCover(covers, notes, FOLDERS.attachments, notify);
    const markReading = new MarkReading(notes, () => localDay(new Date()), notify);

    const submit: Submit = async (authorable) => {
      const created = await createAuthorable.call(authorable);
      if (!created.ok) return created.error;

      void fetchCover.for(created.value)?.();
      return null;
    };
    const openForm = (form: AuthorableForm): void => {
      new AuthorableModal(this.app, form, submit).open();
    };

    this.addCommand({
      id: 'new',
      name: 'New authorable',
      callback: () => {
        openForm(EMPTY_FORM);
      },
    });
    this.addNoteCommand('fetch-cover', 'Fetch cover', (note) => fetchCover.for(note));
    this.addNoteCommand('start-reading', 'Start reading', (note) =>
      markReading.for(note, 'started_on'),
    );
    this.addNoteCommand('finish-reading', 'Finish reading', (note) =>
      markReading.for(note, 'finished_on'),
    );

    // obsidian://authorable?isbn=<digits>, as the "Scan book" Shortcut opens.
    this.registerObsidianProtocolHandler('authorable', (parameters) => {
      const isbn = parameters.isbn ?? '';
      notify(`Looking up ISBN ${isbn}`);
      prefill
        .fromIsbn(isbn)
        .then(({ form, notice }) => {
          if (notice !== null) notify(notice);
          openForm(form);
        })
        .catch(report);
    });
  }

  /**
   * A command for the note that is showing, offered only when `actionFor`
   * has something to do to that note.
   */
  private addNoteCommand(
    id: string,
    name: string,
    actionFor: (note: NoteAtHand) => Action | null,
  ): void {
    this.addCommand({
      id,
      name,
      checkCallback: (checking) => {
        const note = this.activeNote();
        const action = note && actionFor(note);
        if (!action) return false;

        if (!checking) action().catch(report);
        return true;
      },
    });
  }

  private activeNote(): NoteAtHand | null {
    const file = this.app.workspace.getActiveFile();
    return (
      file && {
        path: file.path,
        properties: this.app.metadataCache.getFileCache(file)?.frontmatter ?? {},
      }
    );
  }
}

function report(error: unknown): void {
  notify(`Authorables: ${String(error)}`);
}

import { Notice, Plugin } from 'obsidian';
import { bookLookup, coverFinder } from './catalogues/catalogue';
import type { Log } from './catalogues/http';
import { EMPTY_FORM, type AuthorableForm } from './domain/authorable';
import { localDay } from './domain/readings';
import { DEFAULT_SETTINGS, readSettings, type Settings } from './domain/settings';
import { AuthorableModal, type Submit } from './obsidian/authorableModal';
import { requestUrlHttp } from './obsidian/requestUrlHttp';
import { SettingsTab } from './obsidian/settingsTab';
import { VaultNotes } from './obsidian/vaultNotes';
import type { Action, NoteAtHand, Notify } from './workflows/notes';
import { PrefillForm } from './workflows/prefillForm';
import { workflowsFor, type Ports, type Workflows } from './workflows/workflows';

const notify: Notify = (message) => {
  new Notice(message);
};

const log: Log = (line) => {
  console.debug(`authorables: ${line}`);
};

/**
 * The composition root: builds the workflows from the catalogues, the vault
 * and the vault's settings, and hands them to Obsidian. Which catalogues are
 * asked is decided in catalogues/catalogue.ts; what the settings change is
 * decided in workflows/workflows.ts.
 */
export default class AuthorablesPlugin extends Plugin {
  private readonly ports: Ports = {
    notes: new VaultNotes(this.app),
    covers: coverFinder(requestUrlHttp, log),
    today: () => localDay(new Date()),
    notify,
  };
  private inForce: Settings = DEFAULT_SETTINGS;
  /** Rebuilt whenever the settings change, so always read it at the time of use. */
  private workflows: Workflows = workflowsFor(this.inForce, this.ports);

  override async onload(): Promise<void> {
    this.apply(readSettings(await this.loadData()));
    const prefill = new PrefillForm(bookLookup(requestUrlHttp, log));

    const submit: Submit = async (authorable) => {
      const created = await this.workflows.createAuthorable.call(authorable);
      if (!created.ok) return created.error;

      void this.workflows.fetchCover.for(created.value)?.();
      return null;
    };
    const openForm = (form: AuthorableForm): void => {
      new AuthorableModal(this.app, form, this.inForce.authorableKinds, submit).open();
    };

    this.addCommand({
      id: 'new',
      name: 'New authorable',
      callback: () => {
        openForm(EMPTY_FORM);
      },
    });
    this.addNoteCommand('fetch-cover', 'Fetch cover', (note) =>
      this.workflows.fetchCover.for(note),
    );
    this.addNoteCommand('start-reading', 'Start reading', (note) =>
      this.workflows.markReading.for(note, 'started_on'),
    );
    this.addNoteCommand('finish-reading', 'Finish reading', (note) =>
      this.workflows.markReading.for(note, 'finished_on'),
    );
    this.addSettingTab(
      new SettingsTab(
        this.app,
        this,
        () => this.inForce,
        async (settings) => {
          this.apply(settings);
          await this.saveData(settings);
        },
      ),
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

  /** Puts settings into force. */
  private apply(settings: Settings): void {
    this.inForce = settings;
    this.workflows = workflowsFor(settings, this.ports);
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

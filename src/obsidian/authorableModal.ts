import { Modal, Setting, type App } from 'obsidian';
import {
  authorableFrom,
  type Authorable,
  type AuthorableForm,
  type FormErrors,
} from '../domain/authorable';
import { AUTHORABLE_FORMATS } from '../domain/formats';

/** Makes the authorable. Answers what is wrong with it, or null once it is made. */
export type Submit = (authorable: Authorable) => Promise<FormErrors | null>;

type TextField = 'title' | 'subtitle' | 'authors' | 'isbn10' | 'isbn13';
type ChoiceField = 'kind' | 'format';

/** A field's row, and the hint it shows when nothing is wrong with it. */
interface Row {
  readonly setting: Setting;
  readonly hint: string;
}

/** The New authorable form. It only collects; the rules are in the domain. */
export class AuthorableModal extends Modal {
  private form: AuthorableForm;
  private readonly rows = new Map<string, Row>();

  /** @param kinds the kinds of authorable to offer, in order */
  constructor(
    app: App,
    initial: AuthorableForm,
    private readonly kinds: readonly string[],
    private readonly submit: Submit,
  ) {
    super(app);
    this.form = initial;
  }

  override onOpen(): void {
    this.setTitle('New authorable');
    this.textField('title', 'Title', 'Required');
    this.textField('subtitle', 'Subtitle');
    this.textField('authors', 'Authors', 'Comma-separated');
    this.choiceField('kind', 'Kind', this.kinds);
    this.choiceField('format', 'Format', AUTHORABLE_FORMATS);
    this.textField('isbn10', 'ISBN-10');
    this.textField('isbn13', 'ISBN-13');
    new Setting(this.contentEl).addButton((button) =>
      button
        .setButtonText('Create')
        .setCta()
        .onClick(() => void this.confirm()),
    );
    this.scope.register([], 'Enter', () => void this.confirm());
  }

  override onClose(): void {
    this.contentEl.empty();
  }

  private textField(key: TextField, name: string, hint = ''): void {
    const setting = new Setting(this.contentEl).setName(name).setDesc(hint);
    setting.addText((text) =>
      text.setValue(this.form[key]).onChange((value) => {
        this.form = { ...this.form, [key]: value };
      }),
    );
    this.rows.set(key, { setting, hint });
  }

  private choiceField<Key extends ChoiceField>(
    key: Key,
    name: string,
    choices: readonly AuthorableForm[Key][],
  ): void {
    const options = Object.fromEntries(['', ...choices].map((choice) => [choice, choice]));
    new Setting(this.contentEl).setName(name).addDropdown((dropdown) =>
      dropdown
        .addOptions(options)
        .setValue(this.form[key])
        .onChange((value) => {
          this.form = { ...this.form, [key]: choices.find((choice) => choice === value) ?? '' };
        }),
    );
  }

  private async confirm(): Promise<void> {
    const authorable = authorableFrom(this.form);
    const errors = authorable.ok ? await this.submit(authorable.value) : authorable.error;
    if (errors === null) {
      this.close();
      return;
    }
    this.show(errors);
  }

  /** Each field shows what is wrong with it, or its hint. */
  private show(errors: FormErrors): void {
    const problems: Readonly<Record<string, string | undefined>> = errors;
    for (const [key, { setting, hint }] of this.rows) {
      const problem = problems[key];
      setting.setDesc(problem ?? hint);
      setting.descEl.toggleClass('mod-warning', problem !== undefined);
    }
  }
}

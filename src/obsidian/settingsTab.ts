import {
  PluginSettingTab,
  type App,
  type Plugin,
  type SettingDefinition,
  type SettingDefinitionItem,
} from 'obsidian';
import { authorMarksProblem } from '../domain/authorNote';
import { readSettings, settingsAsText, type Settings } from '../domain/settings';

type FolderSetting = 'authorablesFolder' | 'authorsFolder' | 'coversFolder';

function folder(key: FolderSetting, name: string, desc: string): SettingDefinition<keyof Settings> {
  return { name, desc, control: { type: 'folder', key } };
}

/**
 * The settings screen. It only lists the settings and passes values through;
 * what a setting may be is decided by `readSettings`.
 */
export class SettingsTab extends PluginSettingTab {
  /**
   * @param current the settings in force
   * @param save keeps new settings and puts them into force
   */
  constructor(
    app: App,
    plugin: Plugin,
    private readonly current: () => Settings,
    private readonly save: (settings: Settings) => Promise<void>,
  ) {
    super(app, plugin);
  }

  override getSettingDefinitions(): SettingDefinitionItem<keyof Settings>[] {
    return [
      folder('authorablesFolder', 'Authorables folder', 'Where new authorable notes go.'),
      folder('authorsFolder', 'Authors folder', 'Where a note is created for an author who has none.'),
      folder('coversFolder', 'Covers folder', 'Where fetched cover images are saved.'),
      {
        name: 'Author note properties',
        desc: 'The properties that mark a new author note, one per line as key: value. First and last name are added after them. Clear the box to get the defaults back.',
        control: {
          type: 'textarea',
          key: 'authorNoteProperties',
          rows: 4,
          validate: (typed) => authorMarksProblem(typed) ?? undefined,
        },
      },
      {
        name: 'Authorable kinds',
        desc: 'What the form offers as the kind of an authorable, one per line, in this order. Clear the list to get the defaults back.',
        control: { type: 'textarea', key: 'authorableKinds', rows: 16 },
      },
    ];
  }

  override getControlValue(key: string): unknown {
    const values: Readonly<Record<string, string>> = settingsAsText(this.current());
    return values[key];
  }

  /** A blank or unusable value falls back to its default, as `readSettings` decides. */
  override setControlValue(key: string, value: unknown): Promise<void> {
    return this.save(readSettings({ ...this.current(), [key]: value }));
  }
}

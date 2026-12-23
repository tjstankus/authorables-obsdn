import type { App, TFile } from 'obsidian';
import type { NoteDraft, Properties, ReadProperties } from '../domain/note';
import type { Notes } from '../workflows/notes';

/** The vault behind the Notes port. Properties are written by Obsidian, so its YAML rules apply. */
export class VaultNotes implements Notes {
  constructor(private readonly app: App) {}

  resolves(name: string): boolean {
    return this.app.metadataCache.getFirstLinkpathDest(name, '') !== null;
  }

  exists(path: string): boolean {
    return this.app.vault.getAbstractFileByPath(path) !== null;
  }

  async create(draft: NoteDraft): Promise<void> {
    await this.ensureFolderOf(draft.path);
    const file = await this.app.vault.create(draft.path, draft.body);
    await this.assign(file, () => draft.properties);
  }

  async open(path: string): Promise<void> {
    await this.app.workspace.getLeaf(false).openFile(this.file(path));
  }

  async writeBinary(path: string, data: ArrayBuffer): Promise<void> {
    await this.ensureFolderOf(path);
    const existing = this.app.vault.getFileByPath(path);
    await (existing
      ? this.app.vault.modifyBinary(existing, data)
      : this.app.vault.createBinary(path, data));
  }

  async update(path: string, change: (current: ReadProperties) => Properties): Promise<void> {
    await this.assign(this.file(path), change);
  }

  private async assign(file: TFile, change: (current: ReadProperties) => Properties): Promise<void> {
    await this.app.fileManager.processFrontMatter(file, (frontmatter: Record<string, unknown>) => {
      Object.assign(frontmatter, change(frontmatter));
    });
  }

  private file(path: string): TFile {
    const file = this.app.vault.getFileByPath(path);
    if (!file) throw new Error(`There is no file at ${path}`);
    return file;
  }

  private async ensureFolderOf(path: string): Promise<void> {
    const folder = path.slice(0, Math.max(path.lastIndexOf('/'), 0));
    if (folder !== '' && !this.exists(folder)) await this.app.vault.createFolder(folder);
  }
}

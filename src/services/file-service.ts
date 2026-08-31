import { TFile, TFolder, Vault, normalizePath } from "obsidian";

export class FileService {
	constructor(private readonly vault: Vault) {}

	async readTextFile(path: string): Promise<string | null> {
		const file = this.getFile(normalizePath(path));
		return file ? this.vault.cachedRead(file) : null;
	}

	async getOrCreateFile(path: string, initialContent: string): Promise<TFile> {
		const normalizedPath = normalizePath(path);
		const existingFile = this.getFile(normalizedPath);
		if (existingFile) {
			return existingFile;
		}

		await this.ensureFolder(getParentPath(normalizedPath));

		try {
			return await this.vault.create(normalizedPath, initialContent);
		} catch (error: unknown) {
			const concurrentlyCreatedFile = this.getFile(normalizedPath);
			if (concurrentlyCreatedFile) {
				return concurrentlyCreatedFile;
			}
			throw error;
		}
	}

	async processFile(
		file: TFile,
		transform: (content: string) => string
	): Promise<void> {
		await this.vault.process(file, transform);
	}

	async updateOrCreateTextFile(
		path: string,
		initialContent: string,
		transform: (content: string) => string
	): Promise<void> {
		const file = await this.getOrCreateFile(path, initialContent);
		await this.processFile(file, transform);
	}

	private getFile(path: string): TFile | null {
		const file = this.vault.getAbstractFileByPath(path);
		if (file instanceof TFolder) {
			throw new Error(`A folder already exists at the note path: ${path}`);
		}
		return file instanceof TFile ? file : null;
	}

	private async ensureFolder(path: string): Promise<void> {
		if (path.length === 0) {
			return;
		}

		const segments = normalizePath(path).split("/").filter(Boolean);
		let currentPath = "";

		for (const segment of segments) {
			currentPath = currentPath.length > 0 ? `${currentPath}/${segment}` : segment;
			const existing = this.vault.getAbstractFileByPath(currentPath);

			if (existing instanceof TFolder) {
				continue;
			}
			if (existing) {
				throw new Error(`A file blocks the configured folder path: ${currentPath}`);
			}

			try {
				await this.vault.createFolder(currentPath);
			} catch (error: unknown) {
				if (!(this.vault.getAbstractFileByPath(currentPath) instanceof TFolder)) {
					throw error;
				}
			}
		}
	}
}

function getParentPath(path: string): string {
	const separatorIndex = path.lastIndexOf("/");
	return separatorIndex === -1 ? "" : path.slice(0, separatorIndex);
}

import type { JournalCaptureContext } from "../core/journal-service";
import type { MarkdownService } from "../core/markdown-service";
import {
	createDailyNoteLink,
	createPersonIdentity
} from "../utils/person-identity";

interface TextFileStore {
	updateOrCreateTextFile(
		path: string,
		initialContent: string,
		transform: (content: string) => string
	): Promise<void>;
}

export class PeopleService {
	private writeQueue: Promise<void> = Promise.resolve();

	constructor(
		private readonly fileStore: TextFileStore,
		private readonly markdownService: MarkdownService
	) {}

	async recordInteraction(context: JournalCaptureContext): Promise<void> {
		if (!context.settings.autoCreatePeopleNotes) {
			return;
		}
		const snapshot: JournalCaptureContext = {
			...context,
			data: { ...context.data },
			settings: { ...context.settings }
		};
		const operation = this.writeQueue.then(() =>
			this.recordInteractionNow(snapshot)
		);
		this.writeQueue = operation.then(
			() => undefined,
			() => undefined
		);
		await operation;
	}

	private async recordInteractionNow(
		context: JournalCaptureContext
	): Promise<void> {
		const name = context.data.name;
		const identity = createPersonIdentity(typeof name === "string" ? name : "");
		const dailyNoteLink = createDailyNoteLink(
			context.dailyNotePath,
			context.isoDate
		);
		const path = `${context.settings.peopleFolder}/${identity.fileName}.md`;
		const initialContent = this.markdownService.createPersonNote(
			identity.displayName,
			context.isoDate,
			dailyNoteLink
		);

		await this.fileStore.updateOrCreateTextFile(
			path,
			initialContent,
			(content) =>
				this.markdownService.appendUniqueLineToSection(
					content,
					"## Interactions",
					`- ${dailyNoteLink}`
				)
		);
	}
}

import { moment, normalizePath } from "obsidian";
import type { Moment } from "moment";

import type { DayWeaveSettings } from "../settings/settings";
import { createTimelineMarker } from "../core/timeline";
import type { FileService } from "./file-service";
import type { MarkdownService } from "../core/markdown-service";

type MomentFactory = () => Moment;

// Obsidian exposes a callable Moment factory, while its namespace-style type import
// loses the call signature under strict ES module interop.
const createCurrentMoment = moment as unknown as MomentFactory;

export interface DailyNoteWriteResult {
	path: string;
	isoDate: string;
}

export class DailyNoteService {
	private writeQueue: Promise<void> = Promise.resolve();

	constructor(
		private readonly fileService: FileService,
		private readonly markdownService: MarkdownService
	) {}

	appendBlock(
		sectionHeading: string,
		block: string,
		settings: DayWeaveSettings,
		date: Moment = createCurrentMoment()
	): Promise<DailyNoteWriteResult> {
		const operation = this.writeQueue.then(() =>
			this.appendBlockNow(sectionHeading, block, settings, date)
		);
		this.writeQueue = operation.then(
			() => undefined,
			() => undefined
		);
		return operation;
	}

	private async appendBlockNow(
		sectionHeading: string,
		block: string,
		settings: DayWeaveSettings,
		date: Moment
	): Promise<DailyNoteWriteResult> {
		const isoDate = date.format("YYYY-MM-DD");
		const filename = `${date.format(settings.dateFormat)}.md`;
		const notePath = normalizePath(
			`${settings.dailyNotesFolder}/${filename}`
		);
		const file = await this.fileService.getOrCreateFile(
			notePath,
			this.markdownService.createDailyNote(isoDate)
		);

		const timestampedBlock = `${createTimelineMarker(date.format("HH:mm"))}\n${block}`;
		await this.fileService.processFile(file, (content) =>
			this.markdownService.appendToSection(
				content,
				sectionHeading,
				timestampedBlock
			)
		);

		return { path: file.path, isoDate };
	}
}

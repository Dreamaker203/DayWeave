import { moment, normalizePath } from "obsidian";
import type { Moment } from "moment";

import { parseTimelineEntries } from "../core/timeline";
import type { TimelineEntry } from "../core/timeline";
import type { BlockRegistry } from "../core/block-registry";
import type { DayWeaveSettings } from "../settings/settings";

type MomentFactory = () => Moment;

const createCurrentMoment = moment as unknown as MomentFactory;

interface TextFileReader {
	readTextFile(path: string): Promise<string | null>;
}

export class TimelineService {
	constructor(
		private readonly fileReader: TextFileReader,
		private readonly registry: BlockRegistry
	) {}

	async loadToday(
		settings: DayWeaveSettings,
		date: Moment = createCurrentMoment()
	): Promise<readonly TimelineEntry[]> {
		const path = normalizePath(
			`${settings.dailyNotesFolder}/${date.format(settings.dateFormat)}.md`
		);
		const content = await this.fileReader.readTextFile(path);
		if (!content) {
			return [];
		}

		return parseTimelineEntries(
			content,
			this.registry.getAll().map((definition) => ({
				id: definition.id,
				name: definition.name,
				icon: definition.icon,
				sectionHeading: definition.sectionHeading
			}))
		);
	}
}

import type { DayWeaveSettings } from "../settings/settings";
import { findMissingRequiredField } from "./block";
import type { JournalBlockData } from "./block";
import type { BlockRegistry } from "./block-registry";

interface DailyNoteWriter {
	appendBlock(
		sectionHeading: string,
		block: string,
		settings: DayWeaveSettings
	): Promise<{ readonly path: string }>;
}

export class JournalService {
	constructor(
		private readonly registry: BlockRegistry,
		private readonly dailyNoteService: DailyNoteWriter
	) {}

	async capture(
		blockId: string,
		data: JournalBlockData,
		settings: DayWeaveSettings
	): Promise<string> {
		const definition = this.registry.get(blockId);
		if (!definition) {
			throw new Error(`Unknown journal block: ${blockId}`);
		}
		const missingField = findMissingRequiredField(definition, data);
		if (missingField) {
			throw new Error(`Required field is missing: ${missingField.label}`);
		}

		const renderedBlock = definition.render(data);
		const file = await this.dailyNoteService.appendBlock(
			definition.sectionHeading,
			renderedBlock,
			settings
		);

		return file.path;
	}
}

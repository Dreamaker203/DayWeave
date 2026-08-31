import type { DayWeaveSettings } from "../settings/settings";
import { findMissingRequiredField } from "./block";
import type { JournalBlockData } from "./block";
import type { BlockRegistry } from "./block-registry";

interface DailyNoteWriter {
	appendBlock(
		sectionHeading: string,
		block: string,
		settings: DayWeaveSettings
	): Promise<{ readonly path: string; readonly isoDate: string }>;
}

export interface JournalCaptureContext {
	data: JournalBlockData;
	settings: DayWeaveSettings;
	dailyNotePath: string;
	isoDate: string;
}

export interface JournalCaptureResult {
	dailyNotePath: string;
	isoDate: string;
	warnings: readonly string[];
}

export type JournalPostProcessor = (
	context: JournalCaptureContext
) => Promise<void>;

export class JournalService {
	private readonly postProcessors = new Map<string, JournalPostProcessor>();

	constructor(
		private readonly registry: BlockRegistry,
		private readonly dailyNoteService: DailyNoteWriter
	) {}

	registerPostProcessor(blockId: string, processor: JournalPostProcessor): void {
		if (this.postProcessors.has(blockId)) {
			throw new Error(`A post-processor is already registered for: ${blockId}`);
		}
		this.postProcessors.set(blockId, processor);
	}

	async capture(
		blockId: string,
		data: JournalBlockData,
		settings: DayWeaveSettings
	): Promise<JournalCaptureResult> {
		const definition = this.registry.get(blockId);
		if (!definition) {
			throw new Error(`Unknown journal block: ${blockId}`);
		}
		const missingField = findMissingRequiredField(definition, data);
		if (missingField) {
			throw new Error(`Required field is missing: ${missingField.label}`);
		}

		const renderedBlock = definition.render(data);
		const dailyNote = await this.dailyNoteService.appendBlock(
			definition.sectionHeading,
			renderedBlock,
			settings
		);
		const warnings: string[] = [];
		const postProcessor = this.postProcessors.get(blockId);

		if (postProcessor) {
			try {
				await postProcessor({
					data,
					settings,
					dailyNotePath: dailyNote.path,
					isoDate: dailyNote.isoDate
				});
			} catch (error: unknown) {
				const message = error instanceof Error ? error.message : "Unknown error";
				warnings.push(`Related note update failed: ${message}`);
			}
		}

		return {
			dailyNotePath: dailyNote.path,
			isoDate: dailyNote.isoDate,
			warnings
		};
	}
}

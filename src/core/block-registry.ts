import type { JournalBlockDefinition } from "./block";

export class BlockRegistry {
	private readonly definitions = new Map<string, JournalBlockDefinition>();

	register(definition: JournalBlockDefinition): void {
		if (this.definitions.has(definition.id)) {
			throw new Error(`A journal block with id "${definition.id}" is already registered.`);
		}
		if (
			!definition.fields.some(
				(field) => field.id === definition.capture.primaryFieldId
			)
		) {
			throw new Error(
				`Journal block "${definition.id}" references an unknown primary field "${definition.capture.primaryFieldId}".`
			);
		}

		this.definitions.set(definition.id, definition);
	}

	get(id: string): JournalBlockDefinition | undefined {
		return this.definitions.get(id);
	}

	getAll(): readonly JournalBlockDefinition[] {
		return Array.from(this.definitions.values());
	}
}

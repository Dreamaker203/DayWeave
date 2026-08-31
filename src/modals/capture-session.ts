import { findMissingRequiredField } from "../core/block";
import type {
	JournalBlockData,
	JournalBlockDefinition,
	JournalFieldDefinition,
	JournalFieldValue
} from "../core/block";

export class CaptureSession {
	private readonly orderedFields: readonly JournalFieldDefinition[];
	private readonly data: Record<string, JournalFieldValue> = {};
	private currentIndex = 0;

	constructor(private readonly definition: JournalBlockDefinition) {
		const primaryField = definition.fields.find(
			(field) => field.id === definition.capture.primaryFieldId
		);
		if (!primaryField) {
			throw new Error(
				`Unknown primary field: ${definition.capture.primaryFieldId}`
			);
		}

		this.orderedFields = [
			primaryField,
			...definition.fields.filter((field) => field.id !== primaryField.id)
		];
		for (const field of definition.fields) {
			this.data[field.id] = field.type === "toggle" ? false : "";
		}
	}

	get currentField(): JournalFieldDefinition {
		return this.orderedFields[this.currentIndex];
	}

	get currentValue(): JournalFieldValue {
		return this.data[this.currentField.id];
	}

	get nextField(): JournalFieldDefinition | undefined {
		return this.orderedFields[this.currentIndex + 1];
	}

	get position(): number {
		return this.currentIndex + 1;
	}

	get total(): number {
		return this.orderedFields.length;
	}

	get isFirst(): boolean {
		return this.currentIndex === 0;
	}

	get isLast(): boolean {
		return this.currentIndex === this.orderedFields.length - 1;
	}

	get canSave(): boolean {
		return this.getMissingRequiredField() === undefined;
	}

	get canContinue(): boolean {
		return !this.isCurrentFieldMissing();
	}

	setCurrentValue(value: JournalFieldValue): void {
		this.data[this.currentField.id] = value;
	}

	advance(): boolean {
		if (!this.canContinue || this.isLast) {
			return false;
		}

		this.currentIndex += 1;
		return true;
	}

	skip(): boolean {
		if (this.currentField.required) {
			return false;
		}

		this.data[this.currentField.id] =
			this.currentField.type === "toggle" ? false : "";
		if (!this.isLast) {
			this.currentIndex += 1;
		}
		return true;
	}

	back(): boolean {
		if (this.isFirst) {
			return false;
		}

		this.currentIndex -= 1;
		return true;
	}

	getMissingRequiredField(): JournalFieldDefinition | undefined {
		return findMissingRequiredField(this.definition, this.data);
	}

	getData(): JournalBlockData {
		return { ...this.data };
	}

	private isCurrentFieldMissing(): boolean {
		if (!this.currentField.required) {
			return false;
		}

		const value = this.currentValue;
		return typeof value === "string"
			? value.trim().length === 0
			: value === undefined;
	}
}

import { Modal, Notice, Setting } from "obsidian";

import { findMissingRequiredField } from "../core/block";
import type {
	JournalBlockData,
	JournalBlockDefinition,
	JournalFieldDefinition,
	JournalFieldValue
} from "../core/block";

type SubmitHandler = (data: JournalBlockData) => Promise<void>;

export class BlockModal extends Modal {
	private readonly data: Record<string, JournalFieldValue> = {};
	private isSubmitting = false;
	private saveButton?: HTMLButtonElement;

	constructor(
		app: Modal["app"],
		private readonly definition: JournalBlockDefinition,
		private readonly onSubmit: SubmitHandler
	) {
		super(app);
	}

	onOpen(): void {
		this.modalEl.addClass("dayweave-block-modal");
		this.titleEl.setText(`Add ${this.definition.name}`);
		this.contentEl.createEl("p", {
			cls: "dayweave-block-modal__description",
			text: this.definition.description
		});

		for (const field of this.definition.fields) {
			this.renderField(field);
		}

		this.renderActions();
		this.scope.register(["Mod"], "Enter", (event) => {
			event.preventDefault();
			void this.submit();
			return false;
		});
	}

	onClose(): void {
		this.contentEl.empty();
	}

	private renderField(field: JournalFieldDefinition): void {
		this.data[field.id] = field.type === "toggle" ? false : "";
		const setting = new Setting(this.contentEl)
			.setName(field.required ? `${field.label} *` : field.label)
			.setDesc(field.description ?? "");

		switch (field.type) {
			case "textarea":
				setting.addTextArea((component) => {
					component
						.setPlaceholder(field.placeholder ?? "")
						.onChange((value) => {
							this.data[field.id] = value;
						});
					component.inputEl.rows = field.rows ?? 3;
				});
				break;
			case "toggle":
				setting.addToggle((component) =>
					component.onChange((value) => {
						this.data[field.id] = value;
					})
				);
				break;
			case "date":
			case "text":
				setting.addText((component) => {
					component
						.setPlaceholder(field.placeholder ?? "")
						.onChange((value) => {
							this.data[field.id] = value;
						});
					if (field.type === "date") {
						component.inputEl.type = "date";
					}
				});
				break;
		}
	}

	private renderActions(): void {
		const actionsEl = this.contentEl.createDiv("dayweave-block-modal__actions");
		const cancelButton = actionsEl.createEl("button", { text: "Cancel" });
		cancelButton.addEventListener("click", () => this.close());

		this.saveButton = actionsEl.createEl("button", {
			cls: "mod-cta",
			text: "Save"
		});
		this.saveButton.addEventListener("click", () => {
			void this.submit();
		});
	}

	private async submit(): Promise<void> {
		if (this.isSubmitting) {
			return;
		}

		const missingField = findMissingRequiredField(this.definition, this.data);
		if (missingField) {
			new Notice(`Please complete: ${missingField.label}`);
			return;
		}

		this.setSubmitting(true);
		try {
			await this.onSubmit({ ...this.data });
			this.close();
		} catch (error: unknown) {
			const message = error instanceof Error ? error.message : "Unknown error";
			new Notice(`DayWeave could not save this entry: ${message}`);
		} finally {
			this.setSubmitting(false);
		}
	}

	private setSubmitting(value: boolean): void {
		this.isSubmitting = value;
		if (this.saveButton) {
			this.saveButton.disabled = value;
			this.saveButton.setText(value ? "Saving…" : "Save");
		}
	}
}

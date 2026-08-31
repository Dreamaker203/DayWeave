import { Modal, Notice } from "obsidian";

import type {
	JournalBlockData,
	JournalBlockDefinition,
	JournalFieldDefinition,
	JournalFieldValue
} from "../core/block";
import { CaptureSession } from "./capture-session";

type SubmitHandler = (data: JournalBlockData) => Promise<void>;

export class BlockModal extends Modal {
	private readonly session: CaptureSession;
	private isSubmitting = false;
	private actionButtons: HTMLButtonElement[] = [];

	constructor(
		app: Modal["app"],
		private readonly definition: JournalBlockDefinition,
		private readonly onSubmit: SubmitHandler
	) {
		super(app);
		this.session = new CaptureSession(definition);
	}

	onOpen(): void {
		this.modalEl.addClass("dayweave-block-modal");
		this.titleEl.setText(this.definition.name);
		this.renderStep();
		this.scope.register(["Mod"], "Enter", (event) => {
			event.preventDefault();
			void this.submit();
			return false;
		});
	}

	onClose(): void {
		this.contentEl.empty();
	}

	private renderStep(): void {
		this.contentEl.empty();
		this.actionButtons = [];

		const field = this.session.currentField;
		this.renderProgress();

		this.contentEl.createEl("h2", {
			cls: "dayweave-block-modal__question",
			text: field.prompt ?? field.label
		});
		if (field.description) {
			this.contentEl.createEl("p", {
				cls: "dayweave-block-modal__description",
				text: field.description
			});
		}

		this.renderInput(field);
		this.renderActions();
	}

	private renderProgress(): void {
		const metaEl = this.contentEl.createDiv("dayweave-block-modal__meta");
		metaEl.createSpan({
			text: this.session.isFirst ? "快速记录" : "继续补充"
		});
		metaEl.createSpan({
			text: `${this.session.position} / ${this.session.total}`
		});

		const trackEl = this.contentEl.createDiv("dayweave-block-modal__progress");
		const valueEl = trackEl.createDiv("dayweave-block-modal__progress-value");
		valueEl.style.width = `${(this.session.position / this.session.total) * 100}%`;
	}

	private renderInput(field: JournalFieldDefinition): void {
		const inputContainer = this.contentEl.createDiv(
			"dayweave-block-modal__input"
		);
		const isPrimary = field.id === this.definition.capture.primaryFieldId;

		if (field.type === "toggle") {
			const labelEl = inputContainer.createEl("label", {
				cls: "dayweave-block-modal__toggle"
			});
			const inputEl = labelEl.createEl("input", { type: "checkbox" });
			inputEl.checked = this.session.currentValue === true;
			labelEl.createSpan({ text: field.label });
			inputEl.addEventListener("change", () => {
				this.session.setCurrentValue(inputEl.checked);
				this.updateActionStates();
			});
			inputEl.focus();
			return;
		}

		const inputEl =
			isPrimary || field.type === "textarea"
				? inputContainer.createEl("textarea")
				: inputContainer.createEl("input", {
						type: field.type === "date" ? "date" : "text"
					});
		inputEl.addClass(
			isPrimary
				? "dayweave-block-modal__primary-input"
				: "dayweave-block-modal__secondary-input"
		);
		inputEl.placeholder = field.placeholder ?? "";
		inputEl.value = this.readCurrentTextValue();
		inputEl.setAttribute("aria-label", field.label);
		inputEl.addEventListener("input", () => {
			this.session.setCurrentValue(inputEl.value);
			this.updateActionStates();
		});
		inputEl.focus();
	}

	private renderActions(): void {
		const footerEl = this.contentEl.createDiv("dayweave-block-modal__footer");
		const quietActionsEl = footerEl.createDiv(
			"dayweave-block-modal__quiet-actions"
		);
		this.createButton(quietActionsEl, "取消", () => this.close());
		quietActionsEl.createSpan({
			cls: "dayweave-block-modal__shortcut",
			text: "⌘/Ctrl + Enter 保存"
		});

		const stepActionsEl = footerEl.createDiv(
			"dayweave-block-modal__step-actions"
		);
		if (!this.session.isFirst) {
			this.createButton(stepActionsEl, "返回", () => {
				this.session.back();
				this.renderStep();
			});
		}
		if (!this.session.currentField.required) {
			this.createButton(
				stepActionsEl,
				this.session.isLast ? "跳过并保存" : "跳过",
				() => {
					const wasLast = this.session.isLast;
					this.session.skip();
					if (wasLast) {
						void this.submit();
					} else {
						this.renderStep();
					}
				}
			);
		}
		if (!this.session.isLast) {
			const continueButton = this.createButton(
				stepActionsEl,
				"继续",
				() => this.continueCapture()
			);
			continueButton.addClass("dayweave-block-modal__continue");
		}

		const saveButton = this.createButton(
			stepActionsEl,
			"保存",
			() => void this.submit()
		);
		saveButton.addClass("mod-cta");
		saveButton.dataset.dayweaveAction = "save";
		this.updateActionStates();
	}

	private createButton(
		container: HTMLElement,
		text: string,
		onClick: () => void
	): HTMLButtonElement {
		const button = container.createEl("button", { text });
		button.addEventListener("click", onClick);
		this.actionButtons.push(button);
		return button;
	}

	private continueCapture(): void {
		if (!this.session.advance()) {
			new Notice(`请先回答：${this.session.currentField.label}`);
			return;
		}
		this.renderStep();
	}

	private async submit(): Promise<void> {
		if (this.isSubmitting) {
			return;
		}

		const missingField = this.session.getMissingRequiredField();
		if (missingField) {
			new Notice(`请先回答：${missingField.label}`);
			return;
		}

		this.setSubmitting(true);
		try {
			await this.onSubmit(this.session.getData());
			this.close();
		} catch (error: unknown) {
			const message = error instanceof Error ? error.message : "Unknown error";
			new Notice(`DayWeave 无法保存这条记录：${message}`);
		} finally {
			this.setSubmitting(false);
		}
	}

	private updateActionStates(): void {
		for (const button of this.actionButtons) {
			if (button.dataset.dayweaveAction === "save") {
				button.disabled = this.isSubmitting || !this.session.canSave;
			} else if (button.hasClass("dayweave-block-modal__continue")) {
				button.disabled = this.isSubmitting || !this.session.canContinue;
			} else {
				button.disabled = this.isSubmitting;
			}
		}
	}

	private setSubmitting(value: boolean): void {
		this.isSubmitting = value;
		for (const button of this.actionButtons) {
			if (button.dataset.dayweaveAction === "save") {
				button.setText(value ? "保存中…" : "保存");
			}
		}
		this.updateActionStates();
	}

	private readCurrentTextValue(): string {
		const value: JournalFieldValue = this.session.currentValue;
		return typeof value === "string" ? value : "";
	}
}

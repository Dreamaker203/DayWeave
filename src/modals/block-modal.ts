import { Modal, Notice, setIcon } from "obsidian";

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
		this.modalEl.setAttribute("aria-label", `${this.definition.name} capture`);
		this.titleEl.empty();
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
		this.renderContext();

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
		this.renderNextQuestion();
		this.renderActions();
	}

	private renderNextQuestion(): void {
		const nextField = this.session.nextField;
		if (!nextField) {
			return;
		}

		const cueEl = this.contentEl.createDiv(
			"dayweave-block-modal__next-question"
		);
		cueEl.createSpan({ text: "愿意的话，接着想一想" });
		cueEl.createEl("p", { text: nextField.prompt ?? nextField.label });
	}

	private renderContext(): void {
		const contextEl = this.contentEl.createDiv("dayweave-block-modal__context");
		const identityEl = contextEl.createDiv(
			"dayweave-block-modal__identity"
		);
		const iconEl = identityEl.createSpan("dayweave-block-modal__icon");
		setIcon(iconEl, this.definition.icon);
		identityEl.createSpan({ text: this.definition.name });
		contextEl.createSpan({
			cls: "dayweave-block-modal__step",
			text: `${String(this.session.position).padStart(2, "0")} / ${String(
				this.session.total
			).padStart(2, "0")}`
		});
	}

	private renderInput(field: JournalFieldDefinition): void {
		const inputContainer = this.contentEl.createDiv(
			"dayweave-block-modal__writing"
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
				? "dayweave-block-modal__writing-area is-primary"
				: "dayweave-block-modal__writing-area is-secondary"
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
			text: "⌘/Ctrl ↵"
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
				this.session.isFirst ? "继续深入" : "下一问",
				() => this.continueCapture()
			);
			continueButton.addClass("dayweave-block-modal__continue");
		}

		const saveButton = this.createButton(
			stepActionsEl,
			"留在今天",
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
			await this.showCompletion();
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
				button.setText(value ? "正在织入…" : "留在今天");
			}
		}
		this.updateActionStates();
	}

	private readCurrentTextValue(): string {
		const value: JournalFieldValue = this.session.currentValue;
		return typeof value === "string" ? value : "";
	}

	private async showCompletion(): Promise<void> {
		this.contentEl.empty();
		this.actionButtons = [];
		const completionEl = this.contentEl.createDiv(
			"dayweave-block-modal__completion"
		);
		completionEl.setAttribute("role", "status");
		completionEl.setAttribute("aria-live", "polite");
		const iconEl = completionEl.createSpan(
			"dayweave-block-modal__completion-icon"
		);
		setIcon(iconEl, "check");
		completionEl.createEl("h2", { text: "已织入今天" });
		completionEl.createEl("p", { text: "Woven into today." });
		await new Promise<void>((resolve) => {
			window.setTimeout(resolve, 700);
		});
	}
}

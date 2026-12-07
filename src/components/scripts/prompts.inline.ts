import { fillPrompt, promptVariables } from "../../util/prompt-template";

function setupPrompts() {
  document.querySelectorAll<HTMLElement>("[data-gs-prompts]").forEach((mount) => {
    if (mount.dataset.ready) return;
    mount.dataset.ready = "true";
    const controller = new AbortController();
    const { signal } = controller;
    const t = JSON.parse(mount.dataset.strings!) as Record<string, string>;
    const status = mount.querySelector<HTMLElement>(".pr-status")!;
    let dialog: HTMLDialogElement | undefined;
    const report = (message: string) => {
      status.textContent = message;
    };
    const copy = async (source: string, target: HTMLElement) => {
      try {
        await navigator.clipboard.writeText(source);
        target.textContent = t.copied!;
        report(t.copied!);
        return true;
      } catch {
        report(t.failed!);
        return false;
      }
    };
    const open = (source: string, trigger: HTMLButtonElement) => {
      dialog?.remove();
      dialog = document.createElement("dialog");
      dialog.className = "gs-prompt-dialog";
      dialog.setAttribute("aria-labelledby", "pr-dialog-title");
      const form = document.createElement("form");
      const head = document.createElement("header");
      const title = document.createElement("h2");
      title.id = "pr-dialog-title";
      title.textContent = trigger.dataset.promptTitle ?? t.customize!;
      const close = document.createElement("button");
      close.type = "button";
      close.textContent = "×";
      close.setAttribute("aria-label", t.close!);
      close.addEventListener("click", () => dialog?.close(), { signal });
      head.append(title, close);
      const hint = document.createElement("p");
      hint.className = "pr-dialog-hint";
      hint.textContent = `${t.customize}. ${t.hint}`;
      const fields = document.createElement("div");
      fields.className = "pr-fields";
      const values = Object.create(null) as Record<string, string>;
      const inputs: HTMLTextAreaElement[] = [];
      const resultLabel = document.createElement("label");
      resultLabel.className = "pr-result-label";
      resultLabel.textContent = t.result!;
      const result = document.createElement("textarea");
      result.readOnly = true;
      result.rows = 7;
      result.value = source;
      resultLabel.append(result);
      for (const name of promptVariables(source)) {
        const label = document.createElement("label");
        label.textContent = name.replace(/_/g, " ");
        const input = document.createElement("textarea");
        input.name = name;
        input.rows = 2;
        input.required = true;
        input.addEventListener(
          "input",
          () => {
            values[name] = input.value;
            result.value = fillPrompt(source, values);
          },
          { signal },
        );
        inputs.push(input);
        label.append(input);
        fields.append(label);
      }
      const submit = document.createElement("button");
      submit.type = "submit";
      submit.className = "pr-submit";
      submit.textContent = t.submit!;
      const error = document.createElement("p");
      error.setAttribute("role", "status");
      form.addEventListener(
        "submit",
        async (event) => {
          event.preventDefault();
          submit.disabled = true;
          if (await copy(fillPrompt(source, values), trigger)) dialog?.close();
          else error.textContent = t.failed!;
          submit.disabled = false;
        },
        { signal },
      );
      form.append(head, hint, fields, resultLabel, error, submit);
      dialog.append(form);
      document.body.append(dialog);
      dialog.addEventListener(
        "click",
        (event) => {
          if (event.target !== dialog) return;
          const rect = dialog!.getBoundingClientRect();
          if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
          )
            dialog?.close();
        },
        { signal },
      );
      dialog.addEventListener(
        "close",
        () => {
          trigger.focus();
          dialog?.remove();
        },
        { signal },
      );
      dialog.showModal();
      inputs[0]?.focus();
    };
    mount.addEventListener(
      "click",
      (event) => {
        const button = (event.target as Element).closest<HTMLButtonElement>("button");
        if (!button) return;
        for (const [attr, key] of [
          ["promptLayout", "layout"],
          ["promptPreview", "preview"],
        ] as const) {
          if (!button.dataset[attr]) continue;
          mount.dataset[key] = button.dataset[attr];
          button
            .parentElement!.querySelectorAll("button")
            .forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
          return;
        }
        if (!button.hasAttribute("data-prompt-copy")) return;
        const source = button
          .closest(".pr-prompt")!
          .querySelector("[data-prompt-source]")!.textContent!;
        if (promptVariables(source).length) open(source, button);
        else void copy(source, button);
      },
      { signal },
    );
    window.addCleanup?.(() => {
      controller.abort();
      dialog?.close();
      dialog?.remove();
      delete mount.dataset.ready;
    });
  });
}
document.addEventListener("nav", setupPrompts);
document.addEventListener("render", setupPrompts);

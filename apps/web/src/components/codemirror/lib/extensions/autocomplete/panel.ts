import { selectedCompletion } from "@codemirror/autocomplete";
import type { EditorView, ViewUpdate } from "@codemirror/view";
import { ViewPlugin } from "@codemirror/view";

export const completionInfoMap = new Map<string, string>();

export function completionInfoPanel() {
  return ViewPlugin.fromClass(
    class {
      private infoElement: HTMLElement | null = null;
      private readonly view: EditorView;
      private observer: MutationObserver | null = null;
      private currentSelectedLabel: string | null = null;
      private tooltipClickHandler: ((e: Event) => void) | null = null;

      constructor(view: EditorView) {
        this.view = view;
        this.setupObserver();
        this.updateInfo();
      }

      update(_update: ViewUpdate) {
        this.updateInfo();
      }

      private setupObserver() {
        this.observer = new MutationObserver(() => {
          this.updateInfo();
        });

        this.observer.observe(this.view.dom, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["aria-selected"],
        });

        this.observer.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["aria-selected"],
        });
      }

      private updateInfo() {
        const tooltip =
          this.view.dom.querySelector(".cm-tooltip-autocomplete") ||
          document.body.querySelector(".cm-tooltip-autocomplete");

        if (!tooltip) {
          if (this.infoElement) {
            this.infoElement.remove();
            this.infoElement = null;
          }
          this.currentSelectedLabel = null;
          return;
        }

        if (!this.tooltipClickHandler) {
          this.tooltipClickHandler = (e: Event) => {
            e.stopPropagation();
            e.stopImmediatePropagation();
          };
          tooltip.addEventListener(
            "pointerdown",
            this.tooltipClickHandler,
            true
          );
          tooltip.addEventListener("mousedown", this.tooltipClickHandler, true);
          tooltip.addEventListener("click", this.tooltipClickHandler, true);
        }

        const selectedItem = tooltip.querySelector(
          "ul > li[aria-selected='true']"
        );

        if (!selectedItem) {
          if (this.infoElement) {
            this.infoElement.innerHTML = "";
            this.infoElement.style.display = "none";
          }
          this.currentSelectedLabel = null;
          return;
        }

        const labelElement = selectedItem.querySelector(".cm-completionLabel");
        const label = labelElement?.textContent?.trim() || null;

        if (label === this.currentSelectedLabel && this.infoElement) {
          return;
        }

        this.currentSelectedLabel = label;

        const state = this.view.state;
        const completion = selectedCompletion(state);

        const info = completion?.label
          ? completionInfoMap.get(completion.label) || null
          : null;

        const existingInfo = tooltip.querySelector(".cm-completionInfo");
        if (existingInfo && existingInfo !== this.infoElement) {
          existingInfo.remove();
        }

        if (!this.infoElement) {
          this.infoElement = document.createElement("div");
          this.infoElement.className = "cm-completionInfo";
          this.infoElement.addEventListener("click", (e) => {
            e.stopPropagation();
            e.preventDefault();
          });
          this.infoElement.addEventListener("mousedown", (e) => {
            e.stopPropagation();
            e.preventDefault();
          });
          this.infoElement.addEventListener(
            "wheel",
            (e) => {
              e.stopPropagation();
            },
            { passive: true }
          );
        }

        if (!tooltip.contains(this.infoElement)) {
          tooltip.appendChild(this.infoElement);
        }

        if (!info) {
          this.infoElement.innerHTML = "";
          this.infoElement.style.display = "none";
          return;
        }

        let contentDiv = this.infoElement.querySelector(
          ".cm-completion-info-content"
        ) as HTMLElement;
        if (contentDiv) {
          contentDiv.innerHTML = info;
        } else {
          this.infoElement.innerHTML = `<div class="cm-completion-info-content">${info}</div>`;
          contentDiv = this.infoElement.querySelector(
            ".cm-completion-info-content"
          ) as HTMLElement;
        }

        if (contentDiv) {
          contentDiv.addEventListener(
            "wheel",
            (e) => {
              e.stopPropagation();
            },
            { passive: true }
          );
          contentDiv.scrollTop = 0;
        }
        this.infoElement.style.display = "block";
      }

      destroy() {
        if (this.observer) {
          this.observer.disconnect();
          this.observer = null;
        }
        if (this.infoElement) {
          this.infoElement.remove();
          this.infoElement = null;
        }
        if (this.tooltipClickHandler) {
          const tooltip =
            this.view.dom.querySelector(".cm-tooltip-autocomplete") ||
            document.body.querySelector(".cm-tooltip-autocomplete");
          if (tooltip) {
            tooltip.removeEventListener(
              "pointerdown",
              this.tooltipClickHandler,
              true
            );
            tooltip.removeEventListener(
              "mousedown",
              this.tooltipClickHandler,
              true
            );
            tooltip.removeEventListener(
              "click",
              this.tooltipClickHandler,
              true
            );
          }
          this.tooltipClickHandler = null;
        }
      }
    }
  );
}

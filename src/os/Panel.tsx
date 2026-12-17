import type { MouseEvent, ReactNode } from "react";
import { useId, useRef } from "react";
import { Button } from "react-aria-components";
import { useTranslate } from "@refinedev/core";
import { Icon } from "./icons/Icon";

type PanelProps = {
  title: string;
  children: ReactNode;
  className?: string;
  /**
   * When given, the panel can be expanded: clicking anywhere on it, or using its
   * expand button (keyboard / screen reader), calls this handler.
   */
  onExpand?: () => void;
};

/** Titled card container used for dashboard sections and widgets. */
export function Panel({ title, children, className, onExpand }: PanelProps) {
  const id = useId();
  const t = useTranslate();
  const expandRef = useRef<HTMLButtonElement>(null);

  const onClick = onExpand
    ? (e: MouseEvent<HTMLElement>) => {
        if ((e.target as HTMLElement).closest("button, a, input")) return;
        // Focus the expand control first so a modal can restore focus to this widget on close.
        expandRef.current?.focus({ preventScroll: true });
        onExpand();
      }
    : undefined;

  return (
    <section
      className={`os-panel ${onExpand ? "os-panel--expandable" : ""} ${className ?? ""}`}
      aria-labelledby={id}
      onClick={onClick}
    >
      <div className="os-panel__head">
        <h2 id={id} className="os-panel__title">
          {title}
        </h2>
        {onExpand && (
          <Button
            ref={expandRef}
            className="os-panel__expand"
            aria-label={t("os.action.expand", { name: title })}
            onPress={onExpand}
          >
            <Icon name="expand" size={20} strokeWidth={1.6} />
          </Button>
        )}
      </div>
      <div className="os-panel__body">{children}</div>
    </section>
  );
}

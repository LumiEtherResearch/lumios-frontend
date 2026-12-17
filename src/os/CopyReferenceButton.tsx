import { Button } from "react-aria-components";
import { useTranslate } from "@refinedev/core";
import { Icon } from "./icons/Icon";
import { buildReferenceLine, copyText, formatReference, type ObjectRef } from "./reference";
import { showToast } from "./toast-queue";

type CopyReferenceButtonProps = {
  reference: ObjectRef;
  /** Summary parts appended after the [type:id] reference. */
  summary: string[];
  size?: "sm" | "md";
  className?: string;
};

/** Icon button that copies an object's "[type:id] summary" line for pasting into chat. */
export function CopyReferenceButton({ reference, summary, size = "sm", className }: CopyReferenceButtonProps) {
  const t = useTranslate();
  const ref = formatReference(reference);
  const label = t("reference.copy", { ref });
  return (
    <Button
      className={`os-copyref os-copyref--${size} ${className ?? ""}`}
      aria-label={label}
      onPress={async () => {
        const ok = await copyText(buildReferenceLine(reference, summary));
        showToast(ok ? t("reference.copied", { ref }) : t("reference.copyFailed"), ok ? "success" : "critical");
      }}
    >
      <Icon name="copy" size={size === "md" ? 26 : 19} strokeWidth={1.6} />
      <span className="os-copyref__tip" aria-hidden="true">
        {t("reference.copyShort")}
      </span>
    </Button>
  );
}

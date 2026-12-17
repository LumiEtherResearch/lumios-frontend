import {
  Button,
  Text,
  UNSTABLE_Toast as Toast,
  UNSTABLE_ToastContent as ToastContent,
  UNSTABLE_ToastRegion as ToastRegion,
} from "react-aria-components";
import { useTranslate } from "@refinedev/core";
import { Icon } from "./icons/Icon";
import { toastQueue } from "./toast-queue";

/** Renders queued toasts; mount once near the app root. */
export function OsToastRegion() {
  const t = useTranslate();
  return (
    <ToastRegion queue={toastQueue} className="os-toasts" aria-label={t("os.toast.region")}>
      {({ toast }) => (
        <Toast toast={toast} className="os-toast">
          <Icon
            name={toast.content.tone === "critical" ? "close" : "check"}
            size={22}
            strokeWidth={2}
            className={`os-toast__icon tone-text--${toast.content.tone}`}
          />
          <ToastContent className="os-toast__content">
            <Text slot="title" className="os-toast__text">
              {toast.content.message}
            </Text>
          </ToastContent>
          <Button slot="close" className="os-toast__close" aria-label={t("os.toast.dismiss")}>
            <Icon name="close" size={16} strokeWidth={1.8} />
          </Button>
        </Toast>
      )}
    </ToastRegion>
  );
}

import { useEffect, useId, useState } from "react";
import { Button, Dialog, Heading, Modal, ModalOverlay } from "react-aria-components";
import { Icon } from "../icons/Icon";
import { KpiCard } from "../KpiCard";
import { getObjectLayerConfig, resolveFocusTarget } from "./config";
import { WidgetContent } from "./widgets";
import { useWidgetFormat } from "./useWidgetFormat";
import type { ObjectData } from "./types";
import "./object-focus.css";

type ObjectFocusViewProps = {
  objectType: string;
  objectId: string;
  /** A widget id from object-layers.json, or "kpi-<kpiId>" for a single KPI card. */
  widgetId: string;
  data: ObjectData;
  onClose: () => void;
};

/**
 * Level 3 — Object Focus View. One widget from the Object Detail Layer, enlarged in a
 * centred modal over the (dimmed) Level 2 layer. No tabs.
 */
export function ObjectFocusView({ objectType, objectId, widgetId, data, onClose }: ObjectFocusViewProps) {
  const { t, nf } = useWidgetFormat();
  const titleId = useId();
  // Open one frame after mount: on a direct load/refresh the Level 2 layer mounts in the same
  // render, and its focus scope would otherwise take focus away from this dialog.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const target = resolveFocusTarget(getObjectLayerConfig(objectType), data, widgetId);
  if (!target) return null;

  const title = target.kind === "kpi" ? t(target.kpi.labelKey) : t(target.widget.titleKey);
  const kind = target.kind === "kpi" ? "kpi" : target.widget.type;

  return (
    <ModalOverlay
      isOpen={ready}
      isDismissable
      onOpenChange={(open) => !open && onClose()}
      className="odf-overlay"
      data-object-type={objectType}
      data-object-id={objectId}
    >
      <Modal className="odf-modal">
        <Dialog className="odf" aria-labelledby={titleId}>
          <div className="odf__inner">
            <header className="odf__header">
              <span className="odf__icon" aria-hidden="true">
                <Icon name="zoom" size={50} strokeWidth={1.5} />
              </span>
              <div className="odf__titles">
                <Heading slot="title" id={titleId} className="odf__title">
                  {title}
                </Heading>
                <p className="odf__subtitle">{t("objectFocus.subtitle")}</p>
              </div>
              <Button className="odf__close" aria-label={t("objectFocus.close")} onPress={onClose}>
                <Icon name="close" size={38} strokeWidth={2} />
              </Button>
            </header>
            <div className={`odf__body odf__body--${kind}`}>
              {target.kind === "kpi" ? (
                <KpiCard
                  className="odf-kpi"
                  label={t(target.kpi.labelKey)}
                  value={nf.format(target.kpi.value)}
                  icon={target.kpi.icon}
                  tone={target.kpi.tone}
                />
              ) : (
                <WidgetContent widget={target.widget} data={data} size="focus" scope={`${objectType}/${objectId}`} />
              )}
            </div>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}

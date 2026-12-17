import { useEffect, useId } from "react";
import { Button, Dialog, Heading, Modal, ModalOverlay, Tab, TabList, TabPanel, Tabs } from "react-aria-components";
import { Icon } from "../icons/Icon";
import { PlaceholderWorkspace } from "../PlaceholderWorkspace";
import { CopyReferenceButton } from "../CopyReferenceButton";
import { summarize } from "../reference";
import { useObjectNav } from "../object-nav";
import { recordRecentObject } from "../recent-objects";
import { getObjectLayerConfig, objectTitle } from "./config";
import { WidgetLayout } from "./widgets";
import { useWidgetFormat } from "./useWidgetFormat";
import type { ObjectData } from "./types";
import "./object-layer.css";

type ObjectDetailLayerProps = {
  objectType: string;
  objectId: string;
  data: ObjectData;
  onClose: () => void;
  /** Called when a widget's expand control is used (Level 3 — Object Focus View). */
  onExpandWidget?: (widgetId: string, ctx: { objectType: string; objectId: string }) => void;
  /** "layer" (default): full-screen modal over the workspace. "embedded": the same view as a workspace tab's content. */
  variant?: "layer" | "embedded";
};

/**
 * Level 2 — Object Detail Layer. A full-screen modal layer whose tabs and widgets
 * come from src/definitions/object-layers.json for the given object type.
 */
export function ObjectDetailLayer({
  objectType,
  objectId,
  data,
  onClose,
  onExpandWidget,
  variant = "layer",
}: ObjectDetailLayerProps) {
  const { t, locale } = useWidgetFormat();
  const titleId = useId();
  const config = getObjectLayerConfig(objectType);
  const nav = useObjectNav();
  const title = objectTitle(data, t);
  const href = nav?.href(objectType, objectId);

  // Remember this object for the start menu's "Recent" list.
  useEffect(() => {
    if (config && href) recordRecentObject({ type: objectType, id: objectId, title, href });
  }, [config, objectType, objectId, title, href]);

  if (!config) return null;

  const attributes = (data.attributes ?? {}) as Record<string, string>;
  const reference = config.reference && {
    type: config.reference.objectType ?? objectType,
    id: (config.reference.idField && attributes[config.reference.idField]) || objectId,
  };

  const content = (
    <>
      <header className="odl__header">
        <span className="odl__icon" aria-hidden="true">
          <Icon name={config.icon} size={42} strokeWidth={1.4} />
        </span>
        <span className="odl__sep" aria-hidden="true" />
        <div className="odl__titles">
          <Heading
            slot={variant === "layer" ? "title" : undefined}
            level={variant === "embedded" ? 2 : undefined}
            id={titleId}
            className="odl__title"
          >
            {title}
          </Heading>
          <p className="odl__subtitle">{t(config.subtitleKey)}</p>
        </div>
        {reference && config.reference && (
          <CopyReferenceButton
            size="md"
            className="odl__copyref"
            reference={reference}
            summary={summarize(attributes, config.reference.summary, t, locale)}
          />
        )}
        {variant === "layer" && (
          <Button className="odl__close" onPress={onClose}>
            <Icon name="close-layer" size={40} strokeWidth={1.5} />
            <span>{t("objectLayer.close")}</span>
          </Button>
        )}
      </header>

      <Tabs className="odl__tabs" defaultSelectedKey={config.tabs[0]?.id}>
        <TabList aria-label={t("objectLayer.tabs.label")} className="odl__tablist" items={config.tabs}>
          {(tab) => (
            <Tab id={tab.id} className="os-tab odl__tab">
              <Icon name={tab.icon} size={30} strokeWidth={1.4} />
              <span>{t(tab.labelKey)}</span>
            </Tab>
          )}
        </TabList>
        {config.tabs.map((tab) => (
          <TabPanel key={tab.id} id={tab.id} className="odl__content">
            {config.layouts[tab.id] ? (
              <WidgetLayout
                rows={config.layouts[tab.id]}
                data={data}
                scope={`${objectType}/${objectId}`}
                onExpandWidget={onExpandWidget && ((id) => onExpandWidget(id, { objectType, objectId }))}
              />
            ) : (
              <PlaceholderWorkspace />
            )}
          </TabPanel>
        ))}
      </Tabs>
    </>
  );

  if (variant === "embedded") {
    return (
      <section className="odl odl--embedded" aria-labelledby={titleId} data-object-type={objectType} data-object-id={objectId}>
        {content}
      </section>
    );
  }

  return (
    <ModalOverlay
      isOpen
      isDismissable={false}
      onOpenChange={(open) => !open && onClose()}
      className="odl-overlay"
      data-object-type={objectType}
      data-object-id={objectId}
    >
      <Modal className="odl-modal">
        <Dialog className="odl" aria-labelledby={titleId}>
          {content}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}

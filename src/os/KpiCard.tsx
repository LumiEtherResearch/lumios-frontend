import { Button, Link, type LinkProps } from "react-aria-components";
import { Icon, type IconName } from "./icons/Icon";
import type { Tone } from "./tones";

type KpiCardProps = {
  label: string;
  value: string;
  icon: IconName;
  tone?: Tone;
  /** Makes the whole card a link (e.g. to open the object's detail layer). */
  href?: string;
  routerOptions?: LinkProps["routerOptions"];
  /** Makes the whole card a button (e.g. to open it in the focus view). */
  onPress?: () => void;
  className?: string;
};

export function KpiCard({ label, value, icon, tone = "neutral", href, routerOptions, onPress, className }: KpiCardProps) {
  const interactive = Boolean(href || onPress);
  // Headings are not allowed inside links/buttons, so interactive cards use spans.
  const Label = interactive ? "span" : "h3";
  const Value = interactive ? "span" : "p";
  const body = (
    <>
      <span className="os-kpi__text">
        <Label className="os-kpi__label">{label}</Label>
        <Value className={`os-kpi__value tone-text--${tone}`}>{value}</Value>
      </span>
      <span className="os-kpi__tile" aria-hidden="true">
        <Icon name={icon} size={28} strokeWidth={1.5} />
      </span>
    </>
  );
  const cls = `os-kpi ${interactive ? "os-kpi--link" : ""} ${className ?? ""}`;
  if (href) {
    return (
      <Link href={href} routerOptions={routerOptions} className={cls}>
        {body}
      </Link>
    );
  }
  if (onPress) {
    return (
      <Button onPress={onPress} className={cls}>
        {body}
      </Button>
    );
  }
  return <article className={cls}>{body}</article>;
}

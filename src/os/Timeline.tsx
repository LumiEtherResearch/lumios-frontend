import { Icon, type IconName } from "./icons/Icon";
import type { Tone } from "./tones";

export type TimelineItem = { id: string; icon: IconName; tone: Tone; title: string; detail?: string; time: string };

/** Vertical timeline, newest first in the order given. */
export function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="os-timeline">
      {items.map((item) => (
        <li key={item.id} className="os-timeline__item">
          <span className="os-timeline__marker" aria-hidden="true">
            <Icon name={item.icon} size={20} strokeWidth={1.8} className={`tone-text--${item.tone}`} />
          </span>
          <div className="os-timeline__body">
            <p className="os-timeline__title">{item.title}</p>
            {item.detail && <p className="os-timeline__detail">{item.detail}</p>}
          </div>
          <time className="os-timeline__time">{item.time}</time>
        </li>
      ))}
    </ol>
  );
}

import {
  Button,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  SearchField,
  Select,
  SelectValue,
} from "react-aria-components";
import { Icon } from "./icons/Icon";

export type FilterOption = { id: string; label: string };
export type Filter = {
  id: string;
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
};

type FilterBarProps = {
  search?: { label: string; placeholder: string; value: string; onChange: (v: string) => void };
  filters: Filter[];
  /** e.g. "Showing 8 of 12" */
  status?: string;
};

/** Search box + dropdown filters shown above a table. */
export function FilterBar({ search, filters, status }: FilterBarProps) {
  return (
    <div className="os-filterbar">
      {search && (
        <SearchField className="os-search" value={search.value} onChange={search.onChange} aria-label={search.label}>
          <Icon name="search" size={20} strokeWidth={1.7} className="os-search__icon" />
          <Input className="os-search__input" placeholder={search.placeholder} />
          <Button className="os-search__clear">
            <Icon name="close" size={16} strokeWidth={1.8} />
          </Button>
        </SearchField>
      )}
      {filters.map((f) => (
        <Select
          key={f.id}
          className="os-select"
          selectedKey={f.value}
          onSelectionChange={(key) => key !== null && f.onChange(String(key))}
        >
          <Label className="visually-hidden">{f.label}</Label>
          <Button className="os-select__button">
            <SelectValue className="os-select__value" />
            <Icon name="chevron-down" size={18} strokeWidth={1.8} />
          </Button>
          <Popover className="os-menu-popover os-select__popover" placement="bottom start">
            <ListBox className="os-menu" items={f.options}>
              {(o) => (
                <ListBoxItem id={o.id} className="os-menu__item" textValue={o.label}>
                  {({ isSelected }) => (
                    <>
                      <span>{o.label}</span>
                      {isSelected && <Icon name="check" size={18} className="os-menu__check" />}
                    </>
                  )}
                </ListBoxItem>
              )}
            </ListBox>
          </Popover>
        </Select>
      ))}
      {status && (
        <p className="os-filterbar__status" role="status">
          {status}
        </p>
      )}
    </div>
  );
}

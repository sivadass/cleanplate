import React, { useEffect, useRef } from "react";
import Button from "../button";
import type { ButtonMargin, ButtonProps, ButtonSize } from "../button";
import Dropdown from "../dropdown";
import type { DropdownPlacement } from "../dropdown";
import Icon from "../icon";
import type { MaterialIconName } from "../icon/material-icon-names";
import styles from "./SplitButton.module.scss";
import utilStyles from "../../styles/utils.module.scss";
import { getSpacingClass } from "../../utils/common";
import getClassNames from "../../utils/get-class-names";

export interface SplitButtonItem {
  /** Unique id, passed to `onMenuSelect` */
  key: string;
  label: string;
  icon?: MaterialIconName;
}

export type SplitButtonSize = ButtonSize;

export type SplitButtonMargin = ButtonMargin;

export interface SplitButtonProps
  extends Omit<
    ButtonProps,
    "variant" | "suffixIcon" | "margin" | "className" | "disabled"
  > {
  /** Secondary actions listed in the menu */
  items: SplitButtonItem[];
  /** Called with the `key` of the chosen menu item */
  onMenuSelect: (key: string) => void;
  /** Accessible name of the menu toggle */
  toggleLabel?: string;
  /** Preferred placement of the menu, relative to the toggle */
  menuPlacement?: DropdownPlacement;
  /** Spacing suffix(s) for outer margin; component adds m- prefix */
  margin?: SplitButtonMargin;
  /** Additional class names for the root element */
  className?: string;
  /** Inline styles for the root element */
  style?: React.CSSProperties;
}

/** Dropdown panel. Receives onClose and className from Dropdown's clone. */
const SplitButtonMenu: React.FC<{
  items: SplitButtonItem[];
  /** True while the SplitButton is disabled or loading */
  isInactive: boolean;
  onSelect: (key: string) => void;
  focusToggle: () => void;
  onClose?: () => void;
  className?: string;
}> = ({ items, isInactive, onSelect, focusToggle, onClose, className }) => {
  const menuRef = useRef<HTMLDivElement>(null);
  // Dropdown keeps the panel clickable while it fades out.
  const isDone = useRef(false);

  const getItems = () =>
    Array.from(menuRef.current?.querySelectorAll("button") ?? []);

  useEffect(() => {
    // preventScroll: the panel is not positioned yet on the first frame.
    getItems()[0]?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (isInactive) onClose?.();
    // onClose is a new function on every Dropdown render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInactive]);

  const select = (key: string) => {
    if (isDone.current || isInactive) return;
    isDone.current = true;
    onClose?.();
    // Focus first, so an action that opens a dialog can take it over.
    focusToggle();
    onSelect(key);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      // Dropdown closes the menu; keep focus from falling back to <body>.
      focusToggle();
      return;
    }
    if (e.key === "Tab") {
      // Not prevented, so focus moves on from the toggle.
      focusToggle();
      onClose?.();
      return;
    }
    const buttons = getItems();
    const current = buttons.indexOf(e.target as HTMLButtonElement);
    const targets: Record<string, number> = {
      ArrowDown: current + 1,
      ArrowUp: current - 1,
      Home: 0,
      End: buttons.length - 1,
    };
    if (!(e.key in targets)) return;
    e.preventDefault();
    buttons[(targets[e.key] + buttons.length) % buttons.length]?.focus();
  };

  return (
    <div
      ref={menuRef}
      className={getClassNames(styles["cp-split-button__menu"], className)}
      onKeyDown={handleKeyDown}
    >
      {items.map(({ key, label, icon }) => (
        <button
          key={key}
          type="button"
          role="menuitem"
          tabIndex={-1}
          className={styles["cp-split-button__menu-item"]}
          onClick={() => select(key)}
        >
          {icon && (
            <Icon
              name={icon}
              className={styles["cp-split-button__menu-icon"]}
              aria-hidden={true}
            />
          )}
          {label}
        </button>
      ))}
    </div>
  );
};

const SplitButton = React.forwardRef<HTMLButtonElement, SplitButtonProps>(
  function SplitButton(
    {
      items,
      onMenuSelect,
      toggleLabel = "More options",
      menuPlacement = "bottom-end",
      margin = "0",
      className = "",
      style,
      size = "medium",
      isDisabled = false,
      isLoading = false,
      isFluid = false,
      ...actionProps
    },
    ref,
  ) {
    const isInactive = isDisabled || isLoading;
    // `isDisabled` covers both buttons; a native `disabled` would reach only one.
    const { disabled: _disabled, ...buttonProps } = actionProps as ButtonProps;
    const rootRef = useRef<HTMLDivElement>(null);

    const focusToggle = () => {
      rootRef.current
        ?.querySelector<HTMLButtonElement>(`.${styles["cp-split-button__toggle"]}`)
        ?.focus();
    };

    return (
      <div
        ref={rootRef}
        role="group"
        style={style}
        className={getClassNames(
          styles["cp-split-button"],
          styles[`cp-split-button--${size}`],
          { [styles["cp-split-button--fluid"]]: isFluid },
          getSpacingClass(margin, utilStyles, "cp-m"),
          className,
        )}
      >
        <Button
          {...buttonProps}
          ref={ref}
          size={size}
          isDisabled={isDisabled}
          isLoading={isLoading}
          className={styles["cp-split-button__action"]}
        />
        <Dropdown
          className={styles["cp-split-button__dropdown"]}
          placement={menuPlacement}
          renderTrigger={({ triggerProps, isOpen }) => (
            <Button
              ref={triggerProps.ref as React.Ref<HTMLButtonElement>}
              size={size}
              isDisabled={isInactive}
              className={styles["cp-split-button__toggle"]}
              onClick={triggerProps.onClick}
              aria-label={toggleLabel}
              aria-expanded={isOpen}
              aria-haspopup="true"
            >
              <Icon
                name={isOpen ? "keyboard_arrow_up" : "keyboard_arrow_down"}
                className={styles["cp-split-button__chevron"]}
                aria-hidden={true}
              />
            </Button>
          )}
          content={
            <SplitButtonMenu
              items={items}
              isInactive={isInactive}
              onSelect={onMenuSelect}
              focusToggle={focusToggle}
            />
          }
        />
      </div>
    );
  },
);

SplitButton.displayName = "SplitButton";

export default SplitButton;

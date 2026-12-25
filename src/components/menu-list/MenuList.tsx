import React, { useEffect, useId, useRef } from "react";
import Icon from "../icon";
import styles from "./MenuList.module.scss";
import { SPACING_OPTIONS } from "../../constants/common";
import { getSpacingClass } from "../../utils/common";
import { useCollapsedGroups } from "../../utils/use-collapsed-groups";
import getClassNames from "../../utils/get-class-names";
import utilStyles from "../../styles/utils.module.scss";
import Typography from "../typography";
import { usePrototypeAttributes } from "../../prototype/CleanPlatePrototypeAttributes";
import { emitDataCp } from "../../prototype/emit-data-cp";
import type { MaterialIconName } from "../icon/material-icon-names";

export type SpacingOption = (typeof SPACING_OPTIONS)[number];

export type MenuListSize = "small" | "medium" | "large";

export type MenuListVariant = "light" | "dark";

export type MenuListDirection = "horizontal" | "vertical";

export type MenuListMargin = string | SpacingOption[];

export interface MenuListItem {
  label: string;
  value: string;
  icon?: MaterialIconName;
}

export interface MenuListGroup {
  /**
   * Stable id for the group, used for collapse state and `onGroupToggle`.
   * Falls back to the group's index; set it when groups can be reordered.
   */
  id?: string;
  /** Heading rendered above the group's items. Omit for an unlabeled group. */
  label?: string;
  /** Items in this group. */
  items: MenuListItem[];
  /**
   * When true, the group label becomes a toggle button that expands and
   * collapses the group's items. Requires `label`.
   */
  collapsible?: boolean;
  /**
   * Initial collapsed state for a collapsible group. A group that holds
   * `activeItem` starts expanded, and expands when `activeItem` moves into it.
   */
  defaultCollapsed?: boolean;
}

export interface MenuListProps {
  /**
   * List of menu items; each has label, value, and optional icon.
   * Also used as a **tab bar** (tabs): set `direction="horizontal"`, control `activeItem`,
   * and render panel content in the parent. CleanPlate has no separate `Tabs` component.
   * Ignored when `groups` is provided.
   */
  items?: MenuListItem[];
  /**
   * Grouped menu items with optional labels and expand/collapse. Takes
   * precedence over `items`. Best suited to `direction="vertical"`.
   */
  groups?: MenuListGroup[];
  /** Value of the currently active item (matches item.value) */
  activeItem?: string;
  /** Size of menu items */
  size?: MenuListSize;
  /** Visual variant (light, dark) */
  variant?: MenuListVariant;
  /** Layout direction of the list */
  direction?: MenuListDirection;
  /**
   * Item entrance animation and expand/collapse transitions. Set `false` to
   * render items statically. Always off under `prefers-reduced-motion`.
   */
  animated?: boolean;
  /** Spacing suffix(s) for outer margin; component adds m- prefix */
  margin?: MenuListMargin;
  /** Additional class names for the root element */
  className?: string;
  /** Called when a menu item is clicked; receives the clicked item */
  onMenuClick?: (item: MenuListItem) => void;
  /**
   * Controlled collapse state, keyed by group id. Groups missing from the map
   * fall back to `defaultCollapsed`. Pair with `onGroupToggle` to update it.
   */
  collapsedGroups?: Record<string, boolean>;
  /** Called when a collapsible group is toggled; receives the group id and its new collapsed state */
  onGroupToggle?: (groupId: string, collapsed: boolean) => void;
}

const getGroupId = (group: MenuListGroup, index: number): string =>
  group.id ?? String(index);

const groupHas = (group: MenuListGroup, value?: string): boolean =>
  value !== undefined && group.items.some((item) => item.value === value);

/** Entrance stagger step and cap, so long menus don't trail for seconds. */
const STAGGER_MS = 100;
const STAGGER_MAX_STEPS = 8;

const MenuList: React.FC<MenuListProps> = ({
  items,
  groups,
  activeItem,
  size,
  variant,
  margin,
  className = "",
  direction = "horizontal",
  animated = true,
  onMenuClick,
  collapsedGroups: controlledCollapsed,
  onGroupToggle,
}) => {
  const prototypeEnabled = usePrototypeAttributes();
  const dataCp = emitDataCp(
    prototypeEnabled,
    "MenuList",
    { items, activeItem, size, variant, margin, direction, animated },
    {
      activeItem: undefined,
      size: undefined,
      variant: undefined,
      margin: undefined,
      direction: "horizontal",
      animated: true,
    },
  );
  const baseId = useId();
  const [collapsedState, setGroupCollapsed] = useCollapsedGroups(
    controlledCollapsed,
    onGroupToggle,
  );
  // The active item at mount decides which group starts open; later moves are
  // handled by the effect below so a group the user left doesn't snap shut.
  const initialActiveItem = useRef(activeItem).current;

  const isGroupCollapsed = (group: MenuListGroup, index: number): boolean => {
    if (!group.collapsible || !group.label) return false;
    const stored = collapsedState[getGroupId(group, index)];
    if (stored !== undefined) return stored;
    return !!group.defaultCollapsed && !groupHas(group, initialActiveItem);
  };

  // Keep the active item visible: expand its group when `activeItem` moves
  // into it, or when that group first appears (e.g. groups loaded later).
  const prevActiveItem = useRef(activeItem);
  const seenGroups = useRef<Set<string>>(new Set());
  useEffect(() => {
    const activeChanged = prevActiveItem.current !== activeItem;
    prevActiveItem.current = activeItem;
    groups?.forEach((group, index) => {
      const groupId = getGroupId(group, index);
      const isNew = !seenGroups.current.has(groupId);
      seenGroups.current.add(groupId);
      if (
        (activeChanged || isNew) &&
        groupHas(group, activeItem) &&
        isGroupCollapsed(group, index)
      ) {
        setGroupCollapsed(groupId, false);
      }
    });
    // Only re-run on navigation or a changed set of groups, not on toggles.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeItem, groups]);

  const marginClass = getSpacingClass(margin, utilStyles, "cp-m");

  const menuListClassNames = getClassNames(
    styles["cp-menu-list"] || "cp-menu-list",
    size && styles[size],
    variant && styles[variant],
    !animated && styles["cp-menu-list--static"],
    marginClass,
    className
  );

  const handleMenuClick = (e: React.MouseEvent<HTMLAnchorElement>, menuItem: MenuListItem) => {
    e.preventDefault();
    onMenuClick?.(menuItem);
  };

  // Stagger runs across visible groups so the entrance reads as one sequence;
  // collapsed groups don't take slots.
  let staggerIndex = 0;

  const renderItems = (list: MenuListItem[], isHidden = false) => (
    <ul className={styles[`cp-menu-list--${direction}`]}>
      {list.map((item) => {
        const isActive = item.value === activeItem;
        const delay = isHidden
          ? 0
          : Math.min(staggerIndex++, STAGGER_MAX_STEPS) * STAGGER_MS;
        return (
          <li
            key={item.value}
            className={
              isActive ? styles["cp-menu-list-item--active"] : undefined
            }
            style={animated ? { animationDelay: `${delay}ms` } : undefined}
          >
            <a
              href={item.value}
              aria-current={isActive ? "page" : undefined}
              onClick={(e) => handleMenuClick(e, item)}
            >
              {item?.icon && (
                <Icon
                  className={styles["cp-menu-list-item-icon"]}
                  name={item.icon}
                />
              )}
              <Typography
                variant="span"
                className={styles["cp-menu-list-item-label"]}
              >
                {item.label}
              </Typography>
            </a>
          </li>
        );
      })}
    </ul>
  );

  const renderGroup = (group: MenuListGroup, index: number) => {
    const groupId = getGroupId(group, index);
    const isCollapsible = !!group.collapsible && !!group.label;
    const isCollapsed = isGroupCollapsed(group, index);
    const labelId = `${baseId}-group-${index}-label`;
    const listId = `${baseId}-group-${index}-list`;

    return (
      <div
        key={groupId}
        className={getClassNames(
          styles["cp-menu-list-group"],
          isCollapsed &&
            styles["cp-menu-list-group--collapsed"],
        )}
        role="group"
        aria-labelledby={group.label ? labelId : undefined}
      >
        {group.label &&
          (isCollapsible ? (
            <button
              type="button"
              className={getClassNames(
                styles["cp-menu-list-group-label"],
                styles["cp-menu-list-group-toggle"],
              )}
              aria-expanded={!isCollapsed}
              aria-controls={listId}
              onClick={() => setGroupCollapsed(groupId, !isCollapsed)}
            >
              <span id={labelId}>
                {group.label}
              </span>
              <Icon
                className={styles["cp-menu-list-group-chevron"]}
                name="expand_more"
                aria-hidden
              />
            </button>
          ) : (
            <Typography
              variant="span"
              id={labelId}
              className={styles["cp-menu-list-group-label"]}
            >
              {group.label}
            </Typography>
          ))}
        <div
          className={styles["cp-menu-list-group-body"]}
          id={isCollapsible ? listId : undefined}
        >
          <div className={styles["cp-menu-list-group-body-inner"]}>
            {renderItems(group.items, isCollapsed)}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div {...dataCp} className={menuListClassNames}>
      {groups?.length ? (
        <div
          className={getClassNames(
            styles["cp-menu-list-wrapper"],
            styles["cp-menu-list-groups"],
            styles[`cp-menu-list-groups--${direction}`],
          )}
        >
          {groups.map(renderGroup)}
        </div>
      ) : (
        <div className={styles["cp-menu-list-wrapper"]}>
          {renderItems(items ?? [])}
        </div>
      )}
    </div>
  );
};

MenuList.displayName = "MenuList";

export default MenuList;

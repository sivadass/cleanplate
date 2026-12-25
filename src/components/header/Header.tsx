import React, { useState } from "react";
import {
  FloatingFocusManager,
  FloatingOverlay,
  FloatingPortal,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
  useTransitionStyles,
} from "@floating-ui/react";
import Icon from "../icon";
import styles from "./Header.module.scss";
import { SPACING_OPTIONS } from "../../constants/common";
import { getSpacingClass } from "../../utils/common";
import getClassNames from "../../utils/get-class-names";
import utilStyles from "../../styles/utils.module.scss";
import { usePrototypeAttributes } from "../../prototype/CleanPlatePrototypeAttributes";
import { emitDataCp } from "../../prototype/emit-data-cp";
import Button from "../button";
import MenuList from "../menu-list";
import type { MenuListItem } from "../menu-list";

export type SpacingOption = (typeof SPACING_OPTIONS)[number];

export type HeaderSize = "small" | "medium" | "large";

export type HeaderVariant = "light" | "dark";

export type HeaderMargin = string | SpacingOption[];

const BACKDROP_TRANSITION_CONFIG = {
  duration: {
    open: 220,
    close: 180,
  },
  initial: {
    opacity: 0,
  },
  open: {
    opacity: 1,
  },
  close: {
    opacity: 0,
  },
};

const DRAWER_TRANSITION_CONFIG = {
  duration: {
    open: 260,
    close: 220,
  },
  initial: {
    opacity: 0,
    transform: "translateX(-100%)",
  },
  open: {
    opacity: 1,
    transform: "translateX(0)",
  },
  close: {
    opacity: 0.98,
    transform: "translateX(-100%)",
  },
  common: {
    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
};

export interface HeaderProps {
  /** URL for the logo image (shown when headerLeft is not provided) */
  logoUrl?: string;
  /**
   * Called when the logo is clicked. When provided, the `logoUrl` image is
   * rendered inside a button. Has no effect when `headerLeft` replaces the logo.
   */
  onLogoClick?: () => void;
  /** Value of the currently active menu item */
  activeMenuItem?: string;
  /** Called when a menu item is clicked */
  onMenuItemClick?: (item: MenuListItem) => void;
  /** Additional class names for the root element */
  className?: string;
  /** Custom content for the left area (replaces logo when provided) */
  headerLeft?: React.ReactNode;
  /** Custom content for the right area */
  headerRight?: React.ReactNode;
  /** Custom content for the center area (replaces MenuList when provided) */
  headerCenter?: React.ReactNode;
  /**
   * When true (default), renders `menuItems` as the center nav on wide viewports.
   * Set false when primary nav lives elsewhere (e.g. AppShell sidebar) while
   * keeping `menuItems` for the mobile hamburger menu.
   */
  showCenterMenu?: boolean;
  /** Menu items for the center/vertical menu */
  menuItems: MenuListItem[];
  /** Size of the header */
  size?: HeaderSize;
  /** Visual variant */
  variant?: HeaderVariant;
  /** Spacing suffix(s) for outer margin; component adds m- prefix */
  margin?: HeaderMargin;
  /**
   * When true, the header sticks to the top of the viewport while the page
   * scrolls (`position: sticky; top: 0`) and gets an opaque background.
   * Sticky only works within the parent element, so the header must be a
   * direct child of the scrolling container. Inside `AppShell`, use
   * `AppShell`'s `stickyHeader` instead.
   */
  sticky?: boolean;
}

const Header: React.FC<HeaderProps> = ({
  logoUrl,
  onLogoClick,
  activeMenuItem,
  onMenuItemClick,
  className = "",
  headerLeft,
  headerRight,
  headerCenter,
  showCenterMenu = true,
  size,
  variant,
  margin,
  menuItems,
  sticky = false,
}) => {
  const prototypeEnabled = usePrototypeAttributes();
  const dataCp = emitDataCp(
    prototypeEnabled,
    "Header",
    {
      logoUrl,
      activeMenuItem,
      showCenterMenu,
      menuItems,
      size,
      variant,
      margin,
      sticky,
    },
    {
      logoUrl: undefined,
      activeMenuItem: undefined,
      showCenterMenu: true,
      size: undefined,
      variant: undefined,
      margin: undefined,
      sticky: false,
    },
  );
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const marginClass = getSpacingClass(margin, utilStyles, "cp-m");
  const { refs, context } = useFloating({
    open: isMobileMenuOpen,
    onOpenChange: setIsMobileMenuOpen,
  });
  const dismiss = useDismiss(context, {
    outsidePressEvent: "pointerdown",
  });
  const role = useRole(context, { role: "dialog" });
  const { getFloatingProps } = useInteractions([dismiss, role]);
  const { isMounted, styles: backdropTransitionStyles } = useTransitionStyles(
    context,
    BACKDROP_TRANSITION_CONFIG
  );
  const { styles: drawerTransitionStyles } = useTransitionStyles(
    context,
    DRAWER_TRANSITION_CONFIG
  );

  const headerClassNames = getClassNames(
    styles["cp-header"],
    size && styles[size],
    variant && styles[variant],
    sticky && styles["cp-header-sticky"],
    marginClass,
    className
  );

  const logo = logoUrl ? (
    <img className={styles["cp-header-logo"]} src={logoUrl} alt="" />
  ) : null;

  const handleOpenMobileMenu = () => {
    setIsMobileMenuOpen(true);
  };

  const handleCloseMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleMenuItem = (menuItem: MenuListItem) => {
    onMenuItemClick?.(menuItem);
    handleCloseMobileMenu();
  };

  return (
    <div {...dataCp} className={headerClassNames}>
      <div className={styles["cp-header-wrapper"]}>
        <div className={styles["cp-header-left"]}>
          <Button
            className={styles["cp-header-mobile-menu-trigger"]}
            variant="icon"
            onClick={handleOpenMobileMenu}
          >
            <Icon name="menu" />
          </Button>
          {headerLeft ? (
            headerLeft
          ) : logo && onLogoClick ? (
            <button
              type="button"
              className={styles["cp-header-logo-button"]}
              onClick={onLogoClick}
              aria-label="Go to home"
            >
              {logo}
            </button>
          ) : (
            logo
          )}
        </div>
        <div className={styles["cp-header-center"]}>
          {headerCenter ??
            (showCenterMenu ? (
              <MenuList
                items={menuItems}
                activeItem={activeMenuItem}
                onMenuClick={handleMenuItem}
              />
            ) : null)}
        </div>
        <div className={styles["cp-header-right"]}>{headerRight}</div>
      </div>
      {isMounted && (
        <FloatingPortal id="cp-header-mobile-menu-root">
          <FloatingOverlay
            className={styles["cp-header-mobile-menu-overlay"]}
            lockScroll
            style={backdropTransitionStyles}
            onClick={handleCloseMobileMenu}
          />
          <FloatingFocusManager context={context} modal returnFocus>
            <div
              ref={refs.setFloating}
              className={styles["cp-header-mobile-menu-drawer"]}
              style={drawerTransitionStyles}
              {...getFloatingProps({
                "aria-label": "Main navigation",
              })}
            >
              <Button
                className={getClassNames(
                  styles["cp-header-mobile-menu-trigger"],
                  styles["cp-header-mobile-menu-close"],
                )}
                variant="icon"
                onClick={handleCloseMobileMenu}
              >
                <Icon name="close" />
              </Button>
              <div className={styles["cp-header-mobile-menu-nav"]}>
                <MenuList
                  direction="vertical"
                  items={menuItems}
                  activeItem={activeMenuItem}
                  onMenuClick={handleMenuItem}
                />
              </div>
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
    </div>
  );
};

Header.displayName = "Header";

export default Header;

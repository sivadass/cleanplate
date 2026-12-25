import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  FloatingFocusManager,
  FloatingOverlay,
  FloatingPortal,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
} from "@floating-ui/react";
import type { VirtualElement } from "@floating-ui/react-dom";
import Header from "../header";
import Footer from "../footer";
import MenuList from "../menu-list";
import { useCollapsedGroups } from "../../utils/use-collapsed-groups";
import type { MenuListGroup, MenuListItem } from "../menu-list";
import type { MenuListSize, MenuListVariant } from "../menu-list";
import type { HeaderProps } from "../header";
import type { FooterProps } from "../footer";
import Button from "../button";
import Icon from "../icon";
import getClassNames from "../../utils/get-class-names";
import { usePrototypeAttributes } from "../../prototype/CleanPlatePrototypeAttributes";
import { emitDataCp } from "../../prototype/emit-data-cp";
import { useMediaQuery } from "../../utils/use-media-query";
import styles from "./AppShell.module.scss";

/** Match `AppShell.module.scss` sidebar breakpoint (max-width: 1024px). */
const APP_SHELL_SIDEBAR_MOBILE_MQ = "(max-width: 1024px)";

/** Sidebar configuration: MenuList as vertical nav. Direction is always "vertical". */
export interface AppShellSidebarConfig {
  /** Menu items for the sidebar navigation. Ignored when `groups` is set. */
  items?: MenuListItem[];
  /** Labeled (optionally collapsible) groups of menu items. Takes precedence over `items`. */
  groups?: MenuListGroup[];
  /** Item entrance animation and collapse transitions. Default `true`. */
  animated?: boolean;
  /**
   * Controlled collapse state, keyed by group id. When omitted, AppShell keeps
   * it so the desktop sidebar and mobile drawer stay in sync.
   */
  collapsedGroups?: Record<string, boolean>;
  /** Called when a collapsible group is toggled */
  onGroupToggle?: (groupId: string, collapsed: boolean) => void;
  /** Value of the currently active item */
  activeItem?: string;
  /** Called when a menu item is clicked */
  onMenuClick?: (item: MenuListItem) => void;
  /** Size of menu items */
  size?: MenuListSize;
  /** Visual variant for the sidebar */
  variant?: MenuListVariant;
}

export interface AppShellProps {
  /** Main content (page area) */
  children: React.ReactNode;
  /** Top bar: pass Header props or custom ReactNode. Omit to hide header. */
  header?: React.ReactNode | HeaderProps;
  /**
   * When true, the header stays pinned to the top of the viewport while the
   * page scrolls. Defaults to `header.sticky` when `header` is `HeaderProps`,
   * otherwise `false`.
   */
  stickyHeader?: boolean;
  /**
   * When true, the sidebar navigation stays in view while the page scrolls,
   * pinned below the header (or at the top when the header is not sticky) and
   * scrolling on its own when taller than the viewport. Defaults to the
   * resolved `stickyHeader` value.
   */
  stickySidebar?: boolean;
  /** Bottom bar: pass Footer props or custom ReactNode. Omit to hide footer. */
  footer?: React.ReactNode | FooterProps;
  /** Sidebar config (MenuList as vertical nav on the left). Omit to hide sidebar. */
  sidebar?: AppShellSidebarConfig;
  /** Width of the sidebar (e.g. "240px", "16rem") */
  sidebarWidth?: string;
  /**
   * When `sidebar` is set, controls the Floating UI drawer on viewports where the
   * sidebar column is hidden (≤1024px).
   * - `true`: show a menu trigger and drawer with the same navigation.
   * - `false`: no drawer (e.g. you use Header’s mobile menu with the same items).
   * - `undefined`: `false` when `header` is `HeaderProps` (mobile menu there);
   *   otherwise `true` when `sidebar` is set.
   */
  mobileSidebarDrawer?: boolean;
  /** Accessible name for the mobile navigation dialog. */
  mobileSidebarDrawerLabel?: string;
  /** Additional class name for the root element */
  className?: string;
  /** Additional class name for the main content wrapper */
  contentClassName?: string;
}

const isHeaderProps = (header: AppShellProps["header"]): header is HeaderProps =>
  typeof header === "object" && header !== null && "menuItems" in header;

const isFooterProps = (footer: AppShellProps["footer"]): footer is FooterProps =>
  typeof footer === "object" && footer !== null && !React.isValidElement(footer);

const leftEdgePositionReference: VirtualElement = {
  getBoundingClientRect() {
    const h = typeof window !== "undefined" ? window.innerHeight : 0;
    return {
      width: 0,
      height: h,
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 0,
      bottom: h,
    };
  },
};

/** Shared vertical `MenuList` for desktop sidebar and mobile drawer. */
function SidebarVerticalMenu({
  config,
  onMenuClick,
  collapsedGroups,
  onGroupToggle,
}: {
  config: AppShellSidebarConfig;
  onMenuClick?: (item: MenuListItem) => void;
  collapsedGroups?: Record<string, boolean>;
  onGroupToggle?: (groupId: string, collapsed: boolean) => void;
}) {
  return (
    <MenuList
      items={config.items}
      groups={config.groups}
      animated={config.animated}
      collapsedGroups={collapsedGroups}
      onGroupToggle={onGroupToggle}
      activeItem={config.activeItem}
      onMenuClick={onMenuClick ?? config.onMenuClick}
      direction="vertical"
      size={config.size}
      variant={config.variant}
      margin="0"
    />
  );
}

const AppShell: React.FC<AppShellProps> = ({
  children,
  header,
  stickyHeader: stickyHeaderProp,
  stickySidebar: stickySidebarProp,
  footer,
  sidebar,
  sidebarWidth = "272px",
  mobileSidebarDrawer: mobileSidebarDrawerProp,
  mobileSidebarDrawerLabel = "Main navigation",
  className = "",
  contentClassName = "",
}) => {
  const headerProps = isHeaderProps(header) ? header : null;
  const prototypeEnabled = usePrototypeAttributes();
  const dataCp = emitDataCp(
    prototypeEnabled,
    "AppShell",
    {
      sidebarWidth,
      // The inner Header renders with sticky={false}, so record a sticky
      // header that came from `header.sticky` here instead.
      stickyHeader:
        stickyHeaderProp ?? (headerProps?.sticky || undefined),
      stickySidebar: stickySidebarProp,
      mobileSidebarDrawer: mobileSidebarDrawerProp,
      mobileSidebarDrawerLabel,
      contentClassName,
    },
    {
      sidebarWidth: "272px",
      stickyHeader: undefined,
      stickySidebar: undefined,
      mobileSidebarDrawer: undefined,
      mobileSidebarDrawerLabel: "Main navigation",
      contentClassName: "",
    },
  );
  const rootClassName = getClassNames(styles["cp-app-shell"], className);
  // Sticky is applied to the wrapper: a sticky Header inside a wrapper of the
  // same height would have no room to stick.
  const stickyHeader = stickyHeaderProp ?? headerProps?.sticky ?? false;
  const stickySidebar = stickySidebarProp ?? stickyHeader;
  const headerWrapperRef = useRef<HTMLDivElement>(null);
  const [stickyHeaderHeight, setStickyHeaderHeight] = useState(0);
  const hasHeader = Boolean(header);

  // The sticky sidebar sits below a sticky header, so track the header's
  // height (it can change with size, wrapping content or breakpoints).
  useLayoutEffect(() => {
    const el = headerWrapperRef.current;
    if (!stickySidebar || !stickyHeader || !el) {
      setStickyHeaderHeight(0);
      return;
    }
    const measure = () => setStickyHeaderHeight(el.offsetHeight);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [stickySidebar, stickyHeader, hasHeader]);
  const renderedHeader: React.ReactNode = headerProps
    ? <Header {...headerProps} sticky={false} />
    : (header as React.ReactNode);

  const headerProvidesMobileNav = headerProps !== null;
  const showMobileSidebarDrawer =
    mobileSidebarDrawerProp ??
    Boolean(sidebar && !headerProvidesMobileNav);

  const isMobileSidebarBreakpoint = useMediaQuery(APP_SHELL_SIDEBAR_MOBILE_MQ);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  // One collapse state for both sidebar MenuLists (desktop + drawer), which
  // also survives the drawer remounting on every open.
  const [sidebarCollapsedGroups, handleSidebarGroupToggle] = useCollapsedGroups(
    sidebar?.collapsedGroups,
    sidebar?.onGroupToggle,
  );
  /** Post-mount open visuals (backdrop fade + drawer slide). */
  const [mobileDrawerEntered, setMobileDrawerEntered] = useState(false);
  /** Keeps the portaled drawer mounted until the close transition finishes. */
  const [mobileDrawerExitAnimating, setMobileDrawerExitAnimating] =
    useState(false);
  const mobileDrawerExitAnimatingRef = useRef(false);
  mobileDrawerExitAnimatingRef.current = mobileDrawerExitAnimating;

  useEffect(() => {
    if (!isMobileSidebarBreakpoint) {
      setMobileDrawerOpen(false);
      setMobileDrawerExitAnimating(false);
      setMobileDrawerEntered(false);
    }
  }, [isMobileSidebarBreakpoint]);

  const drawerEnabled =
    Boolean(sidebar) &&
    showMobileSidebarDrawer &&
    isMobileSidebarBreakpoint;

  const beginCloseMobileDrawer = useCallback(() => {
    if (mobileDrawerOpen) {
      setMobileDrawerExitAnimating(true);
      setMobileDrawerEntered(false);
      setMobileDrawerOpen(false);
    }
  }, [mobileDrawerOpen]);

  const handleDrawerOpenChange = useCallback(
    (next: boolean) => {
      if (!drawerEnabled) return;
      if (next) {
        setMobileDrawerExitAnimating(false);
        setMobileDrawerOpen(true);
        return;
      }
      beginCloseMobileDrawer();
    },
    [drawerEnabled, beginCloseMobileDrawer],
  );

  useLayoutEffect(() => {
    if (!mobileDrawerOpen) {
      if (!mobileDrawerExitAnimating) {
        setMobileDrawerEntered(false);
      }
      return undefined;
    }
    const id = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setMobileDrawerEntered(true));
    });
    return () => window.cancelAnimationFrame(id);
  }, [mobileDrawerOpen, mobileDrawerExitAnimating]);

  const handleMobileDrawerTransitionEnd = useCallback(
    (event: React.TransitionEvent<HTMLDivElement>) => {
      if (event.target !== event.currentTarget) return;
      if (!mobileDrawerExitAnimatingRef.current) return;
      if (event.propertyName !== "transform") return;
      setMobileDrawerExitAnimating(false);
    },
    [],
  );

  const { refs, context, floatingStyles } = useFloating({
    open: drawerEnabled && mobileDrawerOpen,
    onOpenChange: handleDrawerOpenChange,
    placement: "right-start",
    strategy: "fixed",
    transform: false,
  });

  useLayoutEffect(() => {
    if (!drawerEnabled) return;
    refs.setPositionReference(leftEdgePositionReference);
  }, [drawerEnabled, refs]);

  const click = useClick(context, { enabled: drawerEnabled });
  const dismiss = useDismiss(context, {
    enabled: drawerEnabled,
    outsidePressEvent: "pointerdown",
  });
  const role = useRole(context, { role: "dialog" });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    click,
    dismiss,
    role,
  ]);

  const handleMobileMenuClick = useCallback(
    (item: MenuListItem) => {
      sidebar?.onMenuClick?.(item);
      beginCloseMobileDrawer();
    },
    [sidebar, beginCloseMobileDrawer],
  );

  const desktopSidebarMenu = sidebar && (
    <SidebarVerticalMenu
      config={sidebar}
      collapsedGroups={sidebarCollapsedGroups}
      onGroupToggle={handleSidebarGroupToggle}
    />
  );

  const mobileDrawerMounted =
    drawerEnabled && (mobileDrawerOpen || mobileDrawerExitAnimating);

  return (
    <div
      {...dataCp}
      className={rootClassName}
      style={
        stickySidebar
          ? ({
              "--cp-app-shell-sticky-top": `${stickyHeaderHeight}px`,
            } as React.CSSProperties)
          : undefined
      }
    >
      {header !== undefined && (
        <div
          ref={headerWrapperRef}
          className={getClassNames(
            styles["cp-app-shell__header"],
            stickyHeader && styles["cp-app-shell__header--sticky"],
          )}
        >
          {renderedHeader}
        </div>
      )}

      <div className={styles["cp-app-shell__body"]}>
        {sidebar !== undefined && (
          <aside
            className={getClassNames(
              styles["cp-app-shell__sidebar"],
              stickySidebar && styles["cp-app-shell__sidebar--sticky"],
            )}
            style={{ width: sidebarWidth }}
            aria-label="Main navigation"
          >
            {stickySidebar ? (
              <div className={styles["cp-app-shell__sidebar-inner"]}>
                {desktopSidebarMenu}
              </div>
            ) : (
              desktopSidebarMenu
            )}
          </aside>
        )}

        <main
          className={getClassNames(
            styles["cp-app-shell__main"],
            contentClassName,
          )}
        >
          {children}
        </main>
      </div>

      {footer !== undefined && (
        <div className={styles["cp-app-shell__footer"]}>
          {isFooterProps(footer) ? <Footer {...footer} /> : footer}
        </div>
      )}

      {drawerEnabled && (
        <>
          <Button
            ref={refs.setReference}
            type="button"
            variant="icon"
            className={styles["cp-app-shell__mobile-nav-trigger"]}
            aria-label="Open navigation menu"
            {...getReferenceProps()}
          >
            <Icon name="menu" />
          </Button>

          {mobileDrawerMounted && (
            <FloatingPortal id="cp-app-shell-mobile-nav-root">
              <FloatingOverlay
                lockScroll
                className={styles["cp-mobile-nav-overlay"]}
                data-visible={mobileDrawerEntered ? "true" : undefined}
                onClick={beginCloseMobileDrawer}
              />
              <FloatingFocusManager context={context} modal returnFocus>
                <div
                  ref={refs.setFloating}
                  className={getClassNames(
                    styles["cp-mobile-nav-drawer"],
                    mobileDrawerEntered &&
                      styles["cp-mobile-nav-drawer-entered"],
                  )}
                  style={{ ...floatingStyles, width: sidebarWidth }}
                  {...getFloatingProps({
                    onTransitionEnd: handleMobileDrawerTransitionEnd,
                  })}
                  aria-label={mobileSidebarDrawerLabel}
                >
                  <div className={styles["cp-app-shell__mobile-drawer-nav"]}>
                    <Button
                      type="button"
                      variant="icon"
                      className={styles["cp-app-shell__mobile-drawer-close"]}
                      aria-label="Close navigation menu"
                      onClick={beginCloseMobileDrawer}
                    >
                      <Icon name="close" />
                    </Button>
                    <SidebarVerticalMenu
                      config={sidebar}
                      onMenuClick={handleMobileMenuClick}
                      collapsedGroups={sidebarCollapsedGroups}
                      onGroupToggle={handleSidebarGroupToggle}
                    />
                  </div>
                </div>
              </FloatingFocusManager>
            </FloatingPortal>
          )}
        </>
      )}
    </div>
  );
};

AppShell.displayName = "AppShell";

export default AppShell;

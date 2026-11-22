import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  autoUpdate,
  flip,
  FloatingPortal,
  offset,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  type Placement,
} from "@floating-ui/react";
import Icon from "../icon";
import Button from "../button";
import getClassNames from "../../utils/get-class-names";
import { usePrototypeAttributes } from "../../prototype/CleanPlatePrototypeAttributes";
import { emitDataCp } from "../../prototype/emit-data-cp";
import styles from "./FormControls.module.scss";
import {
  DEFAULT_FORM_FIELD_MARGIN,
  getFormFieldMarginClass,
  type FormFieldMargin,
} from "./form-field-margin";
import {
  DEFAULT_FORM_CONTROL_SIZE,
  getFormControlSizeClass,
  type FormControlSize,
} from "./form-control-size";
import { useMediaQuery } from "./date/use-media-query";
import {
  buildTimeColumns,
  formatTimeDisplay,
  formatTimeValue,
  parseTimeValue,
  type TimeParts,
} from "./time/time-utils";

const TIME_PICKER_SHEET_MEDIA = "(max-width: 768px)";
/** Keep in sync with `FormControls.module.scss` (`--cp-select-mobile-sheet-ms`). */
const TIME_PANEL_MOBILE_SHEET_MS = 300;
/** Desktop fade — sync `--cp-select-desktop-panel-ms` (same as Select / Date). */
const TIME_PANEL_DESKTOP_PANEL_MS = 200;

const TIME_MOBILE_SHEET_SURFACE_STYLE: React.CSSProperties = {
  position: "fixed",
  left: 0,
  right: 0,
  bottom: 0,
  top: "auto",
  width: "100%",
  maxWidth: "100vw",
  margin: 0,
  zIndex: "var(--cp-z-picker-panel)",
};

function timeFieldTestId(
  base: string | undefined,
  suffix: string,
): string | undefined {
  return base ? `${base}-${suffix}` : undefined;
}

export interface TimeProps {
  /** Controlled value, 24-hour `"HH:mm"` or `"HH:mm:ss"`. Omit for uncontrolled. */
  value?: string | null;
  /** Uncontrolled starting value when `value` is omitted. */
  defaultValue?: string | null;
  /** Fires on every pick (and clear) with `"HH:mm"` / `"HH:mm:ss"` (when `showSeconds`) or `null`. */
  onChange?: (time: string | null) => void;
  placeholder?: string;
  id?: string;
  name?: string;
  /** 12-hour clock with an AM/PM column. @default false */
  use12Hours?: boolean;
  /** Adds a seconds column and `:ss` to the value. @default false */
  showSeconds?: boolean;
  /** Minute column interval. @default 1 */
  minuteStep?: number;
  /** Second column interval. @default 1 */
  secondStep?: number;
  clearable?: boolean;
  isDisabled?: boolean;
  /** When true, value cannot change and the picker does not open. */
  readOnly?: boolean;
  label?: string;
  error?: string;
  isFluid?: boolean;
  /** Control height: 32 / 44 / 52. @default "medium" */
  size?: FormControlSize;
  /** Spacing suffix for outer margin. @default "b-4" */
  margin?: FormFieldMargin;
  /**
   * Root `data-testid` on the field wrapper. When set, parts also get suffixed ids:
   * `-trigger`, `-clear`, `-panel`, `-input` (hidden `name` field),
   * `-hour-{n}`, `-minute-{n}`, `-second-{n}`, `-meridiem-AM|PM`, `-cancel`, `-done`.
   */
  dataTestId?: string;
  isRequired?: boolean;
  popoverPlacement?: Placement;
  onOpen?: () => void;
  onClose?: () => void;
  className?: string;
}

const TimePicker: React.FC<TimeProps> = ({
  value,
  defaultValue = null,
  onChange,
  placeholder = "Select time",
  id,
  name,
  use12Hours = false,
  showSeconds = false,
  minuteStep = 1,
  secondStep = 1,
  clearable = true,
  isDisabled = false,
  readOnly = false,
  label = "",
  error = "",
  isFluid = false,
  size = DEFAULT_FORM_CONTROL_SIZE,
  margin = DEFAULT_FORM_FIELD_MARGIN,
  dataTestId,
  isRequired = false,
  popoverPlacement = "bottom-start",
  onOpen,
  onClose,
  className = "",
}) => {
  const prototypeEnabled = usePrototypeAttributes();
  const dataCp = emitDataCp(
    prototypeEnabled,
    "FormControls.Time",
    {
      value,
      defaultValue,
      placeholder,
      id,
      name,
      use12Hours,
      showSeconds,
      minuteStep,
      secondStep,
      clearable,
      isDisabled,
      readOnly,
      label,
      error,
      isFluid,
      size,
      margin,
      dataTestId,
      isRequired,
      popoverPlacement,
      className,
    },
    {
      defaultValue: null,
      placeholder: "Select time",
      use12Hours: false,
      showSeconds: false,
      minuteStep: 1,
      secondStep: 1,
      clearable: true,
      isDisabled: false,
      readOnly: false,
      label: "",
      error: "",
      isFluid: false,
      size: DEFAULT_FORM_CONTROL_SIZE,
      margin: DEFAULT_FORM_FIELD_MARGIN,
      isRequired: false,
      popoverPlacement: "bottom-start",
    },
  );
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const labelId = `${fieldId}-label`;
  const errorId = `${fieldId}-error`;
  const triggerId = `${fieldId}-trigger`;
  const panelDomId = `${fieldId}-time-panel`;

  /* ---- value state (controlled / uncontrolled) ---- */
  const isControlled = value !== undefined;
  const [innerValue, setInnerValue] = useState<TimeParts | null>(() =>
    parseTimeValue(defaultValue),
  );
  const committed = isControlled ? parseTimeValue(value) : innerValue;

  const commit = (next: TimeParts | null) => {
    if (!isControlled) setInnerValue(next);
    onChange?.(next ? formatTimeValue(next, showSeconds) : null);
  };

  /* ---- open ---- */
  const [isOpen, setIsOpen] = useState(false);
  const openPanel = () => setIsOpen(true);

  const prevOpenRef = useRef(isOpen);
  useEffect(() => {
    if (isOpen && !prevOpenRef.current) onOpen?.();
    if (!isOpen && prevOpenRef.current) onClose?.();
    prevOpenRef.current = isOpen;
  }, [onOpen, onClose, isOpen]);

  /* ---- panel enter / exit animation (mirrors Date) ---- */
  const isMobileSheetViewport = useMediaQuery(TIME_PICKER_SHEET_MEDIA);
  const isMobileSheetViewportRef = useRef(isMobileSheetViewport);
  isMobileSheetViewportRef.current = isMobileSheetViewport;

  const [panelEntered, setPanelEntered] = useState(false);
  const [panelExitAnimating, setPanelExitAnimating] = useState(false);
  const panelExitAnimatingRef = useRef(false);
  panelExitAnimatingRef.current = panelExitAnimating;

  const closePanel = useCallback((afterClose?: () => void) => {
    setPanelExitAnimating(true);
    setPanelEntered(false);
    setIsOpen(false);
    afterClose?.();
  }, []);

  const floatingMiddleware = useMemo(
    () =>
      isMobileSheetViewport
        ? []
        : [offset(4), flip({ padding: 8 }), shift({ padding: 8 })],
    [isMobileSheetViewport],
  );

  const { refs, floatingStyles, context } = useFloating({
    open: isOpen && !isDisabled && !readOnly,
    placement: isMobileSheetViewport ? "bottom" : popoverPlacement,
    strategy: "fixed",
    transform: !isMobileSheetViewport,
    middleware: floatingMiddleware,
    whileElementsMounted: isMobileSheetViewport ? undefined : autoUpdate,
    onOpenChange(openNext) {
      if (isDisabled || readOnly) return;
      if (openNext) {
        setPanelExitAnimating(false);
        openPanel();
        return;
      }
      if (isOpen) closePanel();
    },
  });

  const panelMounted = isOpen || panelExitAnimating;

  const handlePanelTransitionEnd = useCallback(
    (event: React.TransitionEvent<HTMLDivElement>) => {
      if (event.target !== event.currentTarget) return;
      if (!panelExitAnimatingRef.current) return;
      const mobile = isMobileSheetViewportRef.current;
      if (mobile && event.propertyName !== "transform") return;
      if (!mobile && event.propertyName !== "opacity") return;
      setPanelExitAnimating(false);
    },
    [],
  );

  useLayoutEffect(() => {
    if (!isOpen) {
      if (!panelExitAnimating) setPanelEntered(false);
      return undefined;
    }
    const raf = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setPanelEntered(true));
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isOpen, panelExitAnimating]);

  useEffect(() => {
    if (!isMobileSheetViewport) return undefined;
    if (!(isOpen || panelExitAnimating)) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isMobileSheetViewport, isOpen, panelExitAnimating]);

  useEffect(() => {
    if (!isMobileSheetViewport) setPanelExitAnimating(false);
  }, [isMobileSheetViewport]);

  useEffect(() => {
    if (!panelExitAnimating) return undefined;
    const fallbackMs =
      (isMobileSheetViewport
        ? TIME_PANEL_MOBILE_SHEET_MS
        : TIME_PANEL_DESKTOP_PANEL_MS) + 80;
    const timer = window.setTimeout(
      () => setPanelExitAnimating(false),
      fallbackMs,
    );
    return () => window.clearTimeout(timer);
  }, [panelExitAnimating, isMobileSheetViewport]);

  const click = useClick(context, { enabled: !isDisabled && !readOnly });
  const dismiss = useDismiss(context, {
    ancestorScroll: !isMobileSheetViewport,
    bubbles: false,
    outsidePressEvent: "pointerdown",
  });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    click,
    dismiss,
  ]);

  useEffect(() => {
    if ((!isDisabled && !readOnly) || !isOpen) return;
    closePanel();
  }, [closePanel, isDisabled, readOnly, isOpen]);

  /* ---- columns ---- */
  const columns = useMemo(
    () => buildTimeColumns({ use12Hours, showSeconds, minuteStep, secondStep }),
    [use12Hours, showSeconds, minuteStep, secondStep],
  );

  /** Bring the active row of every column into view when the panel opens. */
  const panelRef = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    if (!isOpen) return;
    panelRef.current
      ?.querySelectorAll<HTMLElement>('[aria-selected="true"]')
      .forEach((el) => {
        const list = el.closest("ul");
        if (list) list.scrollTop = el.offsetTop - list.offsetTop;
      });
    // Only on open — not on every pick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  /** Commits immediately so the trigger updates as soon as a row is picked. */
  const pick = (patch: Partial<TimeParts>) =>
    commit({ h: 0, m: 0, s: 0, ...committed, ...patch });

  const handleClear = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (isDisabled) return;
    if (isOpen) closePanel(() => commit(null));
    else commit(null);
  };

  const handlePanelPointerDown = (event: React.PointerEvent) => {
    const t = event.target as HTMLElement | null;
    if (t?.closest("button, input, textarea, select, a")) return;
    event.preventDefault();
  };

  const floatingSurfaceClass = getClassNames(
    styles["cp-select-field-options"],
    isMobileSheetViewport && styles["cp-select-mobile-sheet"],
    styles["cp-time-picker-floating-shell"],
    isMobileSheetViewport && panelEntered && styles["cp-select-mobile-sheet-entered"],
    !isMobileSheetViewport && styles["cp-select-dropdown-panel"],
    !isMobileSheetViewport &&
      panelEntered &&
      styles["cp-select-dropdown-panel-entered"],
  );

  const displayValue = committed
    ? formatTimeDisplay(committed, { use12Hours, showSeconds })
    : "";

  return (
    <div
      {...dataCp}
      className={getClassNames(
        styles["cp-form-field"],
        getFormControlSizeClass(size, styles),
        {
          [styles["cp-form-field-fluid"]]: isFluid,
          [styles["cp-form-field-disabled"]]: isDisabled,
        },
        getFormFieldMarginClass(margin),
        className,
      )}
      data-testid={dataTestId}
    >
      {label ? (
        <label id={labelId} htmlFor={triggerId} className={styles["cp-form-label"]}>
          {label} {isRequired ? <span aria-hidden="true">*</span> : null}
        </label>
      ) : null}
      <div
        className={styles["cp-select-field"]}
        data-invalid={error ? "true" : undefined}
      >
        <div
          ref={refs.setReference}
          data-testid={timeFieldTestId(dataTestId, "trigger")}
          {...getReferenceProps({
            id: triggerId,
            className: getClassNames(
              styles["cp-select-field-header"],
              isOpen && styles["cp-select-field-header-open"],
            ),
            role: "combobox",
            tabIndex: isDisabled || readOnly ? -1 : 0,
            "aria-expanded": isOpen,
            "aria-controls": isOpen ? panelDomId : undefined,
            "aria-haspopup": "dialog",
            "aria-labelledby": label ? labelId : undefined,
            "aria-disabled": isDisabled || undefined,
            "aria-required": isRequired || undefined,
            "aria-invalid": error ? true : undefined,
            "aria-describedby": error ? errorId : undefined,
            "aria-readonly": readOnly || undefined,
            onKeyDown(event: React.KeyboardEvent<HTMLElement>) {
              if (event.defaultPrevented || isDisabled || readOnly) return;
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                if (!isOpen) openPanel();
              }
              if (isOpen && (event.key === "Escape" || event.key === "Esc")) {
                event.preventDefault();
                closePanel();
              }
            },
          })}
        >
          <div className={styles["cp-select-trigger-main"]}>
            {displayValue ? (
              <span className={styles["cp-select-value"]}>{displayValue}</span>
            ) : (
              <span className={styles["cp-select-placeholder"]}>
                {placeholder}
              </span>
            )}
          </div>
          <div className={styles["cp-select-trigger-actions"]}>
            {clearable && committed && !isDisabled && !readOnly ? (
              <button
                type="button"
                tabIndex={-1}
                className={styles["cp-select-trigger-clear"]}
                aria-label="Clear selection"
                data-testid={timeFieldTestId(dataTestId, "clear")}
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onClick={handleClear}
              >
                <Icon name="close" size="small" color="gray" />
              </button>
            ) : null}
            <Icon
              name="schedule"
              className={styles["cp-select-field-arrow"]}
              aria-hidden
            />
          </div>
        </div>
        {panelMounted ? (
          <FloatingPortal>
            {isMobileSheetViewport ? (
              <div
                className={styles["cp-select-mobile-backdrop"]}
                data-visible={panelEntered ? "true" : undefined}
                aria-hidden
              />
            ) : null}
            <div
              ref={(node) => {
                refs.setFloating(node);
                panelRef.current = node;
              }}
              data-testid={timeFieldTestId(dataTestId, "panel")}
              {...getFloatingProps({
                id: panelDomId,
                role: "dialog",
                "aria-modal": isMobileSheetViewport || undefined,
                "aria-labelledby": label ? labelId : undefined,
                className: floatingSurfaceClass,
                style: isMobileSheetViewport
                  ? TIME_MOBILE_SHEET_SURFACE_STYLE
                  : floatingStyles,
                onPointerDown: handlePanelPointerDown,
                onTransitionEnd: handlePanelTransitionEnd,
              })}
            >
              <div className={styles["cp-time-picker-panel-inner"]}>
                <div className={styles["cp-time-picker-columns"]}>
                  {columns.map((col) => (
                    <ul
                      key={col.kind}
                      className={styles["cp-time-picker-column"]}
                      role="listbox"
                      aria-label={col.label}
                    >
                      {col.items.map((item) => {
                        const active = committed
                          ? col.isActive(committed, item.value)
                          : false;
                        return (
                          <li key={item.value}>
                            <button
                              type="button"
                              role="option"
                              aria-selected={active}
                              tabIndex={-1}
                              className={getClassNames(
                                styles["cp-time-picker-item"],
                                active && styles["cp-time-picker-item-active"],
                              )}
                              data-testid={timeFieldTestId(
                                dataTestId,
                                `${col.kind}-${item.testSuffix}`,
                              )}
                              onClick={(e) => {
                                e.stopPropagation();
                                pick(col.toPatch(committed, item.value));
                              }}
                            >
                              {item.label}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  ))}
                </div>
                <div className={styles["cp-date-picker-footer"]}>
                  <span />
                  <Button
                    type="button"
                    size="medium"
                    variant="outline"
                    className={styles["cp-date-picker-footer-button"]}
                    data-testid={timeFieldTestId(dataTestId, "done")}
                    onClick={(e) => {
                      e.stopPropagation();
                      closePanel();
                    }}
                  >
                    Done
                  </Button>
                </div>
              </div>
            </div>
          </FloatingPortal>
        ) : null}
      </div>
      {name ? (
        <input
          type="hidden"
          name={name}
          data-testid={timeFieldTestId(dataTestId, "input")}
          value={committed ? formatTimeValue(committed, showSeconds) : ""}
        />
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className={styles["cp-form-error-message"]}>
          {error}
        </p>
      ) : null}
    </div>
  );
};

export default TimePicker;

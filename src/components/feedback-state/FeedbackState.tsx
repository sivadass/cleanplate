import React, { useId } from "react";
import Typography from "../typography";
import Button from "../button";
import Icon from "../icon";
import type { IconColor, IconSize } from "../icon/Icon";
import type { MaterialIconName } from "../icon/material-icon-names";
import { SPACING_OPTIONS } from "../../constants/common";
import { getSpacingClass } from "../../utils/common";
import getClassNames from "../../utils/get-class-names";
import utilStyles from "../../styles/utils.module.scss";
import styles from "./FeedbackState.module.scss";
import { usePrototypeAttributes } from "../../prototype/CleanPlatePrototypeAttributes";
import { emitDataCp } from "../../prototype/emit-data-cp";

export type SpacingOption = (typeof SPACING_OPTIONS)[number];

export type FeedbackStateVariant = "empty" | "error" | "success";

export type FeedbackStateSize = "small" | "medium" | "large";

export type FeedbackStateTitleTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p";

export type FeedbackStateRole = "alert" | "status" | "none";

export type FeedbackStateMargin = string | SpacingOption[];

export type ActionConfig = {
  label: string;
  onClick: () => void;
};

export interface FeedbackStateProps {
  variant: FeedbackStateVariant;
  title: string;
  titleTag?: FeedbackStateTitleTag;
  description?: string | React.ReactNode;
  illustration?: string | React.ReactNode;
  illustrationAlt?: string;
  icon?: MaterialIconName;
  size?: FeedbackStateSize;
  primaryAction?: ActionConfig;
  secondaryAction?: ActionConfig;
  onRetry?: () => void;
  retryLabel?: string;
  errorCode?: string | number;
  errorDetails?: string;
  role?: FeedbackStateRole;
  margin?: FeedbackStateMargin;
  className?: string;
  dataTestId?: string;
}

const defaultRoleForVariant = (variant: FeedbackStateVariant): FeedbackStateRole =>
  variant === "error" ? "alert" : "status";

const mapSizeToIconSize = (size: FeedbackStateSize): IconSize => {
  if (size === "small") return "small";
  if (size === "large") return "large";
  return "medium";
};

const mapSizeToButtonSize = (size: FeedbackStateSize): "small" | "medium" =>
  size === "small" ? "small" : "medium";

const resolvePrimaryAction = (
  primaryAction: ActionConfig | undefined,
  onRetry: (() => void) | undefined,
  retryLabel: string
): ActionConfig | null => {
  if (primaryAction) return primaryAction;
  if (onRetry) {
    return { label: retryLabel, onClick: onRetry };
  }
  return null;
};

const ICON_COLOR_BY_VARIANT: Record<FeedbackStateVariant, IconColor> = {
  empty: "gray",
  error: "red",
  success: "green",
};

const cls = (name: string) => styles[`cp-feedback-state-${name}`];

const Backdrop: React.FC<{ variant: FeedbackStateVariant }> = ({ variant }) => (
  <svg
    className={cls("backdrop")}
    viewBox="0 0 120 120"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <circle className={cls("bd-fill")} cx="60" cy="60" r="44" />
    {variant === "empty" ? (
      <>
        <circle
          className={getClassNames(cls("bd-ring"), cls("bd-spin"))}
          cx="60"
          cy="60"
          r="56"
          strokeWidth="1.5"
          strokeDasharray="3 6"
          strokeLinecap="round"
        />
        <circle className={getClassNames(cls("bd-dot"), cls("bd-float"))} cx="104" cy="28" r="4" />
        <circle
          className={getClassNames(cls("bd-dot"), cls("bd-float"), cls("bd-delay-1"))}
          cx="14"
          cy="82"
          r="3"
        />
        <circle
          className={getClassNames(cls("bd-dot"), cls("bd-float"), cls("bd-delay-2"))}
          cx="96"
          cy="100"
          r="2"
        />
        <path
          className={getClassNames(cls("bd-line"), cls("bd-twinkle"))}
          d="M22 24v10M17 29h10"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </>
    ) : null}
    {variant === "error" ? (
      <>
        <circle
          className={getClassNames(cls("bd-ring"), cls("bd-pulse"))}
          cx="60"
          cy="60"
          r="50"
          strokeWidth="1.5"
        />
        <circle
          className={getClassNames(cls("bd-ring"), cls("bd-pulse"), cls("bd-delay-1"))}
          cx="60"
          cy="60"
          r="57"
          strokeWidth="1.5"
        />
        <path
          className={cls("bd-line")}
          d="M60 4v8M60 108v8M4 60h8M108 60h8M20 20l5.5 5.5M94.5 94.5L100 100M100 20l-5.5 5.5M25.5 94.5L20 100"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          className={getClassNames(cls("bd-line"), cls("bd-twinkle"))}
          d="M100 40l7 7m0-7l-7 7"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          className={getClassNames(cls("bd-line"), cls("bd-twinkle"), cls("bd-delay-1"))}
          d="M12 70l6 6m0-6l-6 6"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </>
    ) : null}
    {variant === "success" ? (
      <>
        <circle
          className={cls("bd-ring")}
          cx="60"
          cy="60"
          r="54"
          strokeWidth="1.5"
          strokeDasharray="2 5"
          strokeLinecap="round"
        />
        <rect
          className={getClassNames(cls("bd-dot"), cls("bd-float"))}
          x="96"
          y="18"
          width="7"
          height="3.5"
          rx="1.5"
          transform="rotate(35 99 20)"
        />
        <rect
          className={getClassNames(cls("bd-dot"), cls("bd-float"), cls("bd-delay-1"))}
          x="12"
          y="40"
          width="7"
          height="3.5"
          rx="1.5"
          transform="rotate(-30 15 42)"
        />
        <rect
          className={getClassNames(cls("bd-dot"), cls("bd-float"), cls("bd-delay-2"))}
          x="100"
          y="86"
          width="6"
          height="3"
          rx="1.5"
          transform="rotate(-50 103 88)"
        />
        <circle className={getClassNames(cls("bd-dot"), cls("bd-float"))} cx="20" cy="98" r="3" />
        <circle
          className={getClassNames(cls("bd-dot"), cls("bd-float"), cls("bd-delay-2"))}
          cx="84"
          cy="8"
          r="2"
        />
        <path
          className={getClassNames(cls("bd-fill-solid"), cls("bd-twinkle"))}
          d="M104 52l1.8 4.6 4.6 1.8-4.6 1.8-1.8 4.6-1.8-4.6-4.6-1.8 4.6-1.8z"
        />
        <path
          className={getClassNames(cls("bd-fill-solid"), cls("bd-twinkle"), cls("bd-delay-1"))}
          d="M20 16l1.4 3.6 3.6 1.4-3.6 1.4L20 26l-1.4-3.6L15 21l3.6-1.4z"
        />
      </>
    ) : null}
  </svg>
);

const FeedbackState: React.FC<FeedbackStateProps> = ({
  variant,
  title,
  titleTag = "h2",
  description,
  illustration,
  illustrationAlt = "",
  icon,
  size = "medium",
  primaryAction,
  secondaryAction,
  onRetry,
  retryLabel = "Try again",
  errorCode,
  errorDetails,
  role,
  margin = "0",
  className = "",
  dataTestId,
}) => {
  const prototypeEnabled = usePrototypeAttributes();
  const dataCp = emitDataCp(
    prototypeEnabled,
    "FeedbackState",
    {
      variant,
      title,
      titleTag,
      description,
      illustration,
      illustrationAlt,
      icon,
      size,
      primaryAction,
      secondaryAction,
      onRetry,
      retryLabel,
      errorCode,
      errorDetails,
      role,
      margin,
      dataTestId,
    },
    {
      titleTag: "h2",
      description: undefined,
      illustration: undefined,
      illustrationAlt: "",
      icon: undefined,
      size: "medium",
      primaryAction: undefined,
      secondaryAction: undefined,
      onRetry: undefined,
      retryLabel: "Try again",
      errorCode: undefined,
      errorDetails: undefined,
      role: undefined,
      margin: "0",
      dataTestId: undefined,
    },
  );
  const titleId = useId();
  const resolvedRole = role ?? defaultRoleForVariant(variant);
  const resolvedPrimary = resolvePrimaryAction(primaryAction, onRetry, retryLabel);
  const marginClass = getSpacingClass(margin, utilStyles, "cp-m");
  const buttonSize = mapSizeToButtonSize(size);
  const isDecorativeMedia = !illustrationAlt;

  const rootClassName = getClassNames(
    styles["cp-feedback-state"],
    styles[`cp-feedback-state-${size}`],
    styles[`cp-feedback-state-${variant}`],
    marginClass,
    className
  );

  const TitleTag = titleTag;

  const renderMedia = () => {
    if (illustration !== undefined && illustration !== null && illustration !== "") {
      const mediaClassName = styles["cp-feedback-state-media"];
      const mediaAriaHidden = isDecorativeMedia ? true : undefined;

      if (typeof illustration === "string") {
        return (
          <div className={mediaClassName} aria-hidden={mediaAriaHidden}>
            <img
              className={styles["cp-feedback-state-media-img"]}
              src={illustration}
              alt={illustrationAlt}
            />
          </div>
        );
      }

      return (
        <div className={mediaClassName} aria-hidden={mediaAriaHidden}>
          {illustration}
        </div>
      );
    }

    if (icon) {
      return (
        <div
          className={getClassNames(
            styles["cp-feedback-state-media"],
            styles["cp-feedback-state-media-icon"]
          )}
          aria-hidden={isDecorativeMedia ? true : undefined}
        >
          <Backdrop variant={variant} />
          <Icon
            name={icon}
            size={mapSizeToIconSize(size)}
            color={ICON_COLOR_BY_VARIANT[variant]}
          />
        </div>
      );
    }

    return null;
  };

  const rootProps: React.HTMLAttributes<HTMLDivElement> & { "data-testid"?: string } = {
    ...dataCp,
    className: rootClassName,
    "data-testid": dataTestId,
  };

  if (resolvedRole !== "none") {
    rootProps.role = resolvedRole;
    rootProps["aria-labelledby"] = titleId;
  }

  return (
    <div {...rootProps}>
      {renderMedia()}
      <div className={styles["cp-feedback-state-content"]}>
        <TitleTag id={titleId} className={styles["cp-feedback-state-title"]}>
          {title}
        </TitleTag>
        {description ? (
          <Typography
            variant="p"
            align="center"
            className={styles["cp-feedback-state-description"]}
          >
            {description}
          </Typography>
        ) : null}
        {errorCode !== undefined && errorCode !== null && errorCode !== "" ? (
          <span className={styles["cp-feedback-state-error-code"]}>{errorCode}</span>
        ) : null}
      </div>
      {resolvedPrimary || secondaryAction ? (
        <div className={styles["cp-feedback-state-actions"]}>
          {resolvedPrimary ? (
            <Button
              variant="solid"
              size={buttonSize}
              onClick={resolvedPrimary.onClick}
            >
              {resolvedPrimary.label}
            </Button>
          ) : null}
          {secondaryAction ? (
            <Button
              variant="ghost"
              size={buttonSize}
              onClick={secondaryAction.onClick}
            >
              {secondaryAction.label}
            </Button>
          ) : null}
        </div>
      ) : null}
      {errorDetails ? (
        <details className={styles["cp-feedback-state-details"]}>
          <summary>Show details</summary>
          {errorDetails}
        </details>
      ) : null}
    </div>
  );
};

export default FeedbackState;

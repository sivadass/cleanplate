import React, { useState } from "react";
import Icon from "../icon";
import type { MaterialIconName } from "../icon/material-icon-names";
import Typography from "../typography";
import Button from "../button";
import type { ActionConfig } from "../feedback-state/FeedbackState";
import getClassNames from "../../utils/get-class-names";
import { SPACING_OPTIONS } from "../../constants/common";
import { getSpacingClass, getVariantIcon } from "../../utils/common";
import { useMediaQuery } from "../../utils/use-media-query";
import styles from "./Alert.module.scss";
import utilsStyles from "../../styles/utils.module.scss";
import { usePrototypeAttributes } from "../../prototype/CleanPlatePrototypeAttributes";
import { emitDataCp } from "../../prototype/emit-data-cp";

// Keep in step with the wide-screen query in Alert.module.scss.
const WIDE_SCREEN_MEDIA = "(min-width: 768px)";

export type AlertSize = "small" | "medium";

export type AlertVariant = "success" | "error" | "warning" | "info" | "default";

export type SpacingOption = (typeof SPACING_OPTIONS)[number];

export type AlertMargin = string | SpacingOption[];

export type AlertAction = ActionConfig;

export interface AlertProps {
  /** Main message text shown in the alert */
  message?: string;
  /** Size of the alert and its icon/close button */
  size?: AlertSize;
  /** Visual variant (success, error, warning, info, default) */
  variant?: AlertVariant;
  /** Whether to show a dismiss button */
  canDismiss?: boolean;
  /** Called when the user dismisses the alert */
  onDismiss?: () => void;
  /** Main call to action (outlined). Rightmost on wide screens, first otherwise. Does not dismiss the alert. */
  primaryAction?: AlertAction;
  /** Secondary call to action (text button). Does not dismiss the alert. */
  secondaryAction?: AlertAction;
  /** Spacing suffix(s) for outer margin. Component adds the m- prefix (e.g. "0" → m-0). */
  margin?: AlertMargin;
}

type AlertActionsProps = Pick<AlertProps, "primaryAction" | "secondaryAction"> & {
  size: AlertSize;
};

const AlertActions: React.FC<AlertActionsProps> = ({
  primaryAction,
  secondaryAction,
  size,
}) => {
  const isWideScreen = useMediaQuery(WIDE_SCREEN_MEDIA);

  const renderAction = (kind: "primary" | "secondary", action?: AlertAction) =>
    action && (
      <Button
        key={kind}
        className={getClassNames(
          styles["cp-alert-action"],
          styles[`cp-alert-action--${kind}`],
        )}
        variant={kind === "primary" ? "outline" : "ghost"}
        size={isWideScreen ? "small" : size}
        onClick={action.onClick}
      >
        {action.label}
      </Button>
    );

  const actions = [
    renderAction("primary", primaryAction),
    renderAction("secondary", secondaryAction),
  ];
  // Primary sits rightmost on wide screens. Reorder the DOM, not CSS `order`,
  // so keyboard focus follows what is on screen.
  if (isWideScreen) {
    actions.reverse();
  }

  return <div className={styles["cp-alert-actions"]}>{actions}</div>;
};

const Alert: React.FC<AlertProps> = ({
  message,
  size = "medium",
  variant = "info",
  canDismiss = false,
  onDismiss,
  primaryAction,
  secondaryAction,
  margin = ["0"],
}) => {
  const prototypeEnabled = usePrototypeAttributes();
  const dataCp = emitDataCp(
    prototypeEnabled,
    "Alert",
    { message, size, variant, canDismiss, margin },
    { size: "medium", variant: "info", canDismiss: false, margin: ["0"], message: undefined },
  );
  const [isVisible, setIsVisible] = useState(true);

  const iconName = getVariantIcon(variant);
  const marginClasses = getSpacingClass(margin, utilsStyles, "cp-m");

  const handleClose = () => {
    setIsVisible(false);
    if (typeof onDismiss === "function") {
      onDismiss();
    }
  };

  if (!isVisible) {
    return null;
  }

  const hasActions = Boolean(primaryAction || secondaryAction);

  return (
    <div
      {...dataCp}
      className={getClassNames(
        styles["cp-alert"],
        styles[`cp-alert--${variant}`],
        styles[`cp-alert--${size}`],
        { [styles["cp-alert--has-actions"]]: hasActions },
        marginClasses,
      )}
    >
      <div className={styles["cp-alert-contents"]}>
        <Icon
          className={styles["cp-alert-icon"]}
          name={iconName as MaterialIconName}
          size={size}
          aria-hidden={true}
        />
        <div className={styles["cp-alert-body"]}>
          <Typography className={styles["cp-alert-message"]}>{message}</Typography>
          {hasActions && (
            <AlertActions
              primaryAction={primaryAction}
              secondaryAction={secondaryAction}
              size={size}
            />
          )}
        </div>
      </div>
      {canDismiss && (
        <Button
          className={styles["cp-alert-close"]}
          onClick={handleClose}
          aria-label="Dismiss"
        >
          <Icon name="close" size={size} aria-hidden={true} />
        </Button>
      )}
    </div>
  );
};

export default Alert;

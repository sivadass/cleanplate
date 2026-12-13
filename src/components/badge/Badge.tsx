import React from "react";
import styles from "./Badge.module.scss";
import Icon from "../icon";
import type { MaterialIconName } from "../icon/material-icon-names";
import getClassNames from "../../utils/get-class-names";
import { usePrototypeAttributes } from "../../prototype/CleanPlatePrototypeAttributes";
import { emitDataCp } from "../../prototype/emit-data-cp";

export type BadgeVariant =
  | "default" | "info" | "warning" | "error" | "success" | "promo" | "discovery";
export type BadgeAppearance =
  | "outline" | "subtle" | "strong" | "solid" | "gradient" | "bordered";
export type BadgeShape = "rounded" | "pill";

export interface BadgeProps {
  /** Text shown in the badge */
  label?: string;
  /** Color tone */
  variant?: BadgeVariant;
  /** How the tone is painted */
  appearance?: BadgeAppearance;
  /** Corner shape */
  shape?: BadgeShape;
  /** Shows a small dot before the label */
  hasDot?: boolean;
  /** Material icon shown before the label; wins over hasDot */
  prefixIcon?: MaterialIconName;
  /** Greys the badge out */
  isDisabled?: boolean;
  /** Additional class names for the root element */
  className?: string;
}

const Badge: React.FC<BadgeProps> = ({
  label,
  variant = "default",
  appearance = "solid",
  shape = "rounded",
  hasDot = false,
  prefixIcon,
  isDisabled = false,
  className = "",
}) => {
  const prototypeEnabled = usePrototypeAttributes();
  const dataCp = emitDataCp(
    prototypeEnabled,
    "Badge",
    { label, variant, appearance, shape, hasDot, prefixIcon, isDisabled },
    {
      label: undefined,
      variant: "default",
      appearance: "solid",
      shape: "rounded",
      hasDot: false,
      prefixIcon: undefined,
      isDisabled: false,
    },
  );
  const badgeClasses = getClassNames(
    styles["cp-badge"],
    styles[`cp-badge--${variant}`],
    styles[`cp-badge--${appearance}`],
    styles[`cp-badge--${shape}`],
    isDisabled && styles["cp-badge--disabled"],
    className
  );

  return (
    <span {...dataCp} className={badgeClasses}>
      {prefixIcon ? (
        <Icon name={prefixIcon} className={styles["cp-badge__icon"]} aria-hidden="true" />
      ) : hasDot ? (
        <span className={styles["cp-badge__dot"]} aria-hidden="true" />
      ) : null}
      <span className={styles["cp-badge__label"]}>{label}</span>
    </span>
  );
};

export default Badge;

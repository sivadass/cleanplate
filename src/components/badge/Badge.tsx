import React from "react";
import styles from "./Badge.module.scss";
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
  /** Additional class names for the root element */
  className?: string;
}

const Badge: React.FC<BadgeProps> = ({
  label,
  variant = "default",
  appearance = "solid",
  shape = "rounded",
  className = "",
}) => {
  const prototypeEnabled = usePrototypeAttributes();
  const dataCp = emitDataCp(
    prototypeEnabled,
    "Badge",
    { label, variant, appearance, shape },
    { variant: "default", appearance: "solid", shape: "rounded", label: undefined },
  );
  const badgeClasses = getClassNames(
    styles["cp-badge"],
    styles[`cp-badge--${variant}`],
    styles[`cp-badge--${appearance}`],
    styles[`cp-badge--${shape}`],
    className
  );

  return (
    <span {...dataCp} className={badgeClasses}>
      <span className={styles["cp-badge__label"]}>{label}</span>
    </span>
  );
};

export default Badge;

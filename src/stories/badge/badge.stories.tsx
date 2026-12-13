import React from "react";
import { Badge, Container } from "../../index";

const meta = {
  title: "atoms/Badge/Playground",
  component: Badge,
};

const TONES = [
  "default",
  "info",
  "success",
  "warning",
  "error",
  "promo",
  "discovery",
] as const;

const APPEARANCES = [
  "outline",
  "subtle",
  "strong",
  "solid",
  "gradient",
  "bordered",
] as const;

const SHAPES = ["rounded", "pill"] as const;

export const Default = {
  name: "Variants",
  render: () => (
    <Container display="flex" gap="2">
      {TONES.map((tone) => (
        <Badge key={tone} label={tone} variant={tone} />
      ))}
    </Container>
  ),
};

export const Matrix = {
  render: () => (
    <Container>
      {SHAPES.map((shape) =>
        APPEARANCES.map((appearance) => (
          <Container key={`${shape}-${appearance}`} display="flex" gap="2" margin="b-2">
            {TONES.map((tone) => (
              <Badge
                key={tone}
                label={tone}
                variant={tone}
                appearance={appearance}
                shape={shape}
                hasDot={appearance === "bordered"}
              />
            ))}
          </Container>
        )),
      )}
    </Container>
  ),
};

export const Indicators = {
  render: () => (
    <Container display="flex" gap="2">
      <Badge label="Pending" variant="warning" appearance="subtle" hasDot />
      <Badge label="Passed" variant="success" appearance="bordered" prefixIcon="check_circle" />
      <Badge label="Failed" variant="error" prefixIcon="error" shape="pill" />
    </Container>
  ),
};

export const Disabled = {
  render: () => (
    <Container display="flex" gap="2">
      {APPEARANCES.map((appearance) => (
        <Badge key={appearance} label={appearance} appearance={appearance} isDisabled hasDot />
      ))}
    </Container>
  ),
};

export const Themed = {
  render: () => (
    <div style={{ "--cp-badge-success-color": "#0d9488" } as React.CSSProperties}>
      <Container display="flex" gap="2">
        {APPEARANCES.map((appearance) => (
          <Badge
            key={appearance}
            label={appearance}
            variant="success"
            appearance={appearance}
            hasDot
          />
        ))}
      </Container>
    </div>
  ),
};

export default meta;

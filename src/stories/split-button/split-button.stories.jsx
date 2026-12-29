import { Container, SplitButton } from "../../index";

const ITEMS = [
  { key: "draft", label: "Save as draft", icon: "draft" },
  { key: "schedule", label: "Save and schedule", icon: "schedule" },
  { key: "template", label: "Save as template", icon: "content_copy" },
];

const meta = {
  title: "atoms/SplitButton/Playground",
  component: SplitButton,
  parameters: {
    layout: "centered",
  },
};

export const Default = {
  name: "Default",
  argTypes: {
    size: {
      options: ["small", "medium", "large"],
      control: "inline-radio",
    },
    prefixIcon: { control: "text" },
    toggleLabel: { control: "text" },
    isFluid: { control: "boolean" },
    isLoading: { control: "boolean" },
    isDisabled: { control: "boolean" },
    onClick: { action: "onClick" },
    onMenuSelect: { action: "onMenuSelect" },
  },
  args: {
    children: "Save",
    items: ITEMS,
    size: "medium",
    isFluid: false,
    isLoading: false,
    isDisabled: false,
  },
};

export const Sizes = {
  name: "Sizes",
  render: () => (
    <Container display="flex" gap="4" align="center">
      {["small", "medium", "large"].map((size) => (
        <SplitButton key={size} size={size} items={ITEMS} onMenuSelect={() => {}}>
          Save
        </SplitButton>
      ))}
    </Container>
  ),
};

export default meta;

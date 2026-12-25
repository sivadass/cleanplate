import React from "react";
import { MenuList, Container, Typography } from "../../index";
import { SPACING_OPTIONS } from "../../constants/common";

const MARGIN_OPTIONS = SPACING_OPTIONS.slice(0, 10);
const SIZE_OPTIONS = ["small", "medium", "large"];
const VARIANT_OPTIONS = ["light", "dark"];
const DIRECTION_OPTIONS = ["horizontal", "vertical"];

const DEFAULT_ITEMS = [
  { label: "Dashboard", value: "/", icon: "speed" },
  { label: "Posts", value: "/posts", icon: "description" },
  { label: "Projects", value: "/projects", icon: "receipt_long" },
  { label: "Clients", value: "/clients", icon: "group" },
  { label: "Invoices", value: "/invoices", icon: "payments" },
  { label: "Support", value: "/support", icon: "call" },
];

const GROUPS = [
  { label: "Workspace", items: DEFAULT_ITEMS.slice(0, 3) },
  {
    id: "billing",
    label: "Billing",
    collapsible: true,
    items: DEFAULT_ITEMS.slice(3, 5),
  },
  {
    id: "help",
    label: "Help",
    collapsible: true,
    defaultCollapsed: true,
    items: DEFAULT_ITEMS.slice(5),
  },
];

const LABEL_ONLY_GROUPS = [
  {
    id: "overview",
    label: "Overview",
    items: [
      { label: "Dashboard", value: "/dashboard", icon: "speed" },
      { label: "Inbox", value: "/inbox", icon: "inbox" },
      { label: "Calendar", value: "/calendar", icon: "calendar_month" },
    ],
  },
  {
    id: "work",
    label: "Work",
    items: [
      { label: "Projects", value: "/projects", icon: "folder" },
      { label: "Tasks", value: "/tasks", icon: "task_alt" },
      { label: "Documents", value: "/documents", icon: "description" },
    ],
  },
  {
    id: "finance",
    label: "Finance",
    items: [
      { label: "Invoices", value: "/invoices", icon: "receipt_long" },
      { label: "Payments", value: "/payments", icon: "payments" },
      { label: "Expenses", value: "/expenses", icon: "account_balance_wallet" },
    ],
  },
  {
    id: "people",
    label: "People",
    items: [
      { label: "Team", value: "/team", icon: "group" },
      { label: "Invite members", value: "/invite", icon: "person_add" },
    ],
  },
  {
    id: "account",
    label: "Account",
    items: [
      { label: "Settings", value: "/settings", icon: "settings" },
      { label: "Security", value: "/security", icon: "lock" },
    ],
  },
];

const COLLAPSIBLE_GROUPS = [
  {
    id: "workspace",
    label: "Workspace",
    collapsible: true,
    items: [
      { label: "Dashboard", value: "/dashboard", icon: "speed" },
      { label: "Inbox", value: "/inbox", icon: "inbox" },
    ],
  },
  {
    id: "sales",
    label: "Sales",
    collapsible: true,
    items: [
      { label: "Orders", value: "/orders", icon: "shopping_cart" },
      { label: "Quotes", value: "/quotes", icon: "request_quote" },
      { label: "Storefront", value: "/storefront", icon: "storefront" },
    ],
  },
  {
    id: "finance",
    label: "Finance",
    collapsible: true,
    defaultCollapsed: true,
    items: [
      { label: "Invoices", value: "/invoices", icon: "receipt_long" },
      { label: "Payments", value: "/payments", icon: "payments" },
    ],
  },
  {
    id: "inventory",
    label: "Inventory",
    collapsible: true,
    defaultCollapsed: true,
    items: [
      { label: "Products", value: "/products", icon: "inventory_2" },
      { label: "Pricing", value: "/pricing", icon: "sell" },
      { label: "Shipping", value: "/shipping", icon: "local_shipping" },
    ],
  },
  {
    id: "marketing",
    label: "Marketing",
    collapsible: true,
    defaultCollapsed: true,
    items: [
      { label: "Campaigns", value: "/campaigns", icon: "campaign" },
      { label: "Email", value: "/email", icon: "mail" },
    ],
  },
  {
    id: "reports",
    label: "Reports",
    collapsible: true,
    defaultCollapsed: true,
    items: [
      { label: "Analytics", value: "/analytics", icon: "bar_chart" },
      { label: "Growth", value: "/growth", icon: "trending_up" },
      { label: "Insights", value: "/insights", icon: "insights" },
    ],
  },
  {
    id: "developers",
    label: "Developers",
    collapsible: true,
    defaultCollapsed: true,
    items: [
      { label: "API keys", value: "/api-keys", icon: "key" },
      { label: "Webhooks", value: "/webhooks", icon: "api" },
      { label: "Logs", value: "/logs", icon: "bug_report" },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    collapsible: true,
    defaultCollapsed: true,
    items: [
      { label: "General", value: "/settings", icon: "settings" },
      { label: "Security", value: "/security", icon: "security" },
      { label: "Help center", value: "/help", icon: "help" },
    ],
  },
];

const TAB_ITEMS = [
  { label: "Overview", value: "overview", icon: "dashboard" },
  { label: "Activity", value: "activity", icon: "history" },
  { label: "Settings", value: "settings", icon: "settings" },
];

const TAB_PANELS = {
  overview: "Overview content — summary metrics and recent updates.",
  activity: "Activity content — timeline of events and changes.",
  settings: "Settings content — preferences and account options.",
};

const meta = {
  title: "molecules/MenuList/Playground",
  component: MenuList,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    activeItem: {
      control: "text",
      description: "Value of the currently active item",
    },
    size: {
      options: SIZE_OPTIONS,
      control: { type: "select" },
      description: "Size of menu items",
    },
    variant: {
      options: VARIANT_OPTIONS,
      control: { type: "select" },
      description: "Visual variant (light, dark)",
    },
    direction: {
      options: DIRECTION_OPTIONS,
      control: { type: "select" },
      description: "Layout direction of the list",
    },
    margin: {
      options: MARGIN_OPTIONS,
      control: { type: "select" },
      description: "Margin spacing (suffix: e.g. '0' applies m-0)",
    },
    animated: {
      control: "boolean",
      description: "Item entrance animation and collapse transitions",
    },
    onMenuClick: { action: "onMenuClick" },
    onGroupToggle: { action: "onGroupToggle" },
  },
  args: {
    animated: true,
    activeItem: "/",
    direction: "horizontal",
    margin: "0",
  },
};

export const Default = {
  name: "Default",
  render: (args) => {
    const [activeItem, setActiveItem] = React.useState(args.activeItem ?? "/");
    const onMenuClick = (menuItem) => {
      setActiveItem(menuItem.value);
      args.onMenuClick?.(menuItem);
    };
    return (
      <Container padding="4">
        <MenuList
          items={DEFAULT_ITEMS}
          activeItem={activeItem}
          onMenuClick={onMenuClick}
          {...args}
        />
      </Container>
    );
  },
};

export const Variants = {
  name: "Variants",
  render: () => {
    const [activeItem, setActiveItem] = React.useState("/");
    const onMenuClick = (menuItem) => setActiveItem(menuItem.value);
    const items = DEFAULT_ITEMS.slice(0, 4);
    return (
      <Container padding="4">
        <Typography variant="h5" margin="b-2">
          Variants
        </Typography>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          <div>
            <Typography variant="p" margin="b-1">Light</Typography>
            <MenuList items={items} activeItem={activeItem} onMenuClick={onMenuClick} variant="light" margin="b-2" />
          </div>
          <div>
            <Typography variant="p" margin="b-1">Dark</Typography>
            <MenuList items={items} activeItem={activeItem} onMenuClick={onMenuClick} variant="dark" />
          </div>
        </div>
      </Container>
    );
  },
};

export const Directions = {
  name: "Directions",
  render: () => {
    const [activeItem, setActiveItem] = React.useState("/");
    const onMenuClick = (menuItem) => setActiveItem(menuItem.value);
    const items = DEFAULT_ITEMS.slice(0, 4);
    return (
      <Container padding="4">
        <Typography variant="h5" margin="b-2">
          Directions
        </Typography>
        <div style={{ display: "flex", gap: "var(--space-4)", flexWrap: "wrap" }}>
          <div>
            <Typography variant="p" margin="b-1">Horizontal</Typography>
            <MenuList items={items} activeItem={activeItem} onMenuClick={onMenuClick} direction="horizontal" margin="b-2" />
          </div>
          <div>
            <Typography variant="p" margin="b-1">Vertical</Typography>
            <MenuList items={items} activeItem={activeItem} onMenuClick={onMenuClick} direction="vertical" />
          </div>
        </div>
      </Container>
    );
  },
};

export const Tabs = {
  name: "Tabs",
  parameters: {
    docs: {
      description: {
        story:
          "Recommended tab bar pattern: horizontal MenuList + panel content keyed off activeItem. There is no separate Tabs component — see molecules/Tabs in the docs.",
      },
    },
  },
  render: () => {
    const [activeItem, setActiveItem] = React.useState("overview");
    const onMenuClick = (menuItem) => setActiveItem(menuItem.value);
    return (
      <Container padding="4" width="full">
        <Typography variant="h5" margin="b-2">
          Tabs (use MenuList)
        </Typography>
        <Typography variant="p" margin="b-2">
          Horizontal MenuList acts as the tab control; panel copy below follows{" "}
          <code>activeItem</code>.
        </Typography>
        <MenuList
          items={TAB_ITEMS}
          direction="horizontal"
          variant="light"
          activeItem={activeItem}
          onMenuClick={onMenuClick}
          margin="b-2"
        />
        <Container padding="4" display="block">
          <Typography variant="p" margin="0">
            {TAB_PANELS[activeItem]}
          </Typography>
        </Container>
      </Container>
    );
  },
};

export const Sizes = {
  name: "Sizes",
  render: () => {
    const [activeItem, setActiveItem] = React.useState("/");
    const onMenuClick = (menuItem) => setActiveItem(menuItem.value);
    const items = DEFAULT_ITEMS.slice(0, 3);
    return (
      <Container padding="4">
        <Typography variant="h5" margin="b-2">
          Sizes
        </Typography>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          <MenuList items={items} activeItem={activeItem} onMenuClick={onMenuClick} size="small" margin="b-2" />
          <MenuList items={items} activeItem={activeItem} onMenuClick={onMenuClick} size="medium" margin="b-2" />
          <MenuList items={items} activeItem={activeItem} onMenuClick={onMenuClick} size="large" />
        </div>
      </Container>
    );
  },
};

const GroupsDemo = ({ groups, initialActive, args }) => {
  const [activeItem, setActiveItem] = React.useState(initialActive);
  return (
    <Container padding="4">
      <MenuList
        groups={groups}
        direction="vertical"
        activeItem={activeItem}
        animated={args.animated}
        onMenuClick={(item) => setActiveItem(item.value)}
        onGroupToggle={args.onGroupToggle}
      />
    </Container>
  );
};

export const Groups = {
  name: "Groups",
  parameters: {
    docs: {
      description: {
        story:
          "Pass `groups` for labeled sections. `collapsible: true` turns the label into an expand/collapse toggle; `defaultCollapsed` sets the initial state (a group holding `activeItem` always starts open).",
      },
    },
  },
  render: (args) => (
    <GroupsDemo groups={GROUPS} initialActive="/" args={args} />
  ),
};

export const GroupLabels = {
  name: "Groups: labels only",
  parameters: {
    docs: {
      description: {
        story:
          "Five labeled groups, none collapsible. Label-only titles use the neutral muted text color.",
      },
    },
  },
  render: (args) => (
    <GroupsDemo groups={LABEL_ONLY_GROUPS} initialActive="/dashboard" args={args} />
  ),
};

export const GroupsCollapsible = {
  name: "Groups: all collapsible",
  parameters: {
    docs: {
      description: {
        story:
          "Eight collapsible groups. Workspace and Sales start open; the rest use `defaultCollapsed`. Reports starts open too, because it holds the active item.",
      },
    },
  },
  render: (args) => (
    <GroupsDemo groups={COLLAPSIBLE_GROUPS} initialActive="/analytics" args={args} />
  ),
};

export const WithoutAnimation = {
  name: "Without animation",
  render: () => {
    const [activeItem, setActiveItem] = React.useState("/");
    return (
      <Container padding="4">
        <MenuList
          items={DEFAULT_ITEMS}
          direction="vertical"
          animated={false}
          activeItem={activeItem}
          onMenuClick={(item) => setActiveItem(item.value)}
        />
      </Container>
    );
  },
};

export default meta;

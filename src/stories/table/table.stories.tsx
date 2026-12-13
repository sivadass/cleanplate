import React from "react";
import {
  Table,
  Avatar,
  Badge,
  Button,
  Container,
  Dropdown,
  Icon,
  MenuList,
  MediaObject,
  ProgressBar,
  Typography,
} from "../../index";
import { SPACING_OPTIONS } from "../../constants/common";
import type { TableProps, TableColumn, TableRow } from "../../components/table";
import type { MenuListItem } from "../../components/menu-list";
import type { DropdownRenderTriggerParams } from "../../components/dropdown";
import { tableDocsArgTypes } from "./table-arg-types";

const meta = {
  title: "atoms/Table/Playground",
  component: Table,
  parameters: {
    layout: "padded",
  },
  argTypes: tableDocsArgTypes,
};

const story = (description: string) => ({
  docs: { description: { story: description } },
});

const Caption = ({ children }: { children: React.ReactNode }) => (
  <Typography variant="h6" margin={["b-2", "t-4"]}>
    {children}
  </Typography>
);

const people: TableRow[] = [
  { id: "1", name: "John Doe", email: "john@example.com", role: "Admin" },
  { id: "2", name: "Jane Smith", email: "jane@example.com", role: "Editor" },
  { id: "3", name: "Alex Lee", email: "alex@example.com", role: "Viewer" },
];

const peopleColumns: TableColumn[] = [
  { id: "name", title: "Name" },
  { id: "email", title: "Email" },
  { id: "role", title: "Role" },
];

const peopleMobileColumns = {
  title: "name",
  subtitle: "role",
  description: "email",
  mediaAvatar: "name",
};

/* ---------------------------------------------------------------- Playground */

export const Default = {
  name: "Default",
  parameters: story(
    "The minimum setup is `columns` and `data`: each column `id` matches a row key. Use the controls to try the other props.",
  ),
  argTypes: {
    variant: {
      options: ["default", "compact"],
      control: { type: "inline-radio" },
    },
    margin: { options: SPACING_OPTIONS, control: { type: "inline-check" } },
    padding: { options: SPACING_OPTIONS, control: { type: "inline-check" } },
    cellVerticalAlign: {
      options: ["top", "middle", "bottom"],
      control: { type: "inline-radio" },
    },
    totalItems: { control: { type: "number", min: 0 } },
    currentPage: { control: { type: "number", min: 1 } },
    rowsPerPage: { control: { type: "number", min: 1 } },
  },
  args: {
    columns: peopleColumns,
    data: people,
    mobileColumns: peopleMobileColumns,
  },
  render: (args: TableProps) => <Table {...args} />,
};

/* ------------------------------------------------------------------- Columns */

const invoiceData: TableRow[] = [
  { id: "1", invoice: "INV-1042", status: "Paid", amount: "$1,200.00" },
  { id: "2", invoice: "INV-1043", status: "Overdue", amount: "$86.50" },
  { id: "3", invoice: "INV-1044", status: "Draft", amount: "$14,030.00" },
];

const invoiceStatusVariant = {
  Paid: "success",
  Overdue: "error",
  Draft: "default",
} as const;

export const ColumnAlignment = {
  name: "Column alignment and widths",
  parameters: story(
    "`textAlign` aligns a column's header and cells, including `customRender` content. `widthPercentage` sets the column width; without it, columns share the space equally.",
  ),
  render: () => (
    <Table
      data={invoiceData}
      mobileColumns={{
        title: "invoice",
        description: "status",
        meta: "amount",
        mediaIcon: "description",
      }}
      columns={[
        { id: "invoice", title: "Left (default)", widthPercentage: "50%" },
        {
          id: "status",
          title: "Center",
          widthPercentage: "25%",
          textAlign: "center",
          customRender: (row) => (
            <Badge
              label={String(row.status)}
              variant={
                invoiceStatusVariant[
                  row.status as keyof typeof invoiceStatusVariant
                ]
              }
            />
          ),
        },
        {
          id: "amount",
          title: "Right",
          widthPercentage: "25%",
          textAlign: "right",
        },
      ]}
    />
  ),
};

/* ------------------------------------------------------------------- Density */

export const Density = {
  name: "Density (default and compact)",
  parameters: story(
    '`variant="compact"` uses 14px body text and 12px header text for data-dense screens.',
  ),
  render: () => (
    <>
      <Caption>Default</Caption>
      <Table columns={peopleColumns} data={people} />
      <Caption>Compact</Caption>
      <Table variant="compact" columns={peopleColumns} data={people} />
    </>
  ),
};

/* -------------------------------------------------------------- Custom cells */

const projectData: TableRow[] = [
  { id: "1", project: "Website refresh", owner: "Jane Smith", progress: 80 },
  { id: "2", project: "Mobile onboarding", owner: "Alex Lee", progress: 45 },
  { id: "3", project: "Billing migration", owner: "Sam Rivera", progress: 10 },
];

export const CustomCells = {
  name: "Custom cells",
  parameters: story(
    "`customRender(row, column)` can return any node: avatars, progress bars, badges or buttons. A `Container` returned directly from it adds no padding of its own.",
  ),
  render: () => (
    <Table
      data={projectData}
      cellVerticalAlign="middle"
      mobileColumns={{
        title: "project",
        subtitle: "owner",
        description: (row) => <ProgressBar value={Number(row.progress)} />,
        mediaAvatar: "owner",
      }}
      columns={[
        { id: "project", title: "Project", widthPercentage: "30%" },
        {
          id: "owner",
          title: "Owner",
          widthPercentage: "25%",
          customRender: (row) => (
            <Container display="flex" align="center" gap="2">
              <Avatar size="small" name={String(row.owner)} />
              <Typography variant="p">{String(row.owner)}</Typography>
            </Container>
          ),
        },
        {
          id: "progress",
          title: "Progress",
          widthPercentage: "30%",
          customRender: (row) => <ProgressBar value={Number(row.progress)} />,
        },
        {
          id: "open",
          title: "Action",
          widthPercentage: "15%",
          textAlign: "right",
          customRender: (row) => (
            <Button
              variant="outline"
              size="small"
              aria-label={`Open ${String(row.project)}`}
            >
              Open
            </Button>
          ),
        },
      ]}
    />
  ),
};

/* -------------------------------------------------------------- Long content */

export const LongContent = {
  name: "Long content",
  parameters: story(
    "Columns have a fixed layout, so long text wraps inside its column instead of widening the table. Words can currently break mid-string.",
  ),
  render: () => (
    <Table
      columns={[
        { id: "title", title: "Title", widthPercentage: "30%" },
        { id: "detail", title: "Detail", widthPercentage: "70%" },
      ]}
      data={[
        {
          id: "1",
          title: "A sentence",
          detail:
            "Leads platform reliability and observability, mentors the backend guild and writes internal tooling documentation that is much longer than anyone expects.",
        },
        {
          id: "2",
          title: "An unbroken string",
          detail:
            "https://example.com/a/very/long/path/without/any/spaces/that/keeps/going/and/going/until/it/has/to/wrap/somewhere",
        },
        { id: "3", title: "A missing value" },
      ]}
    />
  ),
};

/* --------------------------------------------------------------- Interaction */

const ClickableRowsDemo = () => {
  const [selected, setSelected] = React.useState("none");

  return (
    <>
      <Table
        columns={peopleColumns}
        data={people}
        mobileColumns={peopleMobileColumns}
        onRowClick={(row) => setSelected(String(row.name))}
      />
      <Typography variant="p" margin="t-2">
        Last opened: <span data-testid="last-opened">{selected}</span>
      </Typography>
    </>
  );
};

export const ClickableRows = {
  name: "Clickable rows",
  parameters: story(
    "With `onRowClick`, rows show a pointer and can be focused with Tab and activated with Enter or Space. Without it, rows are not focusable.",
  ),
  render: () => <ClickableRowsDemo />,
};

const rowActionsData: TableRow[] = [
  {
    id: "1",
    name: "John Doe",
    email: "john@example.com",
    role: "Admin",
    status: "Active",
  },
  {
    id: "2",
    name: "Jane Smith",
    email: "jane@example.com",
    role: "Editor",
    status: "Active",
  },
  {
    id: "3",
    name: "Alex Lee",
    email: "alex@example.com",
    role: "Viewer",
    status: "Invited",
  },
];

const RowActionsMenu = ({
  row,
  onClose,
}: {
  row: TableRow;
  onClose?: () => void;
}) => {
  const menuItems: MenuListItem[] = [
    { label: "View details", value: "view", icon: "visibility" },
    { label: "Edit", value: "edit", icon: "edit" },
    { label: "Duplicate", value: "duplicate", icon: "content_copy" },
    { label: "Delete", value: "delete", icon: "delete" },
  ];

  const handleMenuClick = (item: MenuListItem) => {
    console.log(`${item.label} — ${String(row.name)}`);
    onClose?.();
  };

  return (
    <MenuList
      items={menuItems}
      direction="vertical"
      variant="light"
      size="small"
      onMenuClick={handleMenuClick}
    />
  );
};

const RowActionsCell = ({ row }: { row: TableRow }) => {
  const renderTrigger = ({ triggerProps }: DropdownRenderTriggerParams) => (
    <span ref={triggerProps.ref} style={{ display: "inline-flex" }}>
      <Button
        variant="icon"
        size="small"
        aria-label={`Actions for ${String(row.name)}`}
        className={triggerProps.className}
        onClick={(e) => {
          e.stopPropagation();
          (
            triggerProps.onClick as React.MouseEventHandler<HTMLButtonElement>
          )(e);
        }}
      >
        <Icon name="more_vert" size="small" />
      </Button>
    </span>
  );

  return (
    <Container
      display="flex"
      justify="flex-end"
      onClick={(e) => e.stopPropagation()}
    >
      <Dropdown
        placement="bottom-end"
        offset={4}
        content={<RowActionsMenu row={row} />}
        renderTrigger={renderTrigger}
      />
    </Container>
  );
};

const rowActionsColumns: TableColumn[] = [
  { id: "name", title: "Name", widthPercentage: "28%" },
  { id: "email", title: "Email", widthPercentage: "32%" },
  { id: "role", title: "Role", widthPercentage: "18%" },
  {
    id: "status",
    title: "Status",
    widthPercentage: "14%",
    textAlign: "center",
    customRender: (rowData: TableRow) => (
      <Badge
        label={String(rowData.status)}
        variant={rowData.status === "Active" ? "success" : "warning"}
      />
    ),
  },
  {
    id: "actions",
    title: "",
    widthPercentage: "8%",
    textAlign: "right",
    customRender: (rowData: TableRow) => <RowActionsCell row={rowData} />,
  },
];

export const RowActions = {
  name: "Row actions (dropdown menu)",
  parameters: {
    docs: {
      description: {
        story:
          "Per-row actions via an actions column: `customRender` with `Dropdown` (more_vert icon trigger) and `MenuList`. Use `stopPropagation` on the actions cell so opening the menu does not fire `onRowClick`.",
      },
    },
  },
  argTypes: {
    onRowClick: { action: "onRowClick" },
  },
  render: (args: Pick<TableProps, "onRowClick">) => (
    <Table
      columns={rowActionsColumns}
      data={rowActionsData}
      onRowClick={args.onRowClick}
      mobileColumns={{
        title: "name",
        description: "email",
        meta: "role",
        mediaAvatar: "name",
        action: (row) => <RowActionsCell row={row} />,
      }}
    />
  ),
};

const paginatedColumns: TableColumn[] = [
  { id: "name", title: "Name", widthPercentage: "35%" },
  { id: "email", title: "Email", widthPercentage: "40%" },
  { id: "department", title: "Department", widthPercentage: "25%" },
];

const allPaginatedRows: TableRow[] = Array.from({ length: 47 }, (_, index) => ({
  id: String(index + 1),
  name: `User ${index + 1}`,
  email: `user${index + 1}@example.com`,
  department: ["Engineering", "Design", "Sales", "Support"][index % 4],
}));

const PaginatedTableDemo = ({
  hidePagination = false,
}: {
  hidePagination?: boolean;
}) => {
  const [currentPage, setCurrentPage] = React.useState(1);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);

  const start = (currentPage - 1) * rowsPerPage;
  const pageData = allPaginatedRows.slice(start, start + rowsPerPage);

  return (
    <Container width="full">
      <Table
        hidePagination={hidePagination}
        columns={paginatedColumns}
        data={pageData}
        totalItems={allPaginatedRows.length}
        totalLabel="Users"
        currentPage={currentPage}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[
          { label: "5", value: 5 },
          { label: "10", value: 10 },
          { label: "20", value: 20 },
        ]}
        onPageChange={(page) => setCurrentPage(page)}
        onRowsPerPageChange={(rpp) => {
          setRowsPerPage(rpp);
          setCurrentPage(1);
        }}
      />
    </Container>
  );
};

export const WithPagination = {
  name: "With pagination",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "Server-style pagination: keep `currentPage` and `rowsPerPage` in state, pass a slice of `data` for the current page, and set `totalItems` to the full dataset count. Built-in Pagination appears when `totalItems` > 0.",
      },
    },
  },
  render: () => <PaginatedTableDemo />,
};

export const HiddenPagination = {
  name: "Hidden built-in pagination",
  parameters: story(
    "`hidePagination` hides the built-in bar even when `totalItems` is set, for when you place `Pagination` yourself.",
  ),
  render: () => <PaginatedTableDemo hidePagination />,
};

/* ---------------------------------------------------------------- Appearance */

export const Spacing = {
  name: "Margin, padding and className",
  parameters: story(
    "`padding` (default `\"4\"`) and `margin` take spacing suffixes. `className` adds your own hook to the root.",
  ),
  render: () => (
    <>
      <Caption>Default padding</Caption>
      <Table columns={peopleColumns} data={people} />
      <Caption>padding="0", for use inside cards and panels</Caption>
      <Table columns={peopleColumns} data={people} padding="0" />
      <Caption>margin="b-4", padding={'{["x-6", "y-2"]}'}</Caption>
      <Table
        columns={peopleColumns}
        data={people}
        margin="b-4"
        padding={["x-6", "y-2"]}
        className="team-table"
      />
    </>
  ),
};

/* -------------------------------------------------------------------- Mobile */

const fileData: TableRow[] = [
  {
    id: "1",
    name: "Q3 report",
    kind: "description",
    size: "2.4 MB",
    updated: "Today",
    summary:
      "Revenue, retention and hiring numbers for the quarter, with notes from each team lead on what changed.",
  },
  {
    id: "2",
    name: "Brand photos",
    kind: "image",
    size: "118 MB",
    updated: "Monday",
    summary: "Raw shots from the office photo day.",
  },
];

const fileColumns: TableColumn[] = [
  { id: "name", title: "Name" },
  { id: "size", title: "Size", textAlign: "right" },
  { id: "updated", title: "Updated", textAlign: "right" },
];

export const Mobile = {
  name: "Mobile list",
  parameters: story(
    "Below 768px, `mobileColumns` turns each row into a `MediaObject`. Slots take a row key or a function of the row. Narrow the window to see it here.",
  ),
  globals: { viewport: { value: "mobile1" } },
  render: () => (
    <Table
      columns={fileColumns}
      data={fileData}
      mobileColumns={{
        title: "name",
        subtitle: (row) => `${String(row.size)} file`,
        description: "summary",
        descriptionLineClamp: 2,
        meta: "updated",
        mediaIcon: (row) => String(row.kind),
        action: (row) => (
          <Button
            variant="icon"
            size="small"
            aria-label={`Download ${String(row.name)}`}
          >
            <Icon name="download" size="small" />
          </Button>
        ),
      }}
    />
  ),
};

const verticalAlignData: TableRow[] = [
  {
    id: "1",
    name: "John Doe",
    initials: "JD",
    role: "Product Manager",
    department: "Product",
    bio: "Owns the roadmap for checkout and billing. Previously at a fintech startup.",
    status: "Active",
  },
  {
    id: "2",
    name: "Jane Smith",
    initials: "JS",
    role: "Staff Engineer",
    department: "Engineering",
    bio: "Leads platform reliability and observability. Mentors the backend guild and writes internal tooling docs that are way longer than anyone expects, which makes this row noticeably taller than its neighbors.",
    status: "Active",
  },
  {
    id: "3",
    name: "Alex Lee",
    initials: "AL",
    role: "Designer",
    department: "Design",
    bio: "Brand and design systems.",
    status: "Invited",
  },
  {
    id: "4",
    name: "Sam Rivera",
    initials: "SR",
    role: "Support Lead",
    department: "Support",
    bio: "Runs tier-2 escalations and publishes weekly customer health summaries for the leadership team.",
    status: "Active",
  },
];

const verticalAlignColumns: TableColumn[] = [
  {
    id: "member",
    title: "Member",
    widthPercentage: "42%",
    verticalAlign: "top",
    customRender: (rowData: TableRow) => (
      <MediaObject
        margin="0"
        padding="0"
        title={String(rowData.name)}
        subtitle={String(rowData.role)}
        description={String(rowData.bio)}
        mediaAvatar={String(rowData.name)}
        mediaAvatarCodeText={String(rowData.initials)}
        descriptionLineClamp={3}
      />
    ),
  },
  {
    id: "department",
    title: "Department",
    widthPercentage: "18%",
    verticalAlign: "top",
  },
  {
    id: "status",
    title: "Status",
    widthPercentage: "16%",
    textAlign: "center",
    verticalAlign: "middle",
    customRender: (rowData: TableRow) => (
      <Badge
        label={String(rowData.status)}
        variant={rowData.status === "Active" ? "success" : "warning"}
      />
    ),
  },
  {
    id: "actions",
    title: "",
    widthPercentage: "10%",
    textAlign: "right",
    verticalAlign: "middle",
    customRender: (rowData: TableRow) => <RowActionsCell row={rowData} />,
  },
];

export const CellVerticalAlignment = {
  name: "Cell vertical alignment",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "Rows mix tall MediaObject cells with compact badge and action columns. `cellVerticalAlign` defaults to `\"top\"`; the status and actions columns override with `verticalAlign=\"middle\"` so badges and menu triggers stay centered when a neighbor cell wraps to multiple lines. Resize the canvas or compare row 2 (long bio) with row 3 (short bio) to see the effect.",
      },
    },
  },
  argTypes: {
    cellVerticalAlign: {
      options: ["top", "middle", "bottom"],
      control: { type: "inline-radio" },
    },
    onRowClick: { action: "onRowClick" },
  },
  args: {
    cellVerticalAlign: "top",
  },
  render: (args: Pick<TableProps, "cellVerticalAlign" | "onRowClick">) => (
    <Container width="full" display="flex" gap="4">
      <Container width="full">
        <Caption>
          Change cellVerticalAlign in the controls. Status and actions stay
          centred because their columns set verticalAlign.
        </Caption>
        <Table
          columns={verticalAlignColumns}
          data={verticalAlignData}
          cellVerticalAlign={args.cellVerticalAlign}
          onRowClick={args.onRowClick}
          hidePagination
        />
      </Container>
    </Container>
  ),
};

export default meta;

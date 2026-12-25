import { useState } from "react";

export type CollapsedGroups = Record<string, boolean>;

/**
 * Collapse state keyed by group id, controlled when `controlled` is given and
 * kept locally otherwise. `setGroupCollapsed` always reports via `onToggle`.
 */
export function useCollapsedGroups(
  controlled: CollapsedGroups | undefined,
  onToggle?: (groupId: string, collapsed: boolean) => void,
): [CollapsedGroups, (groupId: string, collapsed: boolean) => void] {
  const [local, setLocal] = useState<CollapsedGroups>({});

  const setGroupCollapsed = (groupId: string, collapsed: boolean) => {
    if (!controlled) {
      setLocal((prev) => ({ ...prev, [groupId]: collapsed }));
    }
    onToggle?.(groupId, collapsed);
  };

  return [controlled ?? local, setGroupCollapsed];
}

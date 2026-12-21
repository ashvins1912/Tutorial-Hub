import { useRef } from 'react';
import type { LucideIcon } from 'lucide-react';
import { SegmentedTabBar, type SegmentedTabItem } from '../ui';

export interface TabGroupDefinition<T extends string = string> {
  id: string;
  label: string;
  shortLabel?: string;
  icon?: LucideIcon;
  items: ReadonlyArray<SegmentedTabItem<T>>;
}

export interface GroupedTabNavigatorProps<T extends string = string> {
  ariaLabel: string;
  activeTab: T;
  onChange: (tabId: T) => void;
  groups: ReadonlyArray<TabGroupDefinition<T>>;
  className?: string;
}

/**
 * Two-level studio tab navigator that groups large flat tab bars into crisp
 * primary categories with per-category last-visited tab memory. When a group
 * contains only one item, the secondary sub-tab row is omitted automatically.
 */
export function GroupedTabNavigator<T extends string>({
  ariaLabel,
  activeTab,
  onChange,
  groups,
  className = '',
}: GroupedTabNavigatorProps<T>) {
  const lastActiveByGroupRef = useRef<Record<string, T>>({});

  const activeGroup =
    groups.find((group) => group.items.some((item) => item.id === activeTab)) ?? groups[0];

  if (activeGroup) {
    lastActiveByGroupRef.current[activeGroup.id] = activeTab;
  }

  const handleGroupChange = (groupId: string) => {
    const targetGroup = groups.find((g) => g.id === groupId);
    if (!targetGroup || targetGroup.items.length === 0) return;
    const remembered = lastActiveByGroupRef.current[groupId];
    const validRemembered =
      remembered && targetGroup.items.some((item) => item.id === remembered)
        ? remembered
        : targetGroup.items[0].id;
    onChange(validRemembered);
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <SegmentedTabBar
        ariaLabel={ariaLabel}
        activeTab={activeGroup?.id ?? null}
        onChange={handleGroupChange}
        tabs={groups.map((group) => ({
          id: group.id,
          label: group.label,
          shortLabel: group.shortLabel,
          icon: group.icon,
          count: group.items.length > 1 ? group.items.length : undefined,
        }))}
      />

      {activeGroup && activeGroup.items.length > 1 && (
        <SegmentedTabBar
          ariaLabel={`${activeGroup.label} sections`}
          size="xs"
          activeTab={activeTab}
          onChange={onChange}
          tabs={activeGroup.items}
          className="bg-slate-50/80 dark:bg-slate-950/60"
        />
      )}
    </div>
  );
}

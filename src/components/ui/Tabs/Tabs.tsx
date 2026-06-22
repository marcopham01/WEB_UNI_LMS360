import React, { useState } from "react";
import { TabGroup, TabList, Tab, TabPanels, TabPanel } from "@headlessui/react";
import clsx from "clsx";

export interface TabItem {
  id: string;
  title: string;
  content: React.ReactNode;
}

export interface TabsProps {
  tabs: TabItem[];
  defaultIndex?: number;
  selectedIndex?: number;
  onChange?: (index: number) => void;
  className?: string;
  tabListClassName?: string;
  tabClassName?: string;
  tabPanelClassName?: string;
}

export function Tabs({
  tabs,
  defaultIndex = 0,
  selectedIndex,
  onChange,
  className,
  tabListClassName,
  tabClassName,
  tabPanelClassName,
}: TabsProps) {
  const [internalSelectedIndex, setInternalSelectedIndex] =
    useState(defaultIndex);

  const isControlled = selectedIndex !== undefined;
  const currentIndex = isControlled ? selectedIndex : internalSelectedIndex;

  const handleChange = (index: number) => {
    if (!isControlled) {
      setInternalSelectedIndex(index);
    }
    onChange?.(index);
  };

  return (
    <div className={clsx("w-full", className)}>
      <TabGroup selectedIndex={currentIndex} onChange={handleChange}>
        <TabList
          className={clsx("dark:border-dark-500 flex", tabListClassName)}
        >
          {tabs.map((tab) => (
            <Tab
              key={tab.id}
              className={({ selected }: { selected: boolean }) =>
                clsx(
                  "px-4 py-2 text-sm font-medium transition-colors duration-200",
                  "focus:outline-none",
                  "border-b-2",
                  selected
                    ? "border-primary-600 text-primary-600 dark:border-primary-500 dark:text-primary-400"
                    : "dark:text-dark-400 dark:hover:text-dark-200 text-gray-500 hover:border-gray-300 hover:text-gray-700",
                  tabClassName,
                )
              }
            >
              {tab.title}
            </Tab>
          ))}
        </TabList>

        <TabPanels className="mt-4">
          {tabs.map((tab) => (
            <TabPanel
              key={tab.id}
              className={clsx("focus:outline-none", tabPanelClassName)}
            >
              {tab.content}
            </TabPanel>
          ))}
        </TabPanels>
      </TabGroup>
    </div>
  );
}

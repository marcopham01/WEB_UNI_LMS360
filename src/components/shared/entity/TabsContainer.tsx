import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import clsx from "clsx";
import React from "react";

export interface TabItem {
  id: React.Key;
  title: React.ReactNode;
  content: React.ReactNode;
}

interface TabsContainerProps {
  tabs: TabItem[];
}

export function TabsContainer({ tabs }: TabsContainerProps) {
  return (
    <div className="max-w-full">
      <TabGroup>
        <div className="hide-scrollbar overflow-x-auto">
          <div className="dark:border-dark-600 w-max min-w-full border-b-2 border-gray-200">
            <TabList className="-mb-0.5 flex">
              {tabs.map((tab) => (
                <Tab
                  key={tab.id}
                  className={({ selected }) =>
                    clsx(
                      "shrink-0 border-b-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors",
                      selected
                        ? "border-primary-500 text-primary-600 dark:text-primary-400"
                        : "dark:text-dark-400 dark:hover:border-dark-500 dark:hover:text-dark-200 border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700",
                    )
                  }
                >
                  {tab.title}
                </Tab>
              ))}
            </TabList>
          </div>
        </div>

        <TabPanels className="border-primary-500 dark:border-primary-400 mx-auto mt-6 max-w-5xl rounded-md border">
          {tabs.map((tab) => (
            <TabPanel key={tab.id}>{tab.content}</TabPanel>
          ))}
        </TabPanels>
      </TabGroup>
    </div>
  );
}

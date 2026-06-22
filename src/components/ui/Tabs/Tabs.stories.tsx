import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Tabs, type TabItem } from "./Tabs";

const meta: Meta<typeof Tabs> = {
  title: "UI/Tabs",
  component: Tabs,
  parameters: {
    layout: "padded",
  },
  tags: ["autodocs"],
  argTypes: {
    defaultIndex: {
      control: "number",
      description: "Default selected tab index",
    },
    selectedIndex: {
      control: "number",
      description: "Controlled selected tab index",
    },
    onChange: {
      action: "changed",
      description: "Callback when tab changes",
    },
  },
};

export default meta;
type Story = StoryObj<typeof Tabs>;

const sampleTabs: TabItem[] = [
  {
    id: "tab-1",
    title: "Tab 1",
    content: (
      <div className="dark:bg-dark-800 rounded-lg bg-gray-50 p-4">
        <h3 className="mb-2 text-lg font-semibold">Content for Tab 1</h3>
        <p className="dark:text-dark-300 text-gray-600">
          This is the content for the first tab. You can put any React component
          here.
        </p>
      </div>
    ),
  },
  {
    id: "tab-2",
    title: "Tab 2",
    content: (
      <div className="dark:bg-dark-800 rounded-lg bg-gray-50 p-4">
        <h3 className="mb-2 text-lg font-semibold">Content for Tab 2</h3>
        <p className="dark:text-dark-300 text-gray-600">
          This is the content for the second tab. It can contain forms, lists,
          or any other components.
        </p>
        <ul className="mt-2 list-inside list-disc">
          <li>Item 1</li>
          <li>Item 2</li>
          <li>Item 3</li>
        </ul>
      </div>
    ),
  },
  {
    id: "tab-3",
    title: "Tab 3",
    content: (
      <div className="dark:bg-dark-800 rounded-lg bg-gray-50 p-4">
        <h3 className="mb-2 text-lg font-semibold">Content for Tab 3</h3>
        <p className="dark:text-dark-300 text-gray-600">
          This is the content for the third tab. You can have as many tabs as
          needed.
        </p>
      </div>
    ),
  },
];

export const Default: Story = {
  args: {
    tabs: sampleTabs,
  },
};

export const WithDefaultIndex: Story = {
  args: {
    tabs: sampleTabs,
    defaultIndex: 1,
  },
};

export const Controlled: Story = {
  args: {
    tabs: sampleTabs,
    selectedIndex: 2,
  },
  render: (args) => {
    const [selectedIndex, setSelectedIndex] = React.useState(2);
    return (
      <Tabs
        {...args}
        selectedIndex={selectedIndex}
        onChange={setSelectedIndex}
      />
    );
  },
};

export const CustomStyling: Story = {
  args: {
    tabs: sampleTabs,
    className: "max-w-2xl",
    tabListClassName: "bg-gray-100 dark:bg-dark-700 rounded-t-lg p-1",
    tabClassName: "rounded-md",
    tabPanelClassName: "p-6",
  },
};

export const ManyTabs: Story = {
  args: {
    tabs: Array.from({ length: 8 }, (_, i) => ({
      id: `tab-${i + 1}`,
      title: `Tab ${i + 1}`,
      content: (
        <div className="dark:bg-dark-800 rounded-lg bg-gray-50 p-4">
          <h3 className="mb-2 text-lg font-semibold">
            Content for Tab {i + 1}
          </h3>
          <p className="dark:text-dark-300 text-gray-600">
            This is the content for tab number {i + 1}.
          </p>
        </div>
      ),
    })),
  },
};

import type { Meta, StoryObj } from "@storybook/react";
import {
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
} from "@/components/ui/Accordion";

const meta = {
  title: "UI/Accordion",
  component: Accordion,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  render: () => (
    <div className="w-[360px]">
      <Accordion defaultValue={"item-1"}>
        <AccordionItem value="item-1" className="border-b border-gray-200">
          <AccordionButton className="w-full py-3 text-left">
            Item 1
          </AccordionButton>
          <AccordionPanel className="p-3 text-sm text-gray-600">
            Content for item 1
          </AccordionPanel>
        </AccordionItem>
        <AccordionItem value="item-2" className="border-b border-gray-200">
          <AccordionButton className="w-full py-3 text-left">
            Item 2
          </AccordionButton>
          <AccordionPanel className="p-3 text-sm text-gray-600">
            Content for item 2
          </AccordionPanel>
        </AccordionItem>
      </Accordion>
    </div>
  ),
};

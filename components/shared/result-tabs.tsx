import type { ReactNode } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type ResultTabItem = {
  value: string;
  label: string;
  content: ReactNode;
};

type ResultTabsProps = {
  defaultValue: string;
  items: ResultTabItem[];
};

export function ResultTabs({ defaultValue, items }: ResultTabsProps) {
  return (
    <Tabs defaultValue={defaultValue}>
      <TabsList className="w-full justify-start overflow-x-auto">
        {items.map((item) => (
          <TabsTrigger key={item.value} value={item.value}>
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {items.map((item) => (
        <TabsContent key={item.value} value={item.value}>
          {item.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}

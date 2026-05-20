import * as React from "react";

type TabsContextType = {
  value: string;
  setValue: (v: string) => void;
};

const TabsContext = React.createContext<TabsContextType | undefined>(undefined);

export function Tabs({
  defaultValue,
  children,
}: {
  defaultValue: string;
  children: React.ReactNode;
}) {
  const [value, setValue] = React.useState(defaultValue);
  return (
    <TabsContext.Provider value={{ value, setValue }}>
      <div>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`flex rounded-lg overflow-hidden bg-gray-200 dark:bg-white/10 text-sm font-medium ${className || ""}`}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({
  value,
  children,
  disabled,
  className,
}: {
  value: string;
  children: React.ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  const ctx = React.useContext(TabsContext);
  if (!ctx) throw new Error("TabsTrigger must be used inside Tabs");

  const active = ctx.value === value;
  const baseClasses =
    "flex-1 text-center py-2 cursor-pointer select-none transition-colors";

  return (
    <button
      onClick={() => !disabled && ctx.setValue(value)}
      disabled={disabled}
      className={`${baseClasses} ${
        active
          ? "bg-white text-black dark:bg-gray-100 dark:text-black font-semibold"
          : "text-gray-600 dark:text-gray-300 hover:bg-gray-300/20"
      } ${disabled ? "opacity-40 cursor-not-allowed" : ""} ${className || ""}`}
    >
      {children}
    </button>
  );
}

export function TabsContent({
  value,
  children,
  className,
}: {
  value: string;
  children: React.ReactNode;
  className?: string;
}) {
  const ctx = React.useContext(TabsContext);
  if (!ctx) throw new Error("TabsContent must be used inside Tabs");
  if (ctx.value !== value) return null;
  return <div className={className}>{children}</div>;
}

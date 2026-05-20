import { cn } from "../../utils";
export function Button({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "default" | "outline" }) {
const variant = (props as any).variant || "default";
return (
<button {...props} className={cn("rounded-2xl px-4 py-2 text-sm font-medium transition shadow hover:opacity-90", variant === "outline" ? "border border-white/20 bg-transparent" : "bg-white text-black", className)} />
);
}
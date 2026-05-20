export function Card({ className = "", children }: any) { return <div className={`rounded-2xl bg-white/10 p-4 shadow ${className}`}>{children}</div>; }
export function CardHeader({ children }: any) { return <div className="mb-2 flex items-center justify-between gap-2">{children}</div>; }
export function CardContent({ children }: any) { return <div>{children}</div>; }
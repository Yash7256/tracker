export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="flex animate-fade-up flex-col gap-6">{children}</div>;
}

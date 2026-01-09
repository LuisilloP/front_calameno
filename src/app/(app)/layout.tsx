import { LayoutContent } from "@/components/LayoutContent";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <LayoutContent>{children}</LayoutContent>;
}

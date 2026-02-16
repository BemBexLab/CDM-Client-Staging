import ClientLayoutWrapper from "@/components/ClientSideLayoutWrapper";

export default function LayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ClientLayoutWrapper>{children}</ClientLayoutWrapper>;
}

import { notFound } from "next/navigation";
import DashboardWorkspace, { type DashboardSection } from "../workspace";

const sections: DashboardSection[] = ["profile", "projects", "research", "sharing"];

export default async function DashboardSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!sections.includes(section as DashboardSection)) notFound();
  return <DashboardWorkspace section={section as DashboardSection} />;
}

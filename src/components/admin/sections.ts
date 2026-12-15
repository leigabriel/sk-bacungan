import {
  Activity,
  ChartBar,
  DocumentText,
  Grid,
  Messages,
  Setting,
  UserId,
  Users,
  Volume,
  Wallet,
} from "reicon-react";
import type { ComponentType } from "react";

export type AdminSection = {
  href: string;
  label: string;
  blurb: string;
  Icon: ComponentType<{ size?: number; "aria-hidden"?: boolean | "true" }>;
};

export const adminGroups: { title: string; items: AdminSection[] }[] = [
  {
    title: "Main menu",
    items: [
      { href: "/admin", label: "Overview", blurb: "Totals, charts, and recent activity.", Icon: Grid },
      { href: "/admin/announcements", label: "Announcements", blurb: "News and events for residents.", Icon: Volume },
      { href: "/admin/blogs", label: "Blogs and Articles", blurb: "Stories from the SK.", Icon: DocumentText },
      { href: "/admin/transparency", label: "Transparency", blurb: "Budgets, spending, and reports.", Icon: Wallet },
      { href: "/admin/officials", label: "SK Officials", blurb: "The council shown on the website.", Icon: UserId },
    ],
  },
  {
    title: "Community",
    items: [
      { href: "/admin/residents", label: "Resident Management", blurb: "Search accounts and set their status.", Icon: Users },
      { href: "/admin/community", label: "Community Management", blurb: "Messages and reports from residents.", Icon: Messages },
    ],
  },
  {
    title: "Insights",
    items: [
      { href: "/admin/reports", label: "Reports and Analytics", blurb: "Export or print summaries.", Icon: ChartBar },
      { href: "/admin/logs", label: "Activity Logs", blurb: "Who changed what, and when.", Icon: Activity },
    ],
  },
  {
    title: "Settings",
    items: [
      { href: "/admin/settings", label: "Settings", blurb: "Your profile, site details, and security.", Icon: Setting },
    ],
  },
];

export const adminSections = adminGroups.flatMap((group) => group.items);

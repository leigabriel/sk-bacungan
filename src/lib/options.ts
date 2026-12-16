import type { OfficialRole } from "@/lib/database";

/** Controlled document types for the Transparency page. */
export const documentTypes = [
  "CBYDP",
  "ABYIP",
  "Annual SK budget",
  "Supplemental budget",
  "Quarterly statement of receipts and expenditures",
  "Annual financial report",
  "Project accomplishment report",
  "SK resolution",
  "Other",
] as const;

export const reportingPeriods = ["Q1", "Q2", "Q3", "Q4", "Annual"] as const;

/** The Secretary and Treasurer are appointed, not elected members. */
export const officialRoles: { value: OfficialRole; label: string }[] = [
  { value: "chairperson", label: "SK Chairperson" },
  { value: "member", label: "SK Member (elected)" },
  { value: "secretary", label: "SK Secretary (appointed)" },
  { value: "treasurer", label: "SK Treasurer (appointed)" },
];

/** Display order: Chairperson, members, Secretary, Treasurer. */
export const roleRank: Record<string, number> = {
  chairperson: 0,
  member: 1,
  secretary: 2,
  treasurer: 3,
};

export const publishOptions = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

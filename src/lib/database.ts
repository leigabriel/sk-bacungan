export type Role = "admin" | "resident";
export type PublishStatus = "draft" | "published" | "archived";

export type Profile = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  address: string | null;
  role: Role;
  status: "active" | "inactive";
  notify_messages: boolean;
  created_at: string;
};

export type Category = {
  id: string;
  kind: "announcement" | "blog";
  name: string;
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  category_id: string | null;
  event_date: string | null;
  venue: string | null;
  attachment_url: string | null;
  status: PublishStatus;
  published_at: string | null;
  created_at: string;
};

export type Blog = {
  id: string;
  title: string;
  excerpt: string;
  body: string;
  image_url: string | null;
  category_id: string | null;
  tags: string[];
  status: PublishStatus;
  published_at: string | null;
  created_at: string;
};

export type Official = {
  id: string;
  full_name: string;
  position: string;
  committee: string | null;
  image_url: string | null;
  term_start: string | null;
  term_end: string | null;
  contact: string | null;
  sort_order: number;
  status: PublishStatus;
};

export type Budget = {
  id: string;
  fiscal_year: number;
  total_amount: number;
  notes: string | null;
  published: boolean;
  created_at: string;
};

export type Allocation = {
  id: string;
  budget_id: string;
  category: string;
  amount: number;
};

export type Project = {
  id: string;
  name: string;
  description: string;
  status: "planned" | "ongoing" | "completed" | "cancelled";
  budget: number;
  start_date: string | null;
  end_date: string | null;
  published: boolean;
};

export type Transaction = {
  id: string;
  type: "income" | "expense";
  amount: number;
  occurred_on: string;
  source: string | null;
  description: string;
  allocation_id: string | null;
  project_id: string | null;
  attachment_url: string | null;
  published: boolean;
  created_at: string;
};

export type SkDocument = {
  id: string;
  title: string;
  category: string;
  fiscal_year: number | null;
  description: string;
  file_url: string | null;
  published: boolean;
  created_at: string;
};

export type Message = {
  id: string;
  user_id: string | null;
  name: string;
  email: string;
  message: string;
  status: "new" | "in_review" | "resolved" | "archived";
  admin_note: string | null;
  created_at: string;
};

export type Settings = {
  id: number;
  contact_email: string | null;
  contact_phone: string | null;
  facebook_url: string | null;
  office_address: string;
  accept_messages: boolean;
};

export type ActivityLog = {
  id: number;
  actor_name: string;
  action: string;
  entity: string;
  label: string | null;
  created_at: string;
};

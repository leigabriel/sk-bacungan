export type Role = "admin" | "resident";
export type OfficialRole = "chairperson" | "member" | "secretary" | "treasurer";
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
  deleted_at: string | null;
  is_event: boolean;
  event_start_time: string | null;
  event_end_time: string | null;
  organizer: string | null;
  registration_info: string | null;
  registration_url: string | null;
  contact_info: string | null;
  author: string | null;
  image_url: string | null;
  expires_at: string | null;
  event_status: "scheduled" | "cancelled";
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
  deleted_at: string | null;
  slug: string | null;
  author_name: string | null;
  author_role: string | null;
  image_alt: string | null;
  image_caption: string | null;
  image_credit: string | null;
  seo_description: string | null;
  featured: boolean;
  related_project_id: string | null;
  related_announcement_id: string | null;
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
  deleted_at: string | null;
  role: OfficialRole | null;
  bio: string | null;
  responsibilities: string | null;
  public_email: string | null;
  profile_url: string | null;
};

export type Budget = {
  id: string;
  fiscal_year: number;
  total_amount: number;
  notes: string | null;
  published: boolean;
  created_at: string;
  deleted_at: string | null;
  source_of_funds: string | null;
  approval_date: string | null;
  resolution_url: string | null;
};

export type Allocation = {
  id: string;
  budget_id: string;
  category: string;
  amount: number;
  deleted_at: string | null;
  expected_result: string | null;
  abyip_reference: string | null;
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
  deleted_at: string | null;
  objectives: string | null;
  location: string | null;
  beneficiaries: string | null;
  expected_output: string | null;
  actual_output: string | null;
  actual_expenditure: number | null;
  allocation_id: string | null;
  image_url: string | null;
  document_url: string | null;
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
  deleted_at: string | null;
  payee: string | null;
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
  deleted_at: string | null;
  reporting_period: string | null;
  reference_no: string | null;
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

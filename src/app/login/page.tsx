import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/AuthScreen";

export const metadata: Metadata = {
  title: "Login — SK Barangay Bacungan",
  description: "Log in or register with SK Barangay Bacungan.",
};

export default function LoginPage() {
  return <AuthScreen />;
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import StudentForm from "../_components/StudentForm";
import { getCurrentUser } from "@/lib/api";

export const metadata: Metadata = {
  title: "Create Student | Student Profiles",
};

export default async function NewStudentPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }
  return <StudentForm mode="create" />;
}

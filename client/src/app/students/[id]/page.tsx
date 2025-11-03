import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getStudent } from "@/lib/api";
import StudentProfile from "../_components/StudentProfile";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export const metadata: Metadata = {
  title: "Student Profile | Student Profiles",
};

export default async function StudentProfilePage({ params }: Props) {
  try {
    const { id } = await params;
    const student = await getStudent(id);

    if (!student) {
      notFound();
    }

    return <StudentProfile student={student} />;
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      redirect("/auth/login");
    }
    throw error;
  }
}

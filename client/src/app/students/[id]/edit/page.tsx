import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import StudentForm from "../../_components/StudentForm";
import { getStudent } from "@/lib/api";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export const metadata: Metadata = {
  title: "Edit Student | Student Profiles",
};

export default async function EditStudentPage({ params }: Props) {
  try {
    const { id } = await params;
    const student = await getStudent(id);

    if (!student) {
      notFound();
    }

    return <StudentForm mode="edit" student={student} />;
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      redirect("/auth/login");
    }
    throw error;
  }
}

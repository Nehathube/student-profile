'use client';

import Link from "next/link";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import dayjs from "dayjs";
import { deleteStudent, toImageUrl } from "@/lib/api";
import type { Student } from "@/types/student";

type Props = {
  student: Student;
};

const StudentProfile = ({ student }: Props) => {
  const router = useRouter();

  const handleDelete = async () => {
    const confirmation = await Swal.fire({
      title: "Delete this profile?",
      text: "This action will permanently remove the student and their photo.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#1e293b",
      confirmButtonText: "Yes, delete",
    });
    if (!confirmation.isConfirmed) {
      return;
    }
    try {
      await deleteStudent(student._id || student.studentId);
      await Swal.fire({
        title: "Deleted",
        text: "Student profile removed successfully.",
        icon: "success",
        confirmButtonColor: "#1e293b",
      });
      router.push("/students");
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete";
      Swal.fire({
        title: "Error",
        text: message,
        icon: "error",
        confirmButtonColor: "#1e293b",
      });
    }
  };

  const detailItems: Array<{ label: string; value: string | null }> = [
    { label: "Student ID", value: student.studentId },
    { label: "Email", value: student.email },
    { label: "Mobile", value: student.mobile },
    { label: "Alternate Mobile", value: student.alternateMobile || null },
    { label: "Date of Birth", value: dayjs(student.dob).format("DD MMM YYYY") },
    { label: "Gender", value: student.gender },
    { label: "Course", value: student.course },
    { label: "Batch", value: student.batch },
    {
      label: "Enrollment Date",
      value: dayjs(student.enrollmentDate).format("DD MMM YYYY"),
    },
    { label: "Roll Number", value: student.rollNumber || null },
    { label: "Guardian", value: student.guardianName },
    {
      label: "Emergency Contact",
      value: `${student.emergencyContactName} (${student.emergencyContactNumber})`,
    },
    { label: "Guardian Email", value: student.guardianEmail || null },
    { label: "Blood Group", value: student.bloodGroup || null },
    {
      label: "Skills",
      value: student.skills.length > 0 ? student.skills.join(", ") : null,
    },
    {
      label: "Languages",
      value: student.languages.length > 0 ? student.languages.join(", ") : null,
    },
    { label: "Previous Education", value: student.previousEducation || null },
    {
      label: "Percentage / CGPA",
      value:
        typeof student.percentage === "number" ? `${student.percentage}` : null,
    },
    { label: "Hobbies", value: student.hobbies || null },
    {
      label: "Address",
      value: [
        student.addressLine1,
        student.addressLine2,
        `${student.city}, ${student.state}`,
        `${student.country} - ${student.pin}`,
      ]
        .filter(Boolean)
        .join(", "),
    },
  ];

  const socialLinks = [
    { label: "LinkedIn", value: student.socialLinks?.linkedIn },
    { label: "GitHub", value: student.socialLinks?.github },
    { label: "Portfolio", value: student.socialLinks?.portfolio },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-wide text-slate-300">Student Profile</p>
            <h1 className="text-3xl font-semibold text-white">{student.fullName}</h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/students"
              className="inline-flex items-center gap-2 rounded-md border border-white/30 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 7h14" />
                <path d="M5 12h14" />
                <path d="M5 17h14" />
              </svg>
              <span>Back to List</span>
            </Link>
            <Link
              href={`/students/${student._id}/edit`}
              className="inline-flex items-center gap-2 rounded-md bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3l-11 11-4 1 1-4 11-11z" />
                <path d="M15.5 5.5l3 3" />
                <path d="M5 21h14" />
              </svg>
              <span>Edit Profile</span>
            </Link>
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-2 rounded-md bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-400"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 7h12" />
                <path d="M10 11v6" />
                <path d="M14 11v6" />
                <path d="M9 7V4h6v3" />
                <path d="M7 7v12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V7" />
              </svg>
              <span>Delete Profile</span>
            </button>
          </div>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[300px,1fr]">
        <div className="space-y-4">
          <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <img
              src={toImageUrl(student.photoUrl)}
              alt={student.fullName}
              className="h-48 w-48 rounded-full object-cover shadow-lg ring-4 ring-slate-100"
            />
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-700">Quick Info</h2>
            <p className="mt-2 text-sm text-slate-500">
              Created {dayjs(student.createdAt).format("DD MMM YYYY")} • Updated {" "}
              {dayjs(student.updatedAt).format("DD MMM YYYY")}
            </p>
          </div>
        </div>
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Profile Details</h2>
            <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2">
              {detailItems.map(item => (
                <div key={item.label} className="border-b border-slate-100 pb-4">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {item.label}
                  </dt>
                  <dd className="mt-1 text-sm text-slate-700">
                    {item.value && item.value.trim() ? item.value : "-"}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Social Links</h2>
            <ul className="mt-4 space-y-3">
              {socialLinks.map(link => (
                <li key={link.label} className="text-sm">
                  <span className="font-semibold text-slate-700">{link.label}:</span>{" "}
                  {link.value ? (
                    <a
                      href={link.value}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-900 underline underline-offset-2"
                    >
                      {link.value}
                    </a>
                  ) : (
                    <span className="text-slate-400">Not provided</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;

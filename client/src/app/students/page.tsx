import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getStudents } from "@/lib/api";
import StudentsTable from "./_components/StudentsTable";

export const metadata: Metadata = {
  title: "Students | Student Profiles",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  try {
    const params = await searchParams;
    const pageParam = Array.isArray(params.page) ? params.page[0] : params.page;
    const pageSizeParam = Array.isArray(params.pageSize)
      ? params.pageSize[0]
      : params.pageSize;
    const searchParam = Array.isArray(params.search) ? params.search[0] : params.search;
    const sortParam = Array.isArray(params.sort) ? params.sort[0] : params.sort;

    const page = Number(pageParam) > 0 ? Number(pageParam) : 1;
    const pageSize = Number(pageSizeParam) > 0 ? Number(pageSizeParam) : 10;
    const sort = sortParam === "name" ? "name" : "recent";

    const students = await getStudents({
      page,
      pageSize,
      search: searchParam ?? undefined,
      sort,
    });

    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-900 shadow-sm">
          <h1 className="text-5xl font-extrabold tracking-tight">Student Directory</h1>
          <p className="mt-2 text-lg text-slate-600">
            Browse all registered students, open profiles, or continue editing their details.
          </p>
        </div>
        <StudentsTable
          students={students.data}
          total={students.total}
          page={students.page}
          pageSize={students.pageSize}
          initialSearch={searchParam ? String(searchParam) : ""}
          initialSort={sort}
        />
      </div>
    );
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      redirect("/auth/login");
    }
    throw error;
  }
}

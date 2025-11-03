'use client';

import { useEffect, useMemo, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Swal from "sweetalert2";
import { deleteStudent } from "@/lib/api";
import type { Student } from "@/types/student";

type Props = {
  students: Student[];
  total: number;
  page: number;
  pageSize: number;
  initialSearch: string;
  initialSort: "recent" | "name";
};

const pageSizeOptions = [10, 20, 50];

const StudentsTable = ({
  students,
  total,
  page,
  pageSize,
  initialSearch,
  initialSort,
}: Props) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [sortBy, setSortBy] = useState<"recent" | "name">(initialSort);
  const [currentPageSize, setCurrentPageSize] = useState(pageSize);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setSearchTerm(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    setSortBy(initialSort);
  }, [initialSort]);

  useEffect(() => {
    setCurrentPageSize(pageSize);
  }, [pageSize]);

  const totalPages = useMemo(() => {
    if (total === 0) {
      return 1;
    }
    return Math.max(Math.ceil(total / currentPageSize), 1);
  }, [currentPageSize, total]);

  const updateQuery = (updates: {
    page?: number;
    search?: string;
    sort?: "recent" | "name";
    pageSize?: number;
  }) => {
    const params = new URLSearchParams(searchParams.toString());
    if (updates.search !== undefined) {
      if (updates.search) {
        params.set("search", updates.search);
      } else {
        params.delete("search");
      }
    }
    if (updates.sort) {
      params.set("sort", updates.sort);
    }
    if (updates.pageSize) {
      params.set("pageSize", String(updates.pageSize));
    }
    if (updates.page) {
      params.set("page", String(updates.page));
    }
    startTransition(() => {
      router.push(params.toString() ? `?${params.toString()}` : "");
    });
  };

  const handleDelete = async (student: Student) => {
    const confirmation = await Swal.fire({
      title: "Delete this profile?",
      text: `${student.fullName}'s profile and photo will be permanently removed.`,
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
      setDeletingId(student._id);
      await deleteStudent(student._id || student.studentId);
      await Swal.fire({
        title: "Deleted",
        text: "Student profile removed successfully.",
        icon: "success",
        confirmButtonColor: "#1e293b",
      });
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete";
      Swal.fire({
        title: "Error",
        text: message,
        icon: "error",
        confirmButtonColor: "#1e293b",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateQuery({ search: searchTerm.trim(), page: 1, pageSize: currentPageSize, sort: sortBy });
  };

  const handleSortChange = (value: "recent" | "name") => {
    setSortBy(value);
    updateQuery({ sort: value, page: 1, pageSize: currentPageSize, search: searchTerm.trim() });
  };

  const handlePageSizeChange = (value: number) => {
    setCurrentPageSize(value);
    updateQuery({ pageSize: value, page: 1, sort: sortBy, search: searchTerm.trim() });
  };

  const handlePageChange = (nextPage: number) => {
    const targetPage = Math.min(Math.max(nextPage, 1), totalPages);
    updateQuery({ page: targetPage, pageSize: currentPageSize, sort: sortBy, search: searchTerm.trim() });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 md:flex-row md:items-center">
          <input
            type="text"
            value={searchTerm}
            onChange={event => setSearchTerm(event.target.value)}
            placeholder="Search by name, email, course, or student ID"
            className="w-full rounded-md border border-slate-400 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder-slate-500 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300 md:w-80"
          />
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center justify-center rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Search
          </button>
        </form>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-3">
          <select
            value={sortBy}
            onChange={event => handleSortChange(event.target.value as "recent" | "name")}
            className="rounded-md border border-slate-400 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
          >
            <option value="recent">Newest first</option>
            <option value="name">Name A-Z</option>
          </select>
          <select
            value={currentPageSize}
            onChange={event => handlePageSizeChange(Number(event.target.value))}
            className="rounded-md border border-slate-400 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
          >
            {pageSizeOptions.map(option => (
              <option key={option} value={option}>
                {option} per page
              </option>
            ))}
          </select>
          <Link
            href="/students/new"
            className="inline-flex items-center rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            + Add Student
          </Link>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Student ID
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Name
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Email
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Mobile
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Course
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Batch
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {students.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <p className="text-lg font-semibold text-slate-700">No students found</p>
                    <p className="text-sm text-slate-500">
                      Try adjusting your search criteria or add a new student.
                    </p>
                  </div>
                </td>
              </tr>
            )}
            {students.map(student => (
              <tr key={student._id} className="hover:bg-slate-50">
                <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                  <Link
                    href={`/students/${student._id}`}
                    className="text-slate-900 underline-offset-2 hover:underline"
                  >
                    {student.studentId}
                  </Link>
                </td>
                <td className="px-4 py-4 text-sm text-slate-700">{student.fullName}</td>
                <td className="px-4 py-4 text-sm text-slate-500">{student.email}</td>
                <td className="px-4 py-4 text-sm text-slate-500">{student.mobile}</td>
                <td className="px-4 py-4 text-sm text-slate-500">{student.course}</td>
                <td className="px-4 py-4 text-sm text-slate-500">{student.batch}</td>
                <td className="px-4 py-4 text-right text-sm">
                  <div className="flex justify-end gap-2">
                    <Link
                      href={`/students/${student._id}`}
                      className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                    >
                      View
                    </Link>
                    <Link
                      href={`/students/${student._id}/edit`}
                      className="rounded-md bg-slate-900 px-3 py-1 text-xs font-semibold text-white transition hover:bg-slate-700"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(student)}
                      disabled={deletingId === student._id}
                      className="rounded-md bg-red-600 px-3 py-1 text-xs font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {deletingId === student._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm md:flex-row">
        <p>
          Showing {students.length === 0 ? 0 : (page - 1) * currentPageSize + 1} -
          {Math.min(page * currentPageSize, total)} of {total}
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handlePageChange(page - 1)}
            disabled={page <= 1 || isPending}
            className="inline-flex items-center rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Previous
          </button>
          <span className="text-xs font-semibold text-slate-500">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => handlePageChange(page + 1)}
            disabled={page >= totalPages || isPending}
            className="inline-flex items-center rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentsTable;

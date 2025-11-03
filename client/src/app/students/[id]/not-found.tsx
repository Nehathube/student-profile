import Link from "next/link";

export default function StudentNotFound() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
      <h1 className="text-2xl font-semibold text-slate-900">Student not found</h1>
      <p className="mt-3 text-sm text-slate-500">
        The student you are looking for may have been removed or the ID is incorrect.
      </p>
      <div className="mt-6">
        <Link
          href="/students"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          Back to list
        </Link>
      </div>
    </div>
  );
}

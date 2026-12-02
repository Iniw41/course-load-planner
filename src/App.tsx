import { useMemo, useState } from "react";
const MAX_UNITS = 21;

type Course = {
  code: string;
  title: string;
  units: number;
};

type YearGroup = {
  label: string;
  courses: Course[];
};

const yearGroups: YearGroup[] = [
  {
    label: "First Year",
    courses: [
      { code: "CPE 161", title: "Programming Logic and Design", units: 3 },
      { code: "CPE 131", title: "Computer Engineering as a Discipline", units: 1 },
      { code: "MATH 137", title: "Engineering Calculus 1", units: 3 },
      { code: "CHEM 131", title: "Chemistry for Engineers", units: 4 },
      { code: "MATH 031", title: "Mathematics in the Modern World", units: 3 },
      { code: "STS 031", title: "Science, Technology, and Society", units: 3 },
      { code: "PSYCH 031", title: "Understanding the Self", units: 3 },
    ],
  },
  {
    label: "Second Year",
    courses: [
      { code: "CPE 261", title: "Object-Oriented Programming 1 for CPE", units: 3 },
      { code: "MATH 231", title: "Differential Equations", units: 3 },
      { code: "ES 031", title: "Engineering Data Analysis", units: 3 },
      { code: "EE 231", title: "Fundamentals of Electrical Circuits", units: 4 },
      { code: "HUM 031", title: "Art Appreciation", units: 3 },
      { code: "ENGL 014", title: "Technical Writing and Communication", units: 3 },
      { code: "PHIL 031", title: "Ethics", units: 3 },
    ],
  },
  {
    label: "Third Year",
    courses: [
      { code: "CPE 340", title: "Modern System Analysis and Design", units: 3 },
      { code: "CPE 330", title: "Operating Systems", units: 3 },
      { code: "CPE 361", title: "Logic Circuits and Design", units: 4 },
      { code: "CPE 363", title: "Software Design", units: 3 },
      { code: "CPE 331", title: "Data and Digital Communications", units: 3 },
      { code: "CPE 381", title: "Computer Engineering Drafting and Design", units: 3 },
    ],
  },
];

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="size-5"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}
function CourseCard({
  course,
  hidden,
  activeUnits,
  onEnrollmentChange,
}: {
  course: Course;
  hidden: boolean;
  activeUnits: number;
  onEnrollmentChange: (unitsDelta: number, courseDelta: number) => void;
}) {
  const [enrolled, setEnrolled] = useState(false);
  const wouldOverload = !enrolled && activeUnits + course.units > MAX_UNITS;

  function toggleEnrollment() {
    const nextEnrolled = !enrolled;
    setEnrolled(nextEnrolled);
    onEnrollmentChange(nextEnrolled ? course.units : -course.units, nextEnrolled ? 1 : -1);
  }

  return (
    <article
      hidden={hidden}
      className={`group flex min-h-64 flex-col rounded-2xl border p-5 shadow-[0_8px_30px_rgba(66,20,84,0.06)] transition duration-200 sm:p-6 ${
        enrolled
          ? "border-[#802C62] bg-[#802C62]/5"
          : "border-[#421454]/15 bg-white hover:-translate-y-0.5 hover:border-[#802C62]/50 hover:shadow-[0_14px_36px_rgba(66,20,84,0.11)]"
      }`}
    >
      <div className="mb-7 flex items-start justify-end">
        <span className="shrink-0 rounded-full border border-[#421454]/15 bg-[#FFD749]/30 px-3 py-1.5 text-sm font-bold text-[#421454]">
          {course.units} {course.units === 1 ? "unit" : "units"}
        </span>
      </div>

      <div className="mb-8">
        <h3 className="text-2xl font-bold tracking-tight text-[#421454]">{course.code}</h3>
        <p className="mt-2 max-w-md leading-relaxed text-slate-600">{course.title}</p>
      </div>

            <button
        type="button"
        onClick={toggleEnrollment}
        disabled={wouldOverload}
        aria-pressed={enrolled}
        title={wouldOverload ? `Enrolling would exceed ${MAX_UNITS} units` : undefined}
        className={`mt-auto flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-base font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFD749]/70 ${
          wouldOverload
            ? "cursor-not-allowed bg-slate-200 text-slate-500"
            : enrolled
              ? "border-2 border-[#802C62] bg-white text-[#802C62] hover:bg-[#802C62]/10 active:scale-[0.98]"
              : "bg-[#421454] text-white shadow-sm hover:bg-[#802C62] active:scale-[0.98]"
        }`}
      >
        {enrolled && <CheckIcon />}
        {wouldOverload
          ? `Over ${MAX_UNITS}-unit limit`
          : enrolled
            ? "Enrolled · Click to drop"
            : "Enroll"}
      </button>
    </article>
  );
}

export default function App() {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"code" | "units">("code");
  const [activeLoad, setActiveLoad] = useState({ units: 0, count: 0 });

  const normalizedQuery = query.trim().toLowerCase();
  const sortedYearGroups = useMemo(
    () =>
      yearGroups.map((group) => ({
        ...group,
        courses: [...group.courses].sort((a, b) =>
          sortBy === "units"
            ? b.units - a.units || a.code.localeCompare(b.code)
            : a.code.localeCompare(b.code),
        ),
      })),
    [sortBy],
  );
  const courseMatches = (course: Course) =>
    course.code.toLowerCase().includes(normalizedQuery) ||
    course.title.toLowerCase().includes(normalizedQuery);
  const matchingCount = sortedYearGroups.reduce(
    (total, group) => total + group.courses.filter(courseMatches).length,
    0,
  );

  function updateLoad(unitsDelta: number, courseDelta: number) {
    setActiveLoad((current) => ({
      units: current.units + unitsDelta,
      count: current.count + courseDelta,
    }));
  }

  const loadTone =
    activeLoad.units === 0
      ? "border-[#421454]/15 bg-white text-slate-700"
      : activeLoad.units > MAX_UNITS
        ? "border-[#FF5B42] bg-[#FF5B42]/10 text-[#421454]"
        : "border-[#FFD749] bg-[#FFD749]/25 text-[#421454]";

  return (
    <main className="min-h-screen bg-[#FBF9FC] text-slate-900">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <header className="border-b border-[#421454]/15 pb-8 sm:pb-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-3 text-sm font-bold tracking-[0.14em] text-[#802C62] uppercase">
                Cebu Institute of Technology — University
              </p>
              <h1 className="text-3xl font-bold tracking-[-0.035em] text-[#421454] sm:text-4xl lg:text-5xl">
                Course Load Planner
              </h1>
              <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">
                CIT-U · BS Computer Engineering
              </p>
            </div>

            <div
              aria-live="polite"
              className={`flex w-full items-center justify-between gap-5 rounded-2xl border px-5 py-4 shadow-sm transition-colors sm:w-auto sm:min-w-64 ${loadTone}`}
            >
              <div>
                <p className="text-xs font-bold tracking-[0.12em] uppercase opacity-75">
                  Active load
                </p>
                <p className="mt-1 text-lg font-bold">
                  {activeLoad.units} {activeLoad.units === 1 ? "unit" : "units"}
                  <span className="px-2 font-normal opacity-40">·</span>
                  {activeLoad.count} {activeLoad.count === 1 ? "course" : "courses"}
                </p>
              </div>
              <span
                aria-hidden="true"
                className={`size-3 shrink-0 rounded-full ${
                  activeLoad.units === 0
                    ? "bg-slate-400"
                    : activeLoad.units > MAX_UNITS
                      ? "bg-[#FF5B42]"
                      : "bg-[#802C62]"
                }`}
              />
            </div>
          </div>
        </header>

        <section aria-labelledby="available-courses" className="pt-8 sm:pt-10">
          <div className="mb-6 flex flex-col gap-5 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="available-courses"
                className="text-xl font-bold tracking-tight text-[#421454]"
              >
                Available courses
              </h2>
              <p className="mt-1 text-slate-600">Build your term one course at a time.</p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <label className="relative block sm:w-72">
                <span className="sr-only">Search courses</span>
                <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[#802C62]">
                  <SearchIcon />
                </span>
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search code or title"
                  className="min-h-12 w-full rounded-xl border border-[#421454]/25 bg-white py-3 pr-4 pl-11 text-base text-slate-900 shadow-sm outline-none placeholder:text-slate-500 focus:border-[#802C62] focus:ring-4 focus:ring-[#FFD749]/50"
                />
              </label>

              <label className="flex min-h-12 items-center gap-2 rounded-xl border border-[#421454]/25 bg-white px-3 text-sm font-semibold text-slate-600 shadow-sm focus-within:border-[#802C62] focus-within:ring-4 focus-within:ring-[#FFD749]/50">
                <span className="shrink-0">Sort by</span>
                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value as "code" | "units")}
                  className="h-full min-w-24 cursor-pointer bg-transparent text-base font-bold text-slate-900 outline-none"
                >
                  <option value="code">Code</option>
                  <option value="units">Units</option>
                </select>
              </label>
            </div>
          </div>

          {matchingCount === 0 && (
            <div
              role="status"
              className="rounded-2xl border border-dashed border-[#421454]/25 bg-white px-6 py-16 text-center"
            >
              <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#FFD749]/35 text-[#802C62]">
                <SearchIcon />
              </div>
              <p className="mt-4 text-lg font-bold text-[#421454]">No courses match your search.</p>
              <p className="mt-1 text-slate-600">Try a course code or a different keyword.</p>
            </div>
          )}

          <div className="space-y-12">
            {sortedYearGroups.map((group, groupIndex) => {
              const groupMatchCount = group.courses.filter(courseMatches).length;

              return (
                <section
                  key={group.label}
                  hidden={groupMatchCount === 0}
                  aria-labelledby={`year-${groupIndex + 1}`}
                >
                  <div className="mb-5 flex items-center gap-4 sm:mb-6">
                    <span className="h-px flex-1 bg-[#421454]/15" />
                    <h2
                      id={`year-${groupIndex + 1}`}
                      className="rounded-full bg-[#421454] px-5 py-2 text-sm font-bold tracking-[0.08em] text-white uppercase"
                    >
                      {group.label}
                    </h2>
                    <span className="h-px flex-1 bg-[#421454]/15" />
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
                    {group.courses.map((course) => (
                      <CourseCard
                        key={course.code}
                        course={course}
                        hidden={!courseMatches(course)}
                        activeUnits={activeLoad.units}
                        onEnrollmentChange={updateLoad}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </section>

        <footer className="mt-10 flex flex-col gap-2 border-t border-[#421454]/15 pt-6 text-sm leading-relaxed text-slate-500 sm:mt-14 sm:flex-row sm:items-center sm:justify-between">
          <p>Plan thoughtfully. Enrollment is not submitted from this page.</p>
          <p>Typical recommended limit: 21 units</p>
        </footer>
      </div>
    </main>
  );
}

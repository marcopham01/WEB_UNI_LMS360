import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import {
  BuildingLibraryIcon,
  BuildingOffice2Icon,
  AcademicCapIcon,
  BookOpenIcon,
  RectangleStackIcon,
  ChevronRightIcon,
  UserGroupIcon,
  UserIcon,
  ListBulletIcon,
  Squares2X2Icon,
  ArrowsPointingOutIcon,
  ArrowsPointingInIcon,
} from "@heroicons/react/24/outline";
import clsx from "clsx";

import { createCrudApi } from "@/apis/modules/crud_api_factory";
import { PageHeader } from "@/components/shared/PageHeader";
import { LoadingBlock } from "@/components/shared/entity/LoadingBlock";

const facultiesApi = createCrudApi("faculties");
const majorsApi = createCrudApi("majors");
const departmentsApi = createCrudApi("departments");
const programsApi = createCrudApi("training_programs");
const lecturersApi = createCrudApi("lecturers");

const PER_PAGE = 1000;

const extractList = (res: unknown): any[] => {
  const r = res as any;
  const root = r?.data?.data ?? r?.data ?? {};
  return root.items ?? root.list ?? (Array.isArray(root) ? root : []);
};
const nameOf = (x: any) =>
  x?.title ?? x?.name ?? x?.program_name ?? x?.user_fullname ?? `#${x?.id}`;

// Order positions so leadership shows first.
const POSITION_RANK: Record<string, number> = {
  "Trưởng khoa": 0,
  "Phó khoa": 1,
  "Phó trưởng khoa": 1,
  "Trưởng bộ môn": 2,
  "Phó bộ môn": 3,
};
const positionRank = (p?: string) =>
  p && p in POSITION_RANK ? POSITION_RANK[p] : 50;

type NodeKind =
  | "school"
  | "faculty"
  | "major"
  | "department"
  | "program"
  | "staff"
  | "person";

interface OrgNode {
  id: string;
  label: string;
  /** Secondary text (code, position…). */
  sub?: string;
  kind: NodeKind;
  to?: string;
  children?: OrgNode[];
}

const KIND_META: Record<
  NodeKind,
  { icon: typeof BuildingLibraryIcon; color: string; bg: string }
> = {
  school: { icon: BuildingLibraryIcon, color: "text-primary-600", bg: "bg-primary-50 dark:bg-primary-900/20" },
  faculty: { icon: BuildingOffice2Icon, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20" },
  major: { icon: AcademicCapIcon, color: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-900/20" },
  department: { icon: RectangleStackIcon, color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-900/20" },
  program: { icon: BookOpenIcon, color: "text-violet-600", bg: "bg-violet-50 dark:bg-violet-900/20" },
  staff: { icon: UserGroupIcon, color: "text-rose-600", bg: "bg-rose-50 dark:bg-rose-900/20" },
  person: { icon: UserIcon, color: "text-slate-600", bg: "bg-slate-100 dark:bg-dark-600" },
};

function collectIds(nodes: OrgNode[], acc: Set<string>) {
  for (const n of nodes) {
    if (n.children?.length) {
      acc.add(n.id);
      collectIds(n.children, acc);
    }
  }
  return acc;
}

// ---------------------------------------------------------------- tree view

function TreeRow({
  node,
  depth,
  expanded,
  onToggle,
}: {
  node: OrgNode;
  depth: number;
  expanded: Set<string>;
  onToggle: (id: string) => void;
}) {
  const navigate = useNavigate();
  const meta = KIND_META[node.kind];
  const Icon = meta.icon;
  const hasChildren = !!node.children?.length;
  const isOpen = expanded.has(node.id);

  return (
    <div>
      <div
        className="dark:hover:bg-dark-700 group flex items-center gap-2 rounded-lg py-2 pr-3 transition-colors hover:bg-gray-50"
        style={{ paddingLeft: `${depth * 1.5 + 0.5}rem` }}
      >
        <button
          type="button"
          onClick={() => hasChildren && onToggle(node.id)}
          className={clsx(
            "flex size-5 shrink-0 items-center justify-center rounded text-gray-400",
            hasChildren ? "hover:text-gray-700 dark:hover:text-dark-100" : "invisible",
          )}
          aria-label={isOpen ? "Thu gọn" : "Mở rộng"}
        >
          <ChevronRightIcon
            className={clsx("size-4 transition-transform", isOpen && "rotate-90")}
          />
        </button>

        <span className={clsx("flex size-8 shrink-0 items-center justify-center rounded-lg", meta.bg)}>
          <Icon className={clsx("size-5", meta.color)} />
        </span>

        <button
          type="button"
          onClick={() => node.to && navigate(node.to)}
          className={clsx(
            "flex min-w-0 flex-1 items-baseline gap-2 text-left",
            node.to && "cursor-pointer",
          )}
        >
          <span className="dark:text-dark-100 truncate text-sm font-medium text-gray-800 group-hover:text-primary-600">
            {node.label}
          </span>
          {node.sub && (
            <span className="dark:text-dark-400 shrink-0 text-xs text-gray-400">
              {node.sub}
            </span>
          )}
        </button>

        {hasChildren && (
          <span className="dark:bg-dark-600 dark:text-dark-200 shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500">
            {node.children!.length}
          </span>
        )}
      </div>

      {hasChildren && isOpen && (
        <div className="dark:border-dark-600 ml-[1.4rem] border-l border-gray-100">
          {node.children!.map((child) => (
            <TreeRow
              key={child.id}
              node={child}
              depth={depth + 1}
              expanded={expanded}
              onToggle={onToggle}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------- diagram view

function DiagramNode({ node }: { node: OrgNode }) {
  const navigate = useNavigate();
  const meta = KIND_META[node.kind];
  const Icon = meta.icon;
  const hasChildren = !!node.children?.length;

  return (
    <li>
      <button
        type="button"
        onClick={() => node.to && navigate(node.to)}
        className={clsx(
          "org-box dark:border-dark-600 dark:bg-dark-800 flex w-fit max-w-[16rem] min-w-[9rem] items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-left shadow-sm",
          node.to && "hover:border-primary-300 cursor-pointer",
        )}
      >
        <span className={clsx("flex size-7 shrink-0 items-center justify-center rounded-md", meta.bg)}>
          <Icon className={clsx("size-4", meta.color)} />
        </span>
        <span className="min-w-0">
          <span className="dark:text-dark-100 block truncate text-xs font-semibold text-gray-800">
            {node.label}
          </span>
          {node.sub && (
            <span className="dark:text-dark-400 block truncate text-[11px] text-gray-400">
              {node.sub}
            </span>
          )}
        </span>
      </button>
      {hasChildren && (
        <ul>
          {node.children!.map((c) => (
            <DiagramNode key={c.id} node={c} />
          ))}
        </ul>
      )}
    </li>
  );
}

const DIAGRAM_CSS = `
.org-diagram { display: flex; flex-direction: column; padding: 0.5rem 1rem 1.5rem; min-width: max-content; }

/* Children list — vertical stack with left border */
.org-diagram ul {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.375rem 0 0.25rem 2.5rem;
  margin-top: 0.375rem;
  position: relative;
  border-left: 2px solid var(--org-line, #e5e7eb);
  list-style: none;
}

/* Horizontal connector from border to each box */
.org-diagram li {
  position: relative;
  list-style: none;
}
.org-diagram li::before {
  content: '';
  position: absolute;
  top: 50%;
  left: -2.5rem;
  width: 2.25rem;
  height: 2px;
  background: var(--org-line, #e5e7eb);
  transform: translateY(-50%);
}

/* Cut the left border after the last child */
.org-diagram li:last-child::after {
  content: '';
  position: absolute;
  top: 50%;
  left: -2.5rem;
  width: 2px;
  bottom: 0;
  background: white;
}

/* Root level — no indent, no connectors */
.org-diagram > ul { padding-left: 0; border-left: none; margin-top: 0.5rem; }
.org-diagram > ul > li::before { display: none; }
.org-diagram > ul > li::after { display: none; }

.dark .org-diagram { --org-line: #475569; }
.dark .org-diagram li:last-child::after { background: #1e293b; }
`;

// --------------------------------------------------------------------- page

export function OrgChartPage() {
  const { t } = useTranslation();
  const [mode, setMode] = useState<"tree" | "diagram">("tree");
  const [zoom, setZoom] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);

  const ZOOM_MIN = 0.3;
  const ZOOM_MAX = 1.5;
  const zoomOut = () => setZoom((z) => Math.max(ZOOM_MIN, +(z - 0.1).toFixed(2)));
  const zoomIn = () => setZoom((z) => Math.min(ZOOM_MAX, +(z + 0.1).toFixed(2)));

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [fullscreen]);

  // faculties/majors/departments accept a large page size (no max binding) and
  // treat per_page=-1 as the default 20, so request a big page to get them all.
  // training_programs/lecturers cap per_page at 100 but honour -1 as "all".
  const q = { retry: false, refetchOnWindowFocus: false, staleTime: 60_000 } as const;
  const faculties = useQuery({ queryKey: ["org-chart", "faculties"], queryFn: () => facultiesApi.list({ per_page: PER_PAGE }), ...q });
  const majors = useQuery({ queryKey: ["org-chart", "majors"], queryFn: () => majorsApi.list({ per_page: PER_PAGE }), ...q });
  const departments = useQuery({ queryKey: ["org-chart", "departments"], queryFn: () => departmentsApi.list({ per_page: PER_PAGE }), ...q });
  const programs = useQuery({ queryKey: ["org-chart", "programs"], queryFn: () => programsApi.list({ per_page: -1 }), ...q });
  const lecturers = useQuery({ queryKey: ["org-chart", "lecturers"], queryFn: () => lecturersApi.list({ per_page: -1 }), ...q });

  const isLoading =
    faculties.isLoading ||
    majors.isLoading ||
    departments.isLoading ||
    programs.isLoading ||
    lecturers.isLoading;

  const { tree, diagramTree, counts } = useMemo(() => {
    const facultyList = extractList(faculties.data);
    const majorList = extractList(majors.data);
    const departmentList = extractList(departments.data);
    const programList = extractList(programs.data);
    const lecturerList = extractList(lecturers.data);

    const programsByMajor = new Map<string, any[]>();
    for (const p of programList) {
      const key = String(p.major_id ?? "");
      (programsByMajor.get(key) ?? programsByMajor.set(key, []).get(key)!).push(p);
    }
    const lecturersByFaculty = new Map<string, any[]>();
    for (const l of lecturerList) {
      const key = String(l.faculty_id ?? "");
      (lecturersByFaculty.get(key) ?? lecturersByFaculty.set(key, []).get(key)!).push(l);
    }

    const buildFaculty = (f: any, withDetail: boolean): OrgNode => {
      const fid = String(f.id);

      const majorChildren: OrgNode[] = majorList
        .filter((m: any) => String(m.faculty_id) === fid)
        .map((m: any) => ({
          id: `major-${m.id}`,
          label: nameOf(m),
          sub: m.code,
          kind: "major" as const,
          to: "/organization/majors",
          children: withDetail
            ? (programsByMajor.get(String(m.id)) ?? []).map((p: any) => ({
                id: `program-${p.id}`,
                label: nameOf(p),
                sub: p.code,
                kind: "program" as const,
                to: "/organization/programs",
              }))
            : undefined,
        }));

      const departmentChildren: OrgNode[] = departmentList
        .filter((d: any) => String(d.faculty_id) === fid)
        .map((d: any) => ({
          id: `department-${d.id}`,
          label: nameOf(d),
          sub: d.code,
          kind: "department" as const,
          to: "/organization/subjects",
        }));

      const facultyStaff = (lecturersByFaculty.get(fid) ?? [])
        .slice()
        .sort((a, b) => positionRank(a.position) - positionRank(b.position));

      const staffNode: OrgNode[] =
        withDetail && facultyStaff.length
          ? [
              {
                id: `staff-${f.id}`,
                label: t("org_chart.staff", "Nhân sự / Chức vụ"),
                kind: "staff" as const,
                children: facultyStaff.map((l: any) => ({
                  id: `person-${l.id}`,
                  label: nameOf(l),
                  sub: [l.position, l.academic_title].filter(Boolean).join(" · ") || undefined,
                  kind: "person" as const,
                  to: "/management-user/teacher",
                })),
              },
            ]
          : [];

      return {
        id: `faculty-${f.id}`,
        label: nameOf(f),
        sub: f.code,
        kind: "faculty" as const,
        to: "/organization/faculties",
        children: [...majorChildren, ...departmentChildren, ...staffNode],
      };
    };

    const schoolName = t("org_chart.school", "Toàn trường");
    const fullTree: OrgNode[] = [
      {
        id: "school-root",
        label: schoolName,
        kind: "school",
        children: facultyList.map((f) => buildFaculty(f, true)),
      },
    ];
    // Diagram keeps it structural (Khoa → Ngành / Bộ môn) so it stays readable.
    const diagram: OrgNode[] = [
      {
        id: "school-root-d",
        label: schoolName,
        kind: "school",
        children: facultyList.map((f) => buildFaculty(f, false)),
      },
    ];

    return {
      tree: fullTree,
      diagramTree: diagram,
      counts: {
        faculties: facultyList.length,
        majors: majorList.length,
        departments: departmentList.length,
        programs: programList.length,
        lecturers: lecturerList.length,
      },
    };
  }, [faculties.data, majors.data, departments.data, programs.data, lecturers.data, t]);

  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(["school-root"]));
  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  const expandAll = () => setExpanded(collectIds(tree, new Set()));
  const collapseAll = () => setExpanded(new Set(["school-root"]));

  const summary = [
    { label: t("org_chart.faculties", "Khoa"), value: counts.faculties, kind: "faculty" as const },
    { label: t("org_chart.majors", "Ngành"), value: counts.majors, kind: "major" as const },
    { label: t("org_chart.departments", "Bộ môn"), value: counts.departments, kind: "department" as const },
    { label: t("org_chart.programs", "Chương trình ĐT"), value: counts.programs, kind: "program" as const },
    { label: t("org_chart.lecturers", "Nhân sự"), value: counts.lecturers, kind: "staff" as const },
  ];

  return (
    <div className="dark:bg-dark-900 min-h-screen bg-gray-50">
      <div className="dark:text-dark-100 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader
          icon={BuildingLibraryIcon}
          title={t("org_chart.page_title", "Sơ đồ tổ chức")}
          subtitle={t("org_chart.page_subtitle", "Cấu trúc Khoa · Ngành · Bộ môn · Chương trình · Nhân sự")}
        />

        {isLoading ? (
          <LoadingBlock text={t("academic_ops.common.loading", "Đang tải...")} />
        ) : (
          <div className="flex w-full flex-col gap-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {summary.map((s) => {
                const m = KIND_META[s.kind];
                const Icon = m.icon;
                return (
                  <div
                    key={s.label}
                    className="dark:border-dark-600 dark:bg-dark-800 flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 shadow-sm"
                  >
                    <span className={clsx("flex size-10 shrink-0 items-center justify-center rounded-lg", m.bg)}>
                      <Icon className={clsx("size-5", m.color)} />
                    </span>
                    <div className="min-w-0">
                      <p className="dark:text-dark-100 text-xl font-semibold text-gray-800">{s.value}</p>
                      <p className="dark:text-dark-400 truncate text-xs text-gray-500">{s.label}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              className={clsx(
                "dark:border-dark-600 dark:bg-dark-800 flex flex-col rounded-lg border border-gray-200 bg-white shadow-sm",
                fullscreen && "fixed inset-0 z-[60] rounded-none",
              )}
            >
              <div className="dark:border-dark-600 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-4 py-3 sm:px-5">
                <h2 className="dark:text-dark-100 text-base font-semibold text-gray-800">
                  {mode === "tree"
                    ? t("org_chart.tree_title", "Cây tổ chức")
                    : t("org_chart.diagram_title", "Sơ đồ tổ chức")}
                </h2>
                <div className="flex items-center gap-3">
                  {mode === "tree" && (
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={expandAll} className="dark:text-dark-200 dark:hover:bg-dark-600 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100">
                        {t("org_chart.expand_all", "Mở rộng tất cả")}
                      </button>
                      <button type="button" onClick={collapseAll} className="dark:text-dark-200 dark:hover:bg-dark-600 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100">
                        {t("org_chart.collapse_all", "Thu gọn")}
                      </button>
                    </div>
                  )}
                  {mode === "diagram" && (
                    <div className="dark:border-dark-600 flex items-center gap-1 rounded-lg border border-gray-200 px-1 py-0.5">
                      <button
                        type="button"
                        onClick={zoomOut}
                        disabled={zoom <= ZOOM_MIN}
                        className="dark:text-dark-200 dark:hover:bg-dark-600 flex size-7 items-center justify-center rounded text-gray-600 hover:bg-gray-100 disabled:opacity-40"
                        aria-label="Thu nhỏ"
                      >
                        <span className="text-base leading-none">−</span>
                      </button>
                      <span className="dark:text-dark-200 w-10 text-center text-xs font-medium text-gray-600">
                        {Math.round(zoom * 100)}%
                      </span>
                      <button
                        type="button"
                        onClick={zoomIn}
                        disabled={zoom >= ZOOM_MAX}
                        className="dark:text-dark-200 dark:hover:bg-dark-600 flex size-7 items-center justify-center rounded text-gray-600 hover:bg-gray-100 disabled:opacity-40"
                        aria-label="Phóng to"
                      >
                        <span className="text-base leading-none">+</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setFullscreen((f) => !f)}
                        className="dark:text-dark-200 dark:hover:bg-dark-600 ml-0.5 flex size-7 items-center justify-center rounded text-gray-600 hover:bg-gray-100"
                        aria-label={fullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}
                        title={fullscreen ? "Thoát toàn màn hình (Esc)" : "Toàn màn hình"}
                      >
                        {fullscreen ? (
                          <ArrowsPointingInIcon className="size-4" />
                        ) : (
                          <ArrowsPointingOutIcon className="size-4" />
                        )}
                      </button>
                    </div>
                  )}
                  {/* View toggle */}
                  <div className="dark:bg-dark-700 inline-flex rounded-lg bg-gray-100 p-0.5">
                    <button
                      type="button"
                      onClick={() => setMode("tree")}
                      className={clsx(
                        "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
                        mode === "tree"
                          ? "dark:bg-dark-800 dark:text-dark-100 bg-white text-gray-800 shadow-sm"
                          : "dark:text-dark-300 text-gray-500",
                      )}
                    >
                      <ListBulletIcon className="size-4" />
                      {t("org_chart.view_tree", "Cây")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode("diagram")}
                      className={clsx(
                        "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
                        mode === "diagram"
                          ? "dark:bg-dark-800 dark:text-dark-100 bg-white text-gray-800 shadow-sm"
                          : "dark:text-dark-300 text-gray-500",
                      )}
                    >
                      <Squares2X2Icon className="size-4" />
                      {t("org_chart.view_diagram", "Sơ đồ")}
                    </button>
                  </div>
                </div>
              </div>

              {mode === "tree" ? (
                <div className={clsx("p-2 sm:p-3", fullscreen && "flex-1 overflow-auto")}>
                  {tree.map((node) => (
                    <TreeRow key={node.id} node={node} depth={0} expanded={expanded} onToggle={toggle} />
                  ))}
                </div>
              ) : (
                <div className={clsx("overflow-auto", fullscreen && "flex-1")}>
                  <style>{DIAGRAM_CSS}</style>
                  <div className="org-diagram" style={{ zoom }}>
                    <ul>
                      {diagramTree.map((node) => (
                        <DiagramNode key={node.id} node={node} />
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default OrgChartPage;

import { Navigate, RouteObject } from "react-router";

import { DynamicLayout } from "../layouts/DynamicLayout";
import AuthGuard from "@/middleware/AuthGuard";
import RouteRoleGuard from "@/middleware/RouteRoleGuard";

/**
 * Protected routes configuration
 * These routes require authentication to access
 * Uses AuthGuard middleware to verify user authentication
 */
const protectedRoutes: RouteObject = {
  id: "protected",
  Component: AuthGuard,
  children: [
    // Forced password-change screen — rendered standalone (no app layout).
    // AuthGuard routes accounts that require a password change here.
    {
      path: "change-password",
      lazy: async () => ({
        Component: (await import("@/app/pages/Auth/ChangePassword")).default,
      }),
    },
    // The dynamic layout supports both the main layout and the sideblock.
    {
      Component: DynamicLayout,
      children: [
        {
          // Chặn theo vai trò (super_admin chỉ vào trang nền tảng) — giữ layout.
          element: <RouteRoleGuard />,
          children: [
            {
              index: true,
              element: <Navigate to="/dashboards/home" />,
            },
            {
              path: "dashboards",
              children: [
                {
                  index: true,
                  element: <Navigate to="/dashboards/home" />,
                },
                {
                  path: "home",
                  lazy: async () => ({
                    Component: (await import("@/app/pages/dashboards/home"))
                      .default,
                  }),
                },
              ],
            },
            {
              path: "organization",
              children: [
                {
                  index: true,
                  element: <Navigate to="/organization/faculties" />,
                },
                {
                  path: "faculties",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/organization/faculties/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "faculties/:id",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/organization/faculties/faculties-detail"
                      )
                    ).default,
                  }),
                },
                {
                  path: "subjects",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/organization/subjects/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "subjects/:id",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/organization/subjects/department-detail"
                      )
                    ).default,
                  }),
                },
                {
                  path: "majors",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/organization/majors/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "majors/:id",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/organization/majors/majors-detail/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "programs",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/organization/programs/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "programs/:id",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/organization/programs/program-detail"
                      )
                    ).default,
                  }),
                },
                {
                  path: "org-chart",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/organization/org-chart/index"
                      )
                    ).default,
                  }),
                },
              ],
            },
            {
              path: "management-user",
              children: [
                {
                  index: true,
                  element: <Navigate to="/management_user/account" />,
                },
                {
                  path: "account",
                  lazy: async () => ({
                    Component: (
                      await import("@/app/pages/management-user/account")
                    ).default,
                  }),
                },
                {
                  path: "teacher",
                  children: [
                    {
                      index: true,
                      lazy: async () => ({
                        Component: (
                          await import("@/app/pages/management-user/teacher")
                        ).default,
                      }),
                    },
                    {
                      path: "detail/:id",
                      lazy: async () => ({
                        Component: (
                          await import(
                            "@/app/pages/management-user/teacher/LecturerDetailPage"
                          )
                        ).default,
                      }),
                    },
                  ],
                },
                {
                  path: "student",
                  children: [
                    {
                      index: true,
                      lazy: async () => ({
                        Component: (
                          await import("@/app/pages/management-user/student")
                        ).default,
                      }),
                    },
                    {
                      path: "detail/:id",
                      lazy: async () => ({
                        Component: (
                          await import(
                            "@/app/pages/management-user/student/StudentDetailPage"
                          )
                        ).default,
                      }),
                    },
                  ],
                },
              ],
            },
            {
              path: "train-ops",
              children: [
                {
                  index: true,
                  element: <Navigate to="/train-ops/nominal-class" />,
                },
                {
                  path: "nominal-class",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/train-ops/nominal-class"
                      )
                    ).default,
                  }),
                },
                {
                  path: "nominal-class/:id",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/train-ops/nominal-class/NominalClassDetail"
                      )
                    ).default,
                  }),
                },
              ],
            },
            {
              path: "academic-ops",
              children: [
                {
                  index: true,
                  element: <Navigate to="/academic-ops/credit-transfers" />,
                },
                {
                  path: "credit-transfers",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/credit-transfers/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "grade-appeals",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/grade-appeals/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "conduct-scores",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/conduct-scores/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "program-history",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/program-history/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "grade-scales",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/grade-scales/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "transcript",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/transcript/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "academic-warnings",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/academic-warnings/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "graduation",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/graduation/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "academic-years",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/academic-years/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "semesters",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/semesters/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "courses",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/courses/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "subjects",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/subjects/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "subjects/:id",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/subjects/detail/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "program-subjects",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/program-subjects/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "program-subjects/:id",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/program-subjects/detail/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "elective-groups",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/elective-groups/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "prerequisites",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/prerequisites/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "equivalences",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/equivalences/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "course-sections",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/course-sections/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "course-sections/:id",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/course-sections/detail/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "enrollments",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/enrollments/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "score-components",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/score-components/index"
                      )
                    ).default,
                  }),
                },
                {
                  path: "grade-entry",
                  lazy: async () => ({
                    Component: (
                      await import(
                        "@/app/pages/dashboards/academic-ops/grade-entry/index"
                      )
                    ).default,
                  }),
                },
              ],
            },
            {
              path: "classsection-course",
              children: [
                {
                  index: true,
                  element: <Navigate to="/classsection-course/my-courses" />,
                },
                {
                  path: "my-courses",
                  lazy: async () => ({
                    Component: (
                      await import("@/app/pages/classsection-course/my-courses")
                    ).default,
                  }),
                },
              ],
            },

            {
              path: "super-admin",
              lazy: async () => ({
                Component: (await import("@/app/pages/super-admin/index"))
                  .default,
              }),
            },
            {
              path: "settings",
              lazy: async () => ({
                Component: (await import("@/app/pages/settings/Layout"))
                  .default,
              }),
              children: [
                {
                  index: true,
                  element: <Navigate to="/settings/general" />,
                },
                {
                  path: "general",
                  lazy: async () => ({
                    Component: (
                      await import("@/app/pages/settings/sections/General")
                    ).default,
                  }),
                },
                {
                  path: "appearance",
                  lazy: async () => ({
                    Component: (
                      await import("@/app/pages/settings/sections/Appearance")
                    ).default,
                  }),
                },
              ],
            },

            // h5p
            {
              path: "course-structure/:id",
              lazy: async () => ({
                Component: (await import("@/app/pages/course-structure"))
                  .default,
              }),
            },
            {
              path: "course-structure/:id/detail",
              lazy: async () => ({
                Component: (
                  await import("@/app/pages/course-structure/DetailCourse")
                ).default,
              }),
            },
            // Màn HỌC của SV (US-TL-04) — read-only, tách khỏi màn soạn GV.
            // :sectionId = Lớp học phần; bridge getMaterials → shadow course_id.
            {
              path: "learn/:sectionId",
              lazy: async () => ({
                Component: (await import("@/app/pages/learn")).default,
              }),
            },
          ],
        },
      ],
    },
  ],
};

export { protectedRoutes };

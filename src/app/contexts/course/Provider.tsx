import React, { useEffect, useMemo, ReactNode, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/stores/redux";
import {
  fetchCoursesRequest,
  setSelectedCourseId,
  clearCourseError, // Đổi từ clearError
  selectCourses,
  selectSelectedCourseId,
  selectCourseState, // Đổi từ selectCourseLoadingState
} from "@/stores/redux/modules/common";
import { useAuthStore } from "@/stores/authStore";
import { getAccessToken, isExpiredToken } from "@/utils/apiUtils";
import { SplashScreen } from "@/components/template/SplashScreen";

// A real session = a token that exists AND hasn't expired. Using the same check
// as the axios interceptor avoids firing the courses bootstrap with a stale
// token (which would spam "token expired" / "access denied" toasts on login).
const hasValidSession = () => {
  const token = getAccessToken();
  return Boolean(token) && !isExpiredToken(token);
};

interface CoursesProviderProps {
  children: ReactNode;
}

/**
 * CoursesProvider bootstraps courses globally before rendering children.
 * - Only fetches courses if user is authenticated (uses AuthProvider state).
 * - Shows a loading screen while fetching courses.
 * - On failure, retries up to 2 times, then shows error screen with manual retry option.
 * - Falls back to env `VITE_COURSE_CURRENT` when fetch fails.
 * - Ensures `localStorage.course_id` is always set.
 */
const CoursesProvider: React.FC<CoursesProviderProps> = ({ children }) => {
  const [retryCount, setRetryCount] = useState(0);
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAuthStore();

  const courses = useAppSelector(selectCourses);
  const selectedCourseId = useAppSelector(selectSelectedCourseId);
  const { isLoading, error } = useAppSelector(selectCourseState);
  const hasExhaustedRetries = retryCount >= 2;

  // Fetch courses when there is a valid (non-expired) session
  useEffect(() => {
    if (!hasValidSession()) return; // Skip if not logged in / token expired
    dispatch(
      fetchCoursesRequest({
        params: { pageId: 1, perPage: -1 }, // Get all courses
      }),
    );
  }, [dispatch, isAuthenticated]);

  // Retry mechanism
  useEffect(() => {
    if (error && retryCount < 2 && hasValidSession()) {
      const timer = setTimeout(
        () => {
          setRetryCount(retryCount + 1);
          dispatch(
            fetchCoursesRequest({
              params: { pageId: 1, perPage: -1 },
            }),
          );
        },
        1000 * (retryCount + 1),
      ); // 1s, 2s delays

      return () => clearTimeout(timer);
    } else if (error && retryCount >= 2) {
      // Mark as exhausted retries - remove this dispatch
      // dispatch(setHasExhaustedRetries(true));
    }
  }, [error, retryCount, dispatch, isAuthenticated]);

  // Ensure we always have a selected course id
  useEffect(() => {
    if (!isLoading) {
      const storedId = window.localStorage.getItem("course_id");
      const storedIdNum = storedId ? parseInt(storedId) || null : null;

      if (courses && courses.length > 0) {
        const id = storedIdNum || selectedCourseId || courses[0]?.id;
        if (id) {
          dispatch(setSelectedCourseId(id));
        }
      } else if (error) {
        // Fallback to env if fetch failed or empty
        const fallback = import.meta.env.VITE_COURSE_CURRENT;
        if (fallback) {
          const fallbackNum = parseInt(fallback) || null;
          if (fallbackNum) {
            dispatch(setSelectedCourseId(fallbackNum));
          }
        }
      }
    }
  }, [isLoading, courses, error, selectedCourseId, dispatch]);

  const shouldShowLoading = useMemo(() => {
    // Don't show loading if not authenticated
    if (!isAuthenticated()) return false;

    // Show loading until we either have courses or have set a fallback course id
    const hasCourses = Array.isArray(courses) && courses.length > 0;
    const storedId = window.localStorage.getItem("course_id");
    const hasSelected = !!(
      (storedId && parseInt(storedId)) ||
      selectedCourseId
    );

    if (isLoading && !hasCourses && !hasSelected) return true;
    return false;
  }, [isLoading, courses, selectedCourseId, isAuthenticated]);

  // Handle manual retry
  const handleRetry = () => {
    dispatch(clearCourseError()); // Đổi từ clearError()
    dispatch(
      fetchCoursesRequest({
        params: { pageId: 1, perPage: -1 },
      }),
    );
  };

  // Show error screen if we have exhausted all retries
  if (hasExhaustedRetries && error && isAuthenticated()) {
    const errorMessage = error.includes("500")
      ? "Lỗi máy chủ nội bộ. Vui lòng thử lại sau."
      : error.includes("400")
        ? "Yêu cầu không hợp lệ. Vui lòng thử lại."
        : error.includes("Network Error") || error.includes("fetch")
          ? "Lỗi kết nối mạng. Vui lòng kiểm tra kết nối internet."
          : `Không thể tải danh sách năm học: ${error}`;

    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mb-4">
            <svg
              className="mx-auto h-12 w-12 text-red-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h3 className="mb-2 text-lg font-medium text-gray-900">
            Không thể tải danh sách năm học
          </h3>
          <p className="mb-4 text-gray-600">{errorMessage}</p>
          <button
            onClick={handleRetry}
            className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  if (shouldShowLoading) return <SplashScreen />;

  return <>{children}</>;
};

export default CoursesProvider;

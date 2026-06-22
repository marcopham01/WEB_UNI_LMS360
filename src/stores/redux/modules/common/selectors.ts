import { createSelector } from "@reduxjs/toolkit";
import { RootState } from "../../store";

// Base selectors
export const selectCommonState = (state: RootState) => state.common;

// Course selectors
export const selectCourseState = (state: RootState) => state.common.course;
export const selectCourses = (state: RootState) => state.common.course.courses;
export const selectSelectedCourseId = (state: RootState) =>
  state.common.course.selectedCourseId;
export const selectCourseIsLoading = (state: RootState) =>
  state.common.course.isLoading;
export const selectCourseError = (state: RootState) => state.common.course.error;
export const selectCoursePagination = (state: RootState) =>
  state.common.course.pagination;

// Faculty selectors moved to faculties module

// Memoized selectors
export const selectSelectedCourse = createSelector(
  [selectCourses, selectSelectedCourseId],
  (courses, selectedCourseId) => {
    if (!selectedCourseId || !courses.length) return null;
    return courses.find((course) => course.id === selectedCourseId) || null;
  },
);

// Derived faculty selectors moved to faculties module

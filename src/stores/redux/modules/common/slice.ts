import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ReduxActionOption } from "../../utils/reduxUtil";
import { Course, CourseState } from "./types";

interface CommonState {
  course: CourseState;
}

const initialState: CommonState = {
  course: {
    courses: [],
    selectedCourseId: null,
    isLoading: false,
    error: null,
    retryCount: 0,
    hasExhaustedRetries: false,
    pagination: {
      pageId: 1,
      perPage: -1,
      total: 0,
    },
  },
};

const commonSlice = createSlice({
  name: "common",
  initialState,
  reducers: {
    // Course actions
    fetchCoursesStart: (state) => {
      state.course.isLoading = true;
      state.course.error = null;
    },
    fetchCoursesSuccess: (
      state,
      action: PayloadAction<{ courses: Course[]; pagination?: any }>,
    ) => {
      state.course.isLoading = false;
      state.course.courses = action.payload.courses;
      state.course.error = null;
      state.course.retryCount = 0;
      state.course.hasExhaustedRetries = false;
      if (action.payload.pagination) {
        state.course.pagination = {
          ...state.course.pagination,
          ...action.payload.pagination,
        };
      }
    },
    fetchCoursesFailure: (state, action: PayloadAction<string>) => {
      state.course.isLoading = false;
      state.course.error = action.payload;
    },
    setSelectedCourseId: (state, action: PayloadAction<number>) => {
      state.course.selectedCourseId = action.payload;
      localStorage.setItem("course_id", action.payload.toString());
    },
    clearCourseError: (state) => {
      state.course.error = null;
      state.course.retryCount = 0;
      state.course.hasExhaustedRetries = false;
    },
    fetchCoursesRequest: (
      state,
      _action: PayloadAction<{
        params?: { pageId: number; perPage: number };
        options?: ReduxActionOption<Course[]>;
      }>,
    ) => {
      state.course.isLoading = true;
      state.course.error = null;
    },

    // Faculty actions moved to faculties module
  },
});

export const {
  // Course actions
  fetchCoursesStart,
  fetchCoursesSuccess,
  fetchCoursesFailure,
  setSelectedCourseId,
  clearCourseError,
  fetchCoursesRequest,
  // Faculty action
} = commonSlice.actions;

export default commonSlice.reducer;

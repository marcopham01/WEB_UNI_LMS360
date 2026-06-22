import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ReduxActionOption } from "../../utils/reduxUtil";
import {
  Lecturer,
  LecturersFilters,
  LecturersPagination,
  LecturersState,
} from "./types";

const initialState: LecturersState = {
  list: [],
  byId: {},
  isLoadingList: false,
  isLoadingDetail: false,
  errorList: null,
  errorDetail: null,
  filters: {
    faculty_id: "",
    major_id: "",
    employment_type: "",
    status: "",
    keyword: "",
  },
  pagination: {
    pageId: 1,
    perPage: 20,
    total: 0,
  },
};

const lecturersSlice = createSlice({
  name: "lecturers",
  initialState,
  reducers: {
    // List
    fetchLecturersRequest: (
      state,
      _action: PayloadAction<{
        params?: Partial<LecturersFilters & LecturersPagination>;
        options?: ReduxActionOption<Lecturer[]>;
      }>,
    ) => {
      state.isLoadingList = true;
      state.errorList = null;
    },
    fetchLecturersSuccess: (
      state,
      action: PayloadAction<{
        lecturers: Lecturer[];
        pagination: { total: number; page: number; per_page: number };
      }>,
    ) => {
      state.isLoadingList = false;
      state.list = action.payload.lecturers;
      state.pagination = {
        pageId: action.payload.pagination.page,
        perPage: action.payload.pagination.per_page,
        total: action.payload.pagination.total,
      };
      state.errorList = null;
      // merge into byId cache
      for (const item of action.payload.lecturers) {
        state.byId[item.id] = item;
      }
    },
    fetchLecturersFailure: (state, action: PayloadAction<string>) => {
      state.isLoadingList = false;
      state.errorList = action.payload;
    },

    setLecturersFilters: (state, action: PayloadAction<Partial<LecturersFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setLecturersPagination: (
      state,
      action: PayloadAction<Partial<LecturersPagination>>,
    ) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },

    // Detail
    fetchLecturerByIdRequest: (
      state,
      _action: PayloadAction<{
        id: number | string;
        options?: ReduxActionOption<Lecturer>;
      }>,
    ) => {
      state.isLoadingDetail = true;
      state.errorDetail = null;
    },
    fetchLecturerByIdSuccess: (state, action: PayloadAction<Lecturer>) => {
      state.isLoadingDetail = false;
      state.errorDetail = null;
      state.byId[action.payload.id] = action.payload;
    },
    fetchLecturerByIdFailure: (state, action: PayloadAction<string>) => {
      state.isLoadingDetail = false;
      state.errorDetail = action.payload;
    },

    clearLecturersErrors: (state) => {
      state.errorList = null;
      state.errorDetail = null;
    },
  },
});

export const {
  fetchLecturersRequest,
  fetchLecturersSuccess,
  fetchLecturersFailure,
  setLecturersFilters,
  setLecturersPagination,
  fetchLecturerByIdRequest,
  fetchLecturerByIdSuccess,
  fetchLecturerByIdFailure,
  clearLecturersErrors,
} = lecturersSlice.actions;

export default lecturersSlice.reducer;

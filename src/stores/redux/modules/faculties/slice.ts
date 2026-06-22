import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ReduxActionOption } from "../../utils/reduxUtil";
import {
  Faculty,
  FacultiesFilters,
  FacultiesPagination,
  FacultiesState,
  CreateFacultyBody,
  UpdateFacultyBody,
} from "./types";

const initialState: FacultiesState = {
  list: [],
  byId: {},
  isLoadingList: false,
  isLoadingDetail: false,
  isCreating: false,
  isUpdating: false,
  errorList: null,
  errorDetail: null,
  errorCreate: null,
  errorUpdate: null,
  filters: {
    title: "",
    code: "",
    course_id: "",
  },
  pagination: {
    pageId: 1,
    perPage: 10,
    total: 0,
  },
};

const facultiesSlice = createSlice({
  name: "faculties",
  initialState,
  reducers: {
    // List
    fetchFacultiesRequest: (
      state,
      _action: PayloadAction<{
        params?: Partial<FacultiesFilters & FacultiesPagination>;
        options?: ReduxActionOption<Faculty[]>;
      }>,
    ) => {
      state.isLoadingList = true;
      state.errorList = null;
    },
    fetchFacultiesSuccess: (
      state,
      action: PayloadAction<{
        faculties: Faculty[];
        pagination: { total: number; page_id: number; per_page: number };
      }>,
    ) => {
      state.isLoadingList = false;
      state.list = action.payload.faculties;
      state.pagination = {
        pageId: action.payload.pagination.page_id,
        perPage: action.payload.pagination.per_page,
        total: action.payload.pagination.total,
      };
      state.errorList = null;
      // merge into byId cache
      for (const item of action.payload.faculties) {
        state.byId[item.id] = item;
      }
    },
    fetchFacultiesFailure: (state, action: PayloadAction<string>) => {
      state.isLoadingList = false;
      state.errorList = action.payload;
    },

    setFacultiesFilters: (state, action: PayloadAction<Partial<FacultiesFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setFacultiesPagination: (
      state,
      action: PayloadAction<Partial<FacultiesPagination>>,
    ) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },

    // Detail
    fetchFacultyByIdRequest: (
      state,
      _action: PayloadAction<{
        id: number | string;
        options?: ReduxActionOption<Faculty>;
      }>,
    ) => {
      state.isLoadingDetail = true;
      state.errorDetail = null;
    },
    fetchFacultyByIdSuccess: (state, action: PayloadAction<Faculty>) => {
      state.isLoadingDetail = false;
      state.errorDetail = null;
      state.byId[action.payload.id] = action.payload;
    },
    fetchFacultyByIdFailure: (state, action: PayloadAction<string>) => {
      state.isLoadingDetail = false;
      state.errorDetail = action.payload;
    },

    // Create
    createFacultyRequest: (
      state,
      _action: PayloadAction<{ body: CreateFacultyBody; options?: ReduxActionOption<Faculty> }>,
    ) => {
      state.isCreating = true;
      state.errorCreate = null;
    },
    createFacultySuccess: (state, action: PayloadAction<Faculty>) => {
      state.isCreating = false;
      state.errorCreate = null;
      // prepend to list
      state.list = [action.payload, ...state.list];
      state.byId[action.payload.id] = action.payload;
    },
    createFacultyFailure: (state, action: PayloadAction<string>) => {
      state.isCreating = false;
      state.errorCreate = action.payload;
    },

    // Update
    updateFacultyRequest: (
      state,
      _action: PayloadAction<{ id: number | string; body: UpdateFacultyBody; options?: ReduxActionOption<Faculty> }>,
    ) => {
      // optional: you can track per-id updating if needed
      (state as any).isUpdating = true;
      (state as any).errorUpdate = null;
    },
    updateFacultySuccess: (state, action: PayloadAction<Faculty>) => {
      (state as any).isUpdating = false;
      (state as any).errorUpdate = null;
      // update item in list and cache
      const idx = state.list.findIndex((f) => f.id === action.payload.id);
      if (idx !== -1) {
        state.list[idx] = action.payload;
      }
      state.byId[action.payload.id] = action.payload;
    },
    updateFacultyFailure: (state, action: PayloadAction<string>) => {
      (state as any).isUpdating = false;
      (state as any).errorUpdate = action.payload;
    },

    clearFacultiesErrors: (state) => {
      state.errorList = null;
      state.errorDetail = null;
      state.errorCreate = null;
      (state as any).errorUpdate = null;
    },
  },
});

export const {
  fetchFacultiesRequest,
  fetchFacultiesSuccess,
  fetchFacultiesFailure,
  setFacultiesFilters,
  setFacultiesPagination,
  fetchFacultyByIdRequest,
  fetchFacultyByIdSuccess,
  fetchFacultyByIdFailure,
  createFacultyRequest,
  createFacultySuccess,
  createFacultyFailure,
  updateFacultyRequest,
  updateFacultySuccess,
  updateFacultyFailure,
  clearFacultiesErrors,
} = facultiesSlice.actions;

export default facultiesSlice.reducer;
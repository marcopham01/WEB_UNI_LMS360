/* eslint-disable @typescript-eslint/no-unused-vars */
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ReduxActionOption } from "../../utils/reduxUtil";
import {
  Department,
  DepartmentsParams,
  DepartmentsState,
  CreateDepartmentBody,
  UpdateDepartmentBody,
} from "./types";

const initialState: DepartmentsState = {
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
  filters: { title: "", code: "", course_id: "", faculty_id: "" },
  pagination: { pageId: 1, perPage: 10, total: 0 },
};

const departmentsSlice = createSlice({
  name: "departments",
  initialState,
  reducers: {
    // list
    fetchDepartmentsRequest: (
      state,
      _action: PayloadAction<{
        params?: DepartmentsParams;
        options?: ReduxActionOption<Department[]>;
      }>,
    ) => {
      state.isLoadingList = true;
      state.errorList = null;
    },
    fetchDepartmentsSuccess: (
      state,
      action: PayloadAction<{
        departments: Department[];
        pagination: { total: number; page_id: number; per_page: number };
      }>,
    ) => {
      state.isLoadingList = false;
      state.errorList = null;
      state.list = action.payload.departments;
      state.pagination = {
        total: action.payload.pagination.total,
        pageId: action.payload.pagination.page_id,
        perPage: action.payload.pagination.per_page,
      };
      for (const d of action.payload.departments) state.byId[d.id] = d;
    },
    fetchDepartmentsFailure: (state, action: PayloadAction<string>) => {
      state.isLoadingList = false;
      state.errorList = action.payload;
    },

    // detail
    fetchDepartmentByIdRequest: (
      state,
      _action: PayloadAction<{
        id: number | string;
        options?: ReduxActionOption<Department>;
      }>,
    ) => {
      state.isLoadingDetail = true;
      state.errorDetail = null;
    },
    fetchDepartmentByIdSuccess: (state, action: PayloadAction<Department>) => {
      state.isLoadingDetail = false;
      state.errorDetail = null;
      state.byId[action.payload.id] = action.payload;
    },
    fetchDepartmentByIdFailure: (state, action: PayloadAction<string>) => {
      state.isLoadingDetail = false;
      state.errorDetail = action.payload;
    },

    // create
    createDepartmentRequest: (
      state,
      _action: PayloadAction<{
        body: CreateDepartmentBody;
        options?: ReduxActionOption<Department>;
      }>,
    ) => {
      state.isCreating = true;
      state.errorCreate = null;
    },
    createDepartmentSuccess: (state, action: PayloadAction<Department>) => {
      state.isCreating = false;
      state.list = [action.payload, ...state.list];
      state.byId[action.payload.id] = action.payload;
    },
    createDepartmentFailure: (state, action: PayloadAction<string>) => {
      state.isCreating = false;
      state.errorCreate = action.payload;
    },

    // update
    updateDepartmentRequest: (
      state,
      _action: PayloadAction<{
        id: number | string;
        body: UpdateDepartmentBody;
        options?: ReduxActionOption<Department>;
      }>,
    ) => {
      state.isUpdating = true;
      state.errorUpdate = null;
    },
    updateDepartmentSuccess: (state, action: PayloadAction<Department>) => {
      state.isUpdating = false;
      const idx = state.list.findIndex((f) => f.id === action.payload.id);
      if (idx !== -1) state.list[idx] = action.payload;
      state.byId[action.payload.id] = action.payload;
    },
    updateDepartmentFailure: (state, action: PayloadAction<string>) => {
      state.isUpdating = false;
      state.errorUpdate = action.payload;
    },

    // delete (optional state updates)
    deleteDepartmentRequest: (
      state,
      _action: PayloadAction<{
        id: number | string;
        options?: ReduxActionOption<boolean>;
      }>,
    ) => { },
    deleteDepartmentSuccess: (
      state,
      action: PayloadAction<number | string>,
    ) => {
      state.list = state.list.filter((x) => x.id !== Number(action.payload));
      delete state.byId[Number(action.payload)];
    },
    deleteDepartmentFailure: (_state, _action: PayloadAction<string>) => { },

    setDepartmentsFilters: (
      state,
      action: PayloadAction<Partial<DepartmentsState["filters"]>>,
    ) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setDepartmentsPagination: (
      state,
      action: PayloadAction<Partial<DepartmentsState["pagination"]>>,
    ) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
    clearDepartmentsErrors: (state) => {
      state.errorList =
        state.errorDetail =
        state.errorCreate =
        state.errorUpdate =
        null;
    },
  },
});

export const {
  fetchDepartmentsRequest,
  fetchDepartmentsSuccess,
  fetchDepartmentsFailure,
  fetchDepartmentByIdRequest,
  fetchDepartmentByIdSuccess,
  fetchDepartmentByIdFailure,
  createDepartmentRequest,
  createDepartmentSuccess,
  createDepartmentFailure,
  updateDepartmentRequest,
  updateDepartmentSuccess,
  updateDepartmentFailure,
  deleteDepartmentRequest,
  deleteDepartmentSuccess,
  deleteDepartmentFailure,
  setDepartmentsFilters,
  setDepartmentsPagination,
  clearDepartmentsErrors,
} = departmentsSlice.actions;

export default departmentsSlice.reducer;

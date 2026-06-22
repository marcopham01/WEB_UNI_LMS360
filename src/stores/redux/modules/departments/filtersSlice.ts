import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface DepartmentsFiltersState {
  searchTerm: string;
  status: "all" | "true" | "false";
  facultyId: "all" | number;
}

const initialState: DepartmentsFiltersState = {
  searchTerm: "",
  status: "true",
  facultyId: "all",
};

const departmentsFiltersSlice = createSlice({
  name: "departmentsFilters",
  initialState,
  reducers: {
    setSearchTerm(state, action: PayloadAction<string>) {
      state.searchTerm = action.payload;
    },
    setStatus(state, action: PayloadAction<"all" | "true" | "false">) {
      state.status = action.payload;
    },
    setFacultyId(state, action: PayloadAction<"all" | number>) {
      state.facultyId = action.payload;
    },
    hydrateFromParams(
      state,
      action: PayloadAction<{ search?: string; status?: string; faculty?: string }>,
    ) {
      const { search, status, faculty } = action.payload;
      if (typeof search === "string") state.searchTerm = search;
      if (status === "all" || status === "true" || status === "false") {
        state.status = status;
      }
      if (faculty) {
        if (faculty === "all") state.facultyId = "all";
        else if (!Number.isNaN(Number(faculty))) state.facultyId = Number(faculty);
      }
    },
    resetFilters() {
      return initialState;
    },
  },
});

export const {
  setSearchTerm,
  setStatus,
  setFacultyId,
  hydrateFromParams,
  resetFilters,
} = departmentsFiltersSlice.actions;

export const departmentsFiltersReducer = departmentsFiltersSlice.reducer;



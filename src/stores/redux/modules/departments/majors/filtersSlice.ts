import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface MajorsFiltersState {
  searchTerm: string;
  status: "active" | "inactive";
  facultyId: "all" | number;
}

const initialState: MajorsFiltersState = {
  searchTerm: "",
  status: "active",
  facultyId: "all",
};

const majorsFiltersSlice = createSlice({
  name: "majorsFilters",
  initialState,
  reducers: {
    setSearchTerm(state, action: PayloadAction<string>) {
      state.searchTerm = action.payload;
    },
    setStatus(state, action: PayloadAction<"active" | "inactive">) {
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
      if (status === "active" || status === "inactive") {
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
} = majorsFiltersSlice.actions;

export const majorsFiltersReducer = majorsFiltersSlice.reducer;



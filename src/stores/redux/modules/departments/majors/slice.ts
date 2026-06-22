import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Major } from "./types";

export interface MajorsState {
  items: Major[];
  loading: boolean;
  error?: string;
}

const initialState: MajorsState = {
  items: [],
  loading: false,
};

const majorsSlice = createSlice({
  name: "majors",
  initialState,
  reducers: {
    fetchMajorsRequest(state) {
      state.loading = true;
      state.error = undefined;
    },
    fetchMajorsSuccess(state, action: PayloadAction<Major[]>) {
      state.items = action.payload;
      state.loading = false;
    },
    fetchMajorsFailure(state, action: PayloadAction<string | undefined>) {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const {
  fetchMajorsRequest,
  fetchMajorsSuccess,
  fetchMajorsFailure,
} = majorsSlice.actions;

export default majorsSlice.reducer;



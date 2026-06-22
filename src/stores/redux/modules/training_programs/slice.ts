import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TrainingProgram } from "./types";

interface TrainingProgramsState {
  trainingPrograms: TrainingProgram[];
  selectedTrainingProgram: TrainingProgram | null;
  loading: boolean;
  error: string | null;
}

const initialState: TrainingProgramsState = {
  trainingPrograms: [],
  selectedTrainingProgram: null,
  loading: false,
  error: null,
};

const trainingProgramsSlice = createSlice({
  name: "trainingPrograms",
  initialState,
  reducers: {
    setTrainingPrograms: (state, action: PayloadAction<TrainingProgram[]>) => {
      state.trainingPrograms = action.payload;
    },
    addTrainingProgram: (state, action: PayloadAction<TrainingProgram>) => {
      state.trainingPrograms.push(action.payload);
    },
    updateTrainingProgram: (state, action: PayloadAction<TrainingProgram>) => {
      const index = state.trainingPrograms.findIndex(
        (tp) => tp.id === action.payload.id
      );
      if (index !== -1) {
        state.trainingPrograms[index] = action.payload;
      }
    },
    deleteTrainingProgram: (state, action: PayloadAction<number>) => {
      state.trainingPrograms = state.trainingPrograms.filter(
        (tp) => tp.id !== action.payload
      );
    },
    setSelectedTrainingProgram: (state, action: PayloadAction<TrainingProgram | null>) => {
      state.selectedTrainingProgram = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setTrainingPrograms,
  addTrainingProgram,
  updateTrainingProgram,
  deleteTrainingProgram,
  setSelectedTrainingProgram,
  setLoading,
  setError,
  clearError,
} = trainingProgramsSlice.actions;

export default trainingProgramsSlice.reducer;

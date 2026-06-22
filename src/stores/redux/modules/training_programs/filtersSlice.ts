import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface TrainingProgramsFiltersState {
  searchTerm: string;
  status: "active" | "inactive";
  majorId: string | number;
  facultyId: string | number;
  programType: string;
  level: string;
  educationSystem: string;
  deliveryType: string;
  degreeType: string;
  academicYearId: string | number;
  trainingStructure: string;
  educationMode: string;
}

const initialState: TrainingProgramsFiltersState = {
  searchTerm: "",
  status: "active",
  majorId: "all",
  facultyId: "all",
  programType: "all",
  level: "all",
  educationSystem: "all",
  deliveryType: "all",
  degreeType: "all",
  academicYearId: "all",
  trainingStructure: "all",
  educationMode: "all",
};

const trainingProgramsFiltersSlice = createSlice({
  name: "trainingProgramsFilters",
  initialState,
  reducers: {
    setSearchTerm: (state, action: PayloadAction<string>) => {
      state.searchTerm = action.payload;
    },
    setStatus: (state, action: PayloadAction<"active" | "inactive">) => {
      state.status = action.payload;
    },
    setMajorId: (state, action: PayloadAction<string | number>) => {
      state.majorId = action.payload;
    },
    setFacultyId: (state, action: PayloadAction<string | number>) => {
      state.facultyId = action.payload;
    },
    setProgramType: (state, action: PayloadAction<string>) => {
      state.programType = action.payload;
    },
    setLevel: (state, action: PayloadAction<string>) => {
      state.level = action.payload;
    },
    setEducationSystem: (state, action: PayloadAction<string>) => {
      state.educationSystem = action.payload;
    },
    setDeliveryType: (state, action: PayloadAction<string>) => {
      state.deliveryType = action.payload;
    },
    setDegreeType: (state, action: PayloadAction<string>) => {
      state.degreeType = action.payload;
    },
    setAcademicYearId: (state, action: PayloadAction<string | number>) => {
      state.academicYearId = action.payload;
    },
    setTrainingStructure: (state, action: PayloadAction<string>) => {
      state.trainingStructure = action.payload;
    },
    setEducationMode: (state, action: PayloadAction<string>) => {
      state.educationMode = action.payload;
    },
    hydrateFromParams: (state, action: PayloadAction<Partial<TrainingProgramsFiltersState>>) => {
      return { ...state, ...action.payload };
    },
  },
});

export const {
  setSearchTerm,
  setStatus,
  setMajorId,
  setFacultyId,
  setProgramType,
  setLevel,
  setEducationSystem,
  setDeliveryType,
  setDegreeType,
  setAcademicYearId,
  setTrainingStructure,
  setEducationMode,
  hydrateFromParams,
} = trainingProgramsFiltersSlice.actions;

export const trainingProgramsFiltersReducer = trainingProgramsFiltersSlice.reducer;
export default trainingProgramsFiltersSlice.reducer;

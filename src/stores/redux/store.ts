import { configureStore } from "@reduxjs/toolkit";
import createSagaMiddleware from "redux-saga";
import { all, fork } from "redux-saga/effects";

// Import modules
import { commonReducer, commonSaga } from "./modules/common";
import { facultiesReducer, facultiesSaga } from "./modules/faculties";
import { lecturersReducer, lecturersSaga } from "./modules/lecturers";
import { departmentsReducer, departmentsSaga } from "./modules/departments";
import { departmentsFiltersReducer } from "./modules/departments/filtersSlice";
import { majorsFiltersReducer } from "./modules/departments/majors/filtersSlice";
import { trainingProgramsFiltersReducer } from "./modules/training_programs/filtersSlice";

const sagaMiddleware = createSagaMiddleware();

function* rootSaga() {
  yield all([
    fork(commonSaga),
    fork(facultiesSaga),
    fork(lecturersSaga),
    fork(departmentsSaga),
  ]);
}

const reducer = {
  common: commonReducer,
  faculties: facultiesReducer,
  lecturers: lecturersReducer,
  departments: departmentsReducer,
  departmentsFilters: departmentsFiltersReducer,
  majorsFilters: majorsFiltersReducer,
  trainingProgramsFilters: trainingProgramsFiltersReducer,
};

// Configure the store
export const store = configureStore({
  reducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      thunk: false,
      serializableCheck: {
        ignoredActions: ["persist/PERSIST", "persist/REHYDRATE"],
      },
    }).concat(sagaMiddleware),
  devTools: process.env.NODE_ENV !== "production",
});

// Run the root saga
sagaMiddleware.run(rootSaga);

// Export types for TypeScript
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

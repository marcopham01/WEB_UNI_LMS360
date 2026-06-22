import { call, put, takeEvery, all } from "redux-saga/effects";
import { PayloadAction } from "@reduxjs/toolkit";
import { ReduxActionOption } from "../../utils/reduxUtil";
import { Course, CoursesResponse } from "./types";
import {
  fetchCoursesRequest,
  fetchCoursesSuccess,
  fetchCoursesFailure,
} from "./slice";
import CourseApi from "@/apis/modules/course";

// Existing course saga
function* fetchCoursesSaga(
  action: PayloadAction<{
    params?: { pageId: number; perPage: number };
    options?: ReduxActionOption<Course[]>;
  }>,
): Generator<any, void, any> {
  try {
    const response: CoursesResponse = yield call(
      CourseApi.fetchCourses,
      action.payload.params,
    );

    const courses = response.data?.edu_courses || [];
    yield put(fetchCoursesSuccess({ courses }));

    // Handle success callback
    if (action.payload.options?.onSuccess) {
      action.payload.options.onSuccess(courses);
    }
  } catch (error: any) {
    const errorMessage = error?.message || "Failed to fetch courses";
    yield put(fetchCoursesFailure(errorMessage));

    // Handle error callback - use onFailure instead of onError
    if (action.payload.options?.onFailure) {
      action.payload.options.onFailure(errorMessage);
    }
  }
}

function* watchFetchCourses() {
  yield takeEvery(fetchCoursesRequest.type, fetchCoursesSaga);
}

export default function* commonSaga() {
  yield all([watchFetchCourses()]);
}

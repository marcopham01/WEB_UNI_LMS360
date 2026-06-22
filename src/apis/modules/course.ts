import { ENDPOINT } from "@/apis/base/api";
import ApiService from "@/apis/base/Api.service";
import { CoursesResponse } from "@/stores/redux/modules/common/types";
import { pickDefined } from "@/utils/object";

const CourseApi = {
  fetchCourses: (params?: { pageId: number; perPage: number }) => {
    const options = {
      method: "GET",
    };

    const queryParams = pickDefined({
      page_id: params?.pageId ?? 1,
      per_page: params?.perPage ?? -1,
    });

    const url = `${ENDPOINT.V3}/courses`;
    // Background bootstrap fetch — never toast its failures (esp. on the login
    // page where the session may be gone); CoursesProvider handles errors/retry.
    return ApiService.axiosRequest<CoursesResponse>(url, options, queryParams, {
      showError: false,
      showWarn: true,
    });
  },

  fetchCoursesWithFetch: (params?: { pageId: number; perPage: number }) => {
    const options = {
      method: "GET",
    };

    const queryParams = pickDefined({
      page_id: params?.pageId ?? 1,
      per_page: params?.perPage ?? -1,
    });

    const url = `${ENDPOINT.V3}/courses`;
    return ApiService.fetchJSON<CoursesResponse>(
      url,
      options,
      queryParams,
      true,
    );
  },
};

export default CourseApi;

export { CourseApi };

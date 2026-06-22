import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock tầng ApiService để chỉ kiểm tra schools.ts build request đúng + parse response.
vi.mock("@/apis/base/Api.service", () => ({
  default: { axiosRequest: vi.fn() },
}));

import ApiService from "@/apis/base/Api.service";
import { SchoolsApi, type SchoolsListResponse } from "@/apis/modules/schools";

const mockedRequest = ApiService.axiosRequest as unknown as ReturnType<
  typeof vi.fn
>;

describe("SchoolsApi", () => {
  beforeEach(() => {
    mockedRequest.mockReset();
    mockedRequest.mockResolvedValue({ data: { schools: [], status: "success" } });
  });

  it("fetchSchools gọi GET /gd/v3/schools với page_id/per_page", async () => {
    await SchoolsApi.fetchSchools({ pageId: 1, perPage: -1 });
    const [url, options, params] = mockedRequest.mock.calls[0];
    expect(url).toContain("/gd/v3/schools");
    expect(options).toMatchObject({ method: "GET" });
    expect(params).toEqual({ page_id: 1, per_page: -1 });
  });

  it("fetchSchools dùng default page_id=1, per_page=10 khi không truyền", async () => {
    await SchoolsApi.fetchSchools();
    const [, , params] = mockedRequest.mock.calls[0];
    expect(params).toEqual({ page_id: 1, per_page: 10 });
  });

  it("response parse đúng data.schools (đúng shape backend trả)", async () => {
    const payload: SchoolsListResponse = {
      data: {
        schools: [
          {
            id: 1,
            name: "Trường A",
            code: "A",
            type: 3,
            shape: 1,
            is_active: true,
            status: "active",
            subscription_plan: "basic",
            max_users: 100,
            trial_ends_at: null,
            num_grade: 0,
            num_subject: 0,
            address: "",
            created_at: "2026-01-01T00:00:00Z",
            updated_at: "2026-01-01T00:00:00Z",
          },
        ],
        status: "success",
      },
    };
    mockedRequest.mockResolvedValue(payload);

    const res = (await SchoolsApi.fetchSchools()) as SchoolsListResponse;
    expect(res.data.schools).toHaveLength(1);
    expect(res.data.schools[0].code).toBe("A");
    expect(res.data.schools[0].status).toBe("active");
  });

  it("fetchSchoolById gọi GET /gd/v3/schools/:id", async () => {
    mockedRequest.mockResolvedValue({ data: { record: {} } });
    await SchoolsApi.fetchSchoolById(7);
    const [url, options] = mockedRequest.mock.calls[0];
    expect(url).toContain("/gd/v3/schools/7");
    expect(options).toMatchObject({ method: "GET" });
  });

  it("createSchool gọi POST với body", async () => {
    mockedRequest.mockResolvedValue({ data: { record: {} } });
    const body = {
      name: "Trường mới",
      code: "ZZ",
      status: "trial" as const,
      subscription_plan: "basic",
      max_users: 50,
    };
    await SchoolsApi.createSchool(body);
    const [url, options] = mockedRequest.mock.calls[0];
    expect(url).toContain("/gd/v3/schools");
    expect(options).toMatchObject({ method: "POST", data: body });
  });

  it("updateSchool gọi PATCH /gd/v3/schools/:id với body", async () => {
    mockedRequest.mockResolvedValue({ data: { record: {} } });
    await SchoolsApi.updateSchool(3, { status: "suspended" });
    const [url, options] = mockedRequest.mock.calls[0];
    expect(url).toContain("/gd/v3/schools/3");
    expect(options).toMatchObject({
      method: "PATCH",
      data: { status: "suspended" },
    });
  });

  it("deleteSchool gọi DELETE /gd/v3/schools/:id", async () => {
    mockedRequest.mockResolvedValue({ data: { status: "success" } });
    await SchoolsApi.deleteSchool(3);
    const [url, options] = mockedRequest.mock.calls[0];
    expect(url).toContain("/gd/v3/schools/3");
    expect(options).toMatchObject({ method: "DELETE" });
  });
});

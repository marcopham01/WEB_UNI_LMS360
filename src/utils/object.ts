/**
 * Bỏ các key có giá trị "rỗng" — `undefined`, `null`, hoặc chuỗi `""` —
 * để build queryParams cho URL không bị các tham số trống lọt qua.
 *
 * Mảng rỗng được GIỮ vì backend có thể coi đó là dữ liệu hợp lệ (vd filter
 * "không có tag nào").
 *
 * Dùng cho các fetch API có nhiều tham số tùy chọn:
 *   ApiService.axiosRequest(URL, { method: "GET" }, pickDefined(params));
 */
export function pickDefined<T extends Record<string, unknown>>(
  obj: T | null | undefined,
): Partial<T> {
  if (!obj) return {};
  const out: Partial<T> = {};
  for (const key in obj) {
    const v = obj[key];
    if (v === undefined || v === null || v === "") continue;
    if (typeof v === "number" && isNaN(v)) continue;
    out[key] = v;
  }
  return out;
}

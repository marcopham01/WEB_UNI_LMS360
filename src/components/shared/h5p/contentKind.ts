import {
  CONTENT_TYPE_CATALOGUE,
  CONTENT_KIND_BY_LIBRARY,
  resolveContentKind,
} from "./ContentTypePicker/catalogue";
import config from "@/common/config";

export type ContentKind = "theory" | "exercise";

/**
 * Map mã type (info.type, numeric) → kind (theory/exercise).
 *
 * Nội dung ĐÃ LƯU không mang machine-name library mà chỉ mang `info.type` là mã
 * số sinh từ config.checkNumUIInteractive(library). Để tra kind, ta dựng map
 * code → kind bằng cách duyệt catalogue: mỗi library → code (config) → kind
 * (catalogue, qua resolveContentKind). Nhờ đó phân loại luôn ĐỒNG BỘ với
 * catalogue + config, không phải bảo trì bảng mã thủ công.
 */
const KIND_BY_INFO_CODE: ReadonlyMap<number, ContentKind> = (() => {
  const map = new Map<number, ContentKind>();
  for (const def of CONTENT_TYPE_CATALOGUE) {
    const code = config.checkNumUIInteractive(def.library);
    if (code > 0) {
      map.set(code, resolveContentKind(def));
    }
  }
  return map;
})();

/**
 * Tập mã (numeric code) của các loại H5P được coi là "Bài tập & Đánh giá".
 *
 * Suy ra từ KIND_BY_INFO_CODE: mọi mã có kind === "exercise". Giữ export này
 * để tương thích ngược (các nơi khác có thể đang dùng EXERCISE_CODES).
 */
export const EXERCISE_CODES: Set<number> = new Set(
  [...KIND_BY_INFO_CODE.entries()]
    .filter(([, kind]) => kind === "exercise")
    .map(([code]) => code),
);

/** Đọc mã type (info.type) từ item — info có thể là object hoặc JSON string. */
function parseInfoCode(info: unknown): number | null {
  if (info == null) return null;
  let parsed: any = info;
  if (typeof info === "string") {
    try {
      parsed = JSON.parse(info);
    } catch {
      return null;
    }
  }
  const code = parsed?.type;
  return typeof code === "number" ? code : null;
}

/**
 * Phân loại một content item thành 'theory' (Lý thuyết) hoặc 'exercise' (Bài tập).
 *
 * Thứ tự ưu tiên:
 *  (a) is_bk_essay hoặc is_essay truthy → 'exercise' (cờ chấm tay, BR-SG-04)
 *  (b) info.type → library → kind (tra cứu tường minh per-type qua catalogue)
 *  (c) fallback                        → 'theory'
 *
 * GIỚI HẠN H5P (quan trọng): metadata danh sách KHÔNG cho biết một "container"
 * (Video tương tác, Trình chiếu, Sách tương tác, Column, BranchingScenario) có
 * NHÚNG câu hỏi chấm điểm bên trong hay không. Vì vậy một video tương tác có
 * quiz nhúng VẪN bị xếp 'theory'. Auto-detect chính xác là BẤT KHẢ THI từ
 * metadata hiện có — giải pháp đúng là cho GV tự gắn nhãn mục đích khi lưu
 * (đề xuất tương lai, chưa làm). Nếu một trường muốn đổi mặc định cho 1 loại
 * container, set `kind` cho entry tương ứng trong catalogue.ts (1 chỗ duy nhất).
 *
 * Lưu ý về `item.type`: đây là cờ của BE H5pContent.Type (0 = bài giảng,
 * 1 = tài liệu), KHÁC với `info.type` (mã loại H5P). Rule cũ `item.type === 1`
 * đã được BỎ: tài liệu (type 1) không có mã exercise nên vẫn rơi về 'theory'
 * qua fallback — rule đó thừa và gây mơ hồ với mã 1 của InteractiveVideo.
 */
export function classifyContentKind(item: any): ContentKind {
  if (item?.is_bk_essay || item?.is_essay) return "exercise";

  const code = parseInfoCode(item?.info);
  if (code != null) {
    const kind = KIND_BY_INFO_CODE.get(code);
    if (kind) return kind;
  }

  return "theory";
}

// Re-export để các nơi cần map theo machine-name có thể dùng.
export { CONTENT_KIND_BY_LIBRARY };

import { describe, it, expect } from "vitest";

import config from "../config";

/**
 * Unit test cho luồng SOẠN BÀI GIẢNG H5P — bước map "loại bài giảng" → mã type.
 *
 * `config.checkNumUIInteractive(mainLibrary)` quyết định `info.type` gửi lên
 * `POST /gd/v3/h5p/contents` (CreateH5PComponent/index.tsx:162). Map sai →
 * metadata sai loại → SV/GV thấy nhãn sai, thống kê lệch.
 *
 * Truy vết nghiệp vụ: docs/09-spec-soan-giang-h5p.md §3 (danh mục loại) + BR-SG-04
 * (Tự luận) + BR-SG-10 (ngoài danh mục → type 0).
 */
describe("config.checkNumUIInteractive — map loại bài giảng H5P → info.type", () => {
  // Bảng chuẩn lấy từ spec §3 (danh mục "nhiều loại bài giảng").
  // [machine name H5P, mã type kỳ vọng, nhãn tiếng Việt]
  const MVP_TYPES: Array<[string, number, string]> = [
    ["H5P.InteractiveVideo", 1, "Video tương tác"],
    ["H5P.CoursePresentation", 2, "Trình chiếu tương tác"],
    ["H5P.SingleChoiceSet", 3, "Trắc nghiệm 1 đáp án"],
    ["H5P.MultiChoice", 4, "Trắc nghiệm nhiều đáp án"],
    ["H5P.Blanks", 5, "Điền vào chỗ trống"],
    ["H5P.Essay", 8, "Tự luận"],
    ["H5P.TrueFalse", 9, "Đúng / Sai"],
    ["H5P.DragQuestion", 15, "Kéo-thả đáp án"],
    ["H5P.ImageHotspots", 17, "Điểm nóng trên ảnh"],
    ["H5P.Accordion", 18, "Accordion"],
    ["H5P.QuestionSet", 21, "Bộ câu hỏi (Quiz)"],
    ["H5P.Summary", 50, "Tổng kết chọn ý đúng"],
    ["H5P.InteractiveBook", 52, "Sách tương tác"],
  ];

  describe("AC-SG-01/AC-SG-02 — các loại MVP map đúng mã type", () => {
    it.each(MVP_TYPES)(
      "%s → type %i (%s)",
      (library, expectedType) => {
        expect(config.checkNumUIInteractive(library)).toBe(expectedType);
      },
    );
  });

  describe("Tên thư viện có hậu tố version (H5P server trả 'H5P.X 1.27')", () => {
    // H5P content server trả mainLibrary kèm version, ví dụ "H5P.InteractiveVideo 1.27".
    // Hàm dùng substring match nên phải vẫn nhận đúng loại.
    it("nhận đúng loại dù có version phía sau", () => {
      expect(config.checkNumUIInteractive("H5P.InteractiveVideo 1.27")).toBe(1);
      expect(config.checkNumUIInteractive("H5P.Essay 1.5")).toBe(8);
      expect(config.checkNumUIInteractive("H5P.QuestionSet 1.20")).toBe(21);
    });
  });

  describe("BR-SG-04 — Tự luận phải ra đúng type 8 (kéo theo is_bk_essay)", () => {
    it("H5P.Essay → 8 (không nhầm sang loại khác)", () => {
      // Đây là nhánh nhạy cảm nhất: sai type Essay → mất cờ chấm tay.
      expect(config.checkNumUIInteractive("H5P.Essay")).toBe(8);
    });
  });

  describe("BR-SG-10 — loại ngoài danh mục → type 0", () => {
    it("library lạ / rỗng / không phải H5P → 0", () => {
      expect(config.checkNumUIInteractive("H5P.KhongTonTai")).toBe(0);
      expect(config.checkNumUIInteractive("")).toBe(0);
      expect(config.checkNumUIInteractive("RandomString")).toBe(0);
    });
  });

  /**
   * Ca soi BUG: hàm match bằng substring theo THỨ TỰ if-else. "H5P.Audio" (type 24)
   * được kiểm TRƯỚC "H5P.AudioRecorder" (type 32). Vì "H5P.AudioRecorder" CHỨA
   * chuỗi "H5P.Audio" → bị nhận nhầm thành 24 thay vì 32.
   * Test này CỐ TÌNH thất bại ở lần chạy đầu để minh hoạ vòng: viết → chạy → fix → chạy lại.
   */
  describe("Substring collision — loại cụ thể không bị loại tổng quát 'nuốt'", () => {
    it("H5P.AudioRecorder → 32, KHÔNG nhầm thành H5P.Audio (24)", () => {
      expect(config.checkNumUIInteractive("H5P.AudioRecorder")).toBe(32);
    });

    it("H5P.Audio (thuần) vẫn → 24", () => {
      expect(config.checkNumUIInteractive("H5P.Audio")).toBe(24);
    });
  });
});

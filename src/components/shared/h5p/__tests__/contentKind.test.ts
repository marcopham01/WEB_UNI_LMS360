import { describe, it, expect } from "vitest";

import { classifyContentKind, EXERCISE_CODES } from "../contentKind";
import config from "@/common/config";

/**
 * Unit test cho phân loại Lý thuyết / Bài tập của nội dung H5P đã lưu.
 *
 * classifyContentKind quyết định nội dung hiện ở mục "Lý thuyết" hay "Bài tập"
 * trong tab Học liệu (ListContent.tsx). Truy vết: docs/09-spec-soan-giang-h5p.md.
 */
describe("classifyContentKind — phân loại Lý thuyết / Bài tập", () => {
  const codeOf = (lib: string) => config.checkNumUIInteractive(lib);

  it("(a) is_essay / is_bk_essay → exercise (cờ chấm tay, BR-SG-04)", () => {
    expect(classifyContentKind({ is_essay: true })).toBe("exercise");
    expect(classifyContentKind({ is_bk_essay: true })).toBe("exercise");
    // Essay thắng cả khi info.type rỗng.
    expect(classifyContentKind({ is_bk_essay: true, info: null })).toBe(
      "exercise",
    );
  });

  it("(b) info.type là quiz/game → exercise", () => {
    // SingleChoiceSet (3), MultiChoice (4), QuestionSet (21) thuộc group quiz.
    expect(
      classifyContentKind({ info: { type: codeOf("H5P.SingleChoiceSet") } }),
    ).toBe("exercise");
    expect(
      classifyContentKind({ info: { type: codeOf("H5P.QuestionSet") } }),
    ).toBe("exercise");
    // MemoryGame (13) thuộc group game.
    expect(
      classifyContentKind({ info: { type: codeOf("H5P.MemoryGame") } }),
    ).toBe("exercise");
  });

  it("(b) info.type là container/tài liệu → theory", () => {
    // InteractiveVideo (1) — container, mặc định theory (giới hạn H5P).
    expect(
      classifyContentKind({ info: { type: codeOf("H5P.InteractiveVideo") } }),
    ).toBe("theory");
    // CoursePresentation (2), InteractiveBook (52).
    expect(
      classifyContentKind({ info: { type: codeOf("H5P.CoursePresentation") } }),
    ).toBe("theory");
    expect(
      classifyContentKind({ info: { type: codeOf("H5P.InteractiveBook") } }),
    ).toBe("theory");
  });

  it("info.type chấp nhận cả JSON string", () => {
    expect(
      classifyContentKind({
        info: JSON.stringify({ type: codeOf("H5P.MultiChoice") }),
      }),
    ).toBe("exercise");
  });

  it("BỎ rule cũ item.type === 1: KHÔNG còn ảnh hưởng phân loại", () => {
    // item.type là cờ BE (0 bài giảng / 1 tài liệu), KHÁC info.type.
    // type === 1 + info quiz → vẫn exercise (rule cũ sẽ ép theory).
    expect(
      classifyContentKind({
        type: 1,
        info: { type: codeOf("H5P.MultiChoice") },
      }),
    ).toBe("exercise");
    // type === 1 không có info → theory qua fallback (không phải qua rule cũ).
    expect(classifyContentKind({ type: 1 })).toBe("theory");
  });

  it("(c) fallback → theory khi không có cờ/mã hợp lệ", () => {
    expect(classifyContentKind({})).toBe("theory");
    expect(classifyContentKind({ info: "khong-phai-json" })).toBe("theory");
    expect(classifyContentKind({ info: { type: 0 } })).toBe("theory");
  });

  it("EXERCISE_CODES chứa mã của loại quiz/game, không chứa container", () => {
    expect(EXERCISE_CODES.has(codeOf("H5P.SingleChoiceSet"))).toBe(true);
    expect(EXERCISE_CODES.has(codeOf("H5P.MemoryGame"))).toBe(true);
    expect(EXERCISE_CODES.has(codeOf("H5P.InteractiveVideo"))).toBe(false);
    expect(EXERCISE_CODES.has(codeOf("H5P.CoursePresentation"))).toBe(false);
  });
});

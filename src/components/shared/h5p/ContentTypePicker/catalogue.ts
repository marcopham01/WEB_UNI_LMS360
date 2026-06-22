import {
  VideoCameraIcon,
  QuestionMarkCircleIcon,
  CheckCircleIcon,
  ListBulletIcon,
  PencilSquareIcon,
  PresentationChartBarIcon,
  BookOpenIcon,
  Bars3BottomLeftIcon,
  PhotoIcon,
  PuzzlePieceIcon,
  SparklesIcon,
  Squares2X2Icon,
  ChatBubbleLeftRightIcon,
  ClockIcon,
  MicrophoneIcon,
  RectangleStackIcon,
  CalculatorIcon,
} from "@heroicons/react/24/outline";

/**
 * Nhóm loại bài giảng (theo §3 spec 09-soan-giang-h5p).
 * Mỗi nhóm có nhãn tiếng Việt riêng được tra qua i18n key `soan_giang.groups.<id>`.
 */
export type ContentTypeGroupId =
  | "video"
  | "quiz"
  | "presentation"
  | "document"
  | "game"
  | "other";

/** Phân loại mục đích sư phạm của một loại bài giảng. */
export type ContentKind = "theory" | "exercise";

export interface ContentTypeDef {
  /** machine-name H5P (mainLibrary) — phải khớp config.checkNumUIInteractive */
  library: string;
  /** i18n key cho nhãn tiếng Việt: soan_giang.types.<key>.label */
  i18nKey: string;
  /** Heroicon component */
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  group: ContentTypeGroupId;
  /** Loại tiêu biểu — đẩy lên đầu nhóm + có thể làm nổi bật */
  headline?: boolean;
  /**
   * Loại CHƯA được cài trên máy chủ nội dung H5P từ xa (spec 09 §8 R1).
   * Được suy ra runtime từ AVAILABLE_LIBRARIES (không gắn cờ thủ công).
   * Picker render badge "Sắp có" + vô hiệu hóa click cho các loại này.
   */
  comingSoon?: boolean;
  /**
   * Phân loại Lý thuyết / Bài tập của loại này. Nếu BỎ TRỐNG → suy ra mặc định
   * theo group (xem GROUP_DEFAULT_KIND): quiz/game = exercise, còn lại = theory.
   * Chỉ khai báo tường minh khi muốn GHI ĐÈ mặc định cho 1 loại cụ thể (ví dụ
   * trường muốn CoursePresentation tính là "exercise" thì set kind: "exercise"
   * ngay tại entry đó — chỉ sửa 1 chỗ).
   *
   * GIỚI HẠN H5P: metadata danh sách KHÔNG cho biết một "container"
   * (InteractiveVideo, CoursePresentation, InteractiveBook, Column,
   * BranchingScenario) có nhúng câu hỏi chấm điểm hay không. Nên một video
   * tương tác có quiz bên trong vẫn bị xếp "theory". Auto-detect chính xác là
   * BẤT KHẢ THI từ metadata hiện có; giải pháp đúng là cho GV tự gắn nhãn mục
   * đích khi lưu (đề xuất tương lai).
   */
  kind?: ContentKind;
}

/** Mặc định Lý thuyết / Bài tập theo group khi entry không khai báo `kind`. */
export const GROUP_DEFAULT_KIND: Record<ContentTypeGroupId, ContentKind> = {
  video: "theory",
  quiz: "exercise",
  presentation: "theory",
  document: "theory",
  game: "exercise",
  other: "theory",
};

/** Suy ra kind của 1 entry: override `kind` nếu có, ngược lại theo group. */
export const resolveContentKind = (def: ContentTypeDef): ContentKind =>
  def.kind ?? GROUP_DEFAULT_KIND[def.group];

/**
 * Danh sách library ĐÃ KIỂM CHỨNG có cài trên máy chủ nội dung H5P (qua quan
 * sát thực tế H5P Hub trên server). MỌI library NGOÀI danh sách này được đánh
 * dấu comingSoon = true (badge "Sắp có" + chặn click).
 *
 * LƯU Ý BẢO TRÌ: danh sách dựa trên Hub quan sát thực tế tại thời điểm hiện
 * tại, CẦN ĐỐI CHIẾU LẠI với server khi có dịp (lý tưởng là lấy động qua API
 * danh sách library đã cài thay vì cờ tĩnh).
 */
export const AVAILABLE_LIBRARIES = new Set<string>([
  "H5P.InteractiveVideo",
  "H5P.CoursePresentation",
  "H5P.SingleChoiceSet",
  "H5P.MultiChoice",
  "H5P.Blanks",
  "H5P.DragText",
  "H5P.MarkTheWords",
  "H5P.Essay",
  "H5P.TrueFalse",
  "H5P.ArithmeticQuiz",
  "H5P.QuestionSet",
  "H5P.FindTheWords",
  "H5P.Crossword",
  "H5P.MemoryGame",
  "H5P.ImagePair",
  "H5P.DragQuestion",
  "H5P.Column",
]);

/**
 * Danh mục ĐẦY ĐỦ các loại bài giảng, xây từ machine-name trong
 * config.checkNumUIInteractive() (src/common/config.ts). KHÔNG tự chế mã type:
 * mã type được suy ra runtime qua config.checkNumUIInteractive(library).
 *
 * Thứ tự trong mảng = thứ tự hiển thị trong nhóm (headline trước).
 */
export const CONTENT_TYPE_CATALOGUE: ContentTypeDef[] = [
  // ===== Video tương tác =====
  {
    library: "H5P.InteractiveVideo",
    i18nKey: "interactive_video",
    icon: VideoCameraIcon,
    group: "video",
    headline: true,
  },

  // ===== Câu hỏi & Trắc nghiệm =====
  {
    library: "H5P.QuestionSet",
    i18nKey: "question_set",
    icon: QuestionMarkCircleIcon,
    group: "quiz",
    headline: true,
  },
  {
    library: "H5P.SingleChoiceSet",
    i18nKey: "single_choice_set",
    icon: CheckCircleIcon,
    group: "quiz",
    headline: true,
  },
  {
    library: "H5P.MultiChoice",
    i18nKey: "multi_choice",
    icon: ListBulletIcon,
    group: "quiz",
    headline: true,
  },
  {
    library: "H5P.Blanks",
    i18nKey: "blanks",
    icon: PencilSquareIcon,
    group: "quiz",
    headline: true,
  },
  {
    library: "H5P.DragText",
    i18nKey: "drag_text",
    icon: Bars3BottomLeftIcon,
    group: "quiz",
    headline: true,
  },
  {
    library: "H5P.TrueFalse",
    i18nKey: "true_false",
    icon: CheckCircleIcon,
    group: "quiz",
    headline: true,
  },
  {
    library: "H5P.Essay",
    i18nKey: "essay",
    icon: PencilSquareIcon,
    group: "quiz",
    headline: true,
  },
  {
    library: "H5P.MarkTheWords",
    i18nKey: "mark_the_words",
    icon: Bars3BottomLeftIcon,
    group: "quiz",
  },
  {
    library: "H5P.DragQuestion",
    i18nKey: "drag_question",
    icon: PuzzlePieceIcon,
    group: "quiz",
  },
  {
    library: "H5P.Summary",
    i18nKey: "summary",
    icon: ListBulletIcon,
    group: "quiz",
  },
  {
    library: "H5P.Dictation",
    i18nKey: "dictation",
    icon: PencilSquareIcon,
    group: "quiz",
  },
  {
    library: "H5P.GuessTheAnswer",
    i18nKey: "guess_the_answer",
    icon: QuestionMarkCircleIcon,
    group: "quiz",
  },
  {
    library: "H5P.Questionnaire",
    i18nKey: "questionnaire",
    icon: ListBulletIcon,
    group: "quiz",
  },
  {
    library: "H5P.PersonalityQuiz",
    i18nKey: "personality_quiz",
    icon: SparklesIcon,
    group: "quiz",
  },
  {
    library: "H5P.MultiMediaChoice",
    i18nKey: "multi_media_choice",
    icon: PhotoIcon,
    group: "quiz",
  },
  {
    library: "H5P.SortParagraphs",
    i18nKey: "sort_paragraphs",
    icon: Bars3BottomLeftIcon,
    group: "quiz",
  },

  // ===== Trình chiếu & Sách =====
  {
    library: "H5P.CoursePresentation",
    i18nKey: "course_presentation",
    icon: PresentationChartBarIcon,
    group: "presentation",
    headline: true,
  },
  {
    library: "H5P.InteractiveBook",
    i18nKey: "interactive_book",
    icon: BookOpenIcon,
    group: "presentation",
    headline: true,
  },
  {
    library: "H5P.Column",
    i18nKey: "column",
    icon: RectangleStackIcon,
    group: "presentation",
  },
  {
    library: "H5P.BranchingScenario",
    i18nKey: "branching_scenario",
    icon: PuzzlePieceIcon,
    group: "presentation",
  },

  // ===== Tài liệu & Trình bày =====
  {
    library: "H5P.Accordion",
    i18nKey: "accordion",
    icon: Bars3BottomLeftIcon,
    group: "document",
  },
  {
    library: "H5P.Dialogcards",
    i18nKey: "dialog_cards",
    icon: ChatBubbleLeftRightIcon,
    group: "document",
  },
  {
    library: "H5P.Flashcards",
    i18nKey: "flashcards",
    icon: RectangleStackIcon,
    group: "document",
  },
  {
    library: "H5P.DocumentationTool",
    i18nKey: "documentation_tool",
    icon: Bars3BottomLeftIcon,
    group: "document",
  },
  {
    library: "H5P.Cornell",
    i18nKey: "cornell",
    icon: PencilSquareIcon,
    group: "document",
  },
  {
    library: "H5P.StructureStrip",
    i18nKey: "structure_strip",
    icon: Bars3BottomLeftIcon,
    group: "document",
  },
  {
    library: "H5P.Timeline",
    i18nKey: "timeline",
    icon: ClockIcon,
    group: "document",
  },
  {
    library: "H5P.Chart",
    i18nKey: "chart",
    icon: PresentationChartBarIcon,
    group: "document",
  },

  // ===== Trò chơi học tập =====
  {
    library: "H5P.MemoryGame",
    i18nKey: "memory_game",
    icon: PuzzlePieceIcon,
    group: "game",
  },
  {
    library: "H5P.Crossword",
    i18nKey: "crossword",
    icon: Squares2X2Icon,
    group: "game",
  },
  {
    library: "H5P.FindTheWords",
    i18nKey: "find_the_words",
    icon: Squares2X2Icon,
    group: "game",
  },
  {
    library: "H5P.ImagePair",
    i18nKey: "image_pair",
    icon: PhotoIcon,
    group: "game",
  },
  {
    library: "H5P.ImageSequencing",
    i18nKey: "image_sequencing",
    icon: PhotoIcon,
    group: "game",
  },
  {
    library: "H5P.ArithmeticQuiz",
    i18nKey: "arithmetic_quiz",
    icon: CalculatorIcon,
    group: "game",
  },

  // ===== Khác =====
  {
    library: "H5P.ImageHotspots",
    i18nKey: "image_hotspots",
    icon: PhotoIcon,
    group: "other",
  },
  {
    library: "H5P.ImageHotspotQuestion",
    i18nKey: "image_hotspot_question",
    icon: PhotoIcon,
    group: "other",
  },
  {
    library: "H5P.ImageMultipleHotspotQuestion",
    i18nKey: "image_multiple_hotspot_question",
    icon: PhotoIcon,
    group: "other",
  },
  {
    library: "H5P.ImageSlider",
    i18nKey: "image_slider",
    icon: PhotoIcon,
    group: "other",
  },
  {
    library: "H5P.ImageJuxtaposition",
    i18nKey: "image_juxtaposition",
    icon: PhotoIcon,
    group: "other",
  },
  {
    library: "H5P.Agamotto",
    i18nKey: "agamotto",
    icon: PhotoIcon,
    group: "other",
  },
  {
    library: "H5P.Collage",
    i18nKey: "collage",
    icon: PhotoIcon,
    group: "other",
  },
  {
    library: "H5P.ThreeImage",
    i18nKey: "three_image",
    icon: PhotoIcon,
    group: "other",
  },
  {
    library: "H5P.Audio",
    i18nKey: "audio",
    icon: MicrophoneIcon,
    group: "other",
  },
  {
    library: "H5P.AudioRecorder",
    i18nKey: "audio_recorder",
    icon: MicrophoneIcon,
    group: "other",
  },
  {
    library: "H5P.SpeakTheWords",
    i18nKey: "speak_the_words",
    icon: MicrophoneIcon,
    group: "other",
  },
  {
    library: "H5P.SpeakTheWordsSet",
    i18nKey: "speak_the_words_set",
    icon: MicrophoneIcon,
    group: "other",
  },
  {
    library: "H5P.IFrameEmbed",
    i18nKey: "iframe_embed",
    icon: Squares2X2Icon,
    group: "other",
  },
  {
    library: "H5P.KewArCode",
    i18nKey: "kewar_code",
    icon: Squares2X2Icon,
    group: "other",
  },
  {
    library: "H5P.AdventCalendar",
    i18nKey: "advent_calendar",
    icon: CalculatorIcon,
    group: "other",
  },
  {
    library: "H5P.ARScavenger",
    i18nKey: "ar_scavenger",
    icon: SparklesIcon,
    group: "other",
  },
  {
    library: "H5P.TwitterUserFeed",
    i18nKey: "twitter_user_feed",
    icon: ChatBubbleLeftRightIcon,
    group: "other",
  },
];

/** Thứ tự hiển thị các nhóm trong picker. */
export const GROUP_ORDER: ContentTypeGroupId[] = [
  "video",
  "quiz",
  "presentation",
  "document",
  "game",
  "other",
];

/** Loại CHƯA cài trên server (không nằm trong AVAILABLE_LIBRARIES). */
export const isComingSoon = (library: string): boolean =>
  !AVAILABLE_LIBRARIES.has(library);

/**
 * Map machine-name library → kind (theory/exercise), suy ra từ catalogue
 * (override `kind` per-entry hoặc mặc định theo group). Dùng cho phân loại
 * nội dung ĐÃ LƯU trong classifyContentKind (contentKind.ts).
 */
export const CONTENT_KIND_BY_LIBRARY: ReadonlyMap<string, ContentKind> =
  (() => {
    const map = new Map<string, ContentKind>();
    for (const def of CONTENT_TYPE_CATALOGUE) {
      map.set(def.library, resolveContentKind(def));
    }
    return map;
  })();

/** Gom danh mục theo nhóm, headline trước, giữ thứ tự khai báo. */
export function groupCatalogue(): Record<ContentTypeGroupId, ContentTypeDef[]> {
  const grouped = {
    video: [],
    quiz: [],
    presentation: [],
    document: [],
    game: [],
    other: [],
  } as Record<ContentTypeGroupId, ContentTypeDef[]>;

  for (const def of CONTENT_TYPE_CATALOGUE) {
    // Suy ra comingSoon từ AVAILABLE_LIBRARIES thay vì gắn cờ thủ công.
    grouped[def.group].push({ ...def, comingSoon: isComingSoon(def.library) });
  }
  // headline trước trong mỗi nhóm (ổn định)
  for (const g of GROUP_ORDER) {
    grouped[g].sort((a, b) => (b.headline ? 1 : 0) - (a.headline ? 1 : 0));
  }
  return grouped;
}

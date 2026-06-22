import _ from "lodash";

const config = {
  checkNumUIInteractive(libPlay: string) {
    if (_.includes(libPlay, "H5P.InteractiveVideo")) {
      // video tương tác
      return 1;
    } else if (_.includes(libPlay, "H5P.CoursePresentation")) {
      // slide tương tác
      return 2;
    } else if (_.includes(libPlay, "H5P.SingleChoiceSet")) {
      // trắc nghiệm một đáp án
      return 3;
    } else if (_.includes(libPlay, "H5P.MultiChoice")) {
      // trắc nghiệm nhiều đáp án
      return 4;
    } else if (_.includes(libPlay, "H5P.Blanks")) {
      // điền vào chỗ trống
      return 5;
    } else if (_.includes(libPlay, "H5P.DragText")) {
      // Kéo và thả từ
      return 6;
    } else if (_.includes(libPlay, "H5P.MarkTheWords")) {
      // chọn từ phù hợp.
      return 7;
    } else if (_.includes(libPlay, "H5P.Essay")) {
      // bài tập tự luận
      return 8;
    } else if (_.includes(libPlay, "H5P.TrueFalse")) {
      // câu hỏi đúng sai
      return 9;
    } else if (_.includes(libPlay, "H5P.ArithmeticQuiz")) {
      // bài tập tính nhanh
      return 10;
    } else if (_.includes(libPlay, "H5P.FindTheWords")) {
      // game nối các chữ cái
      return 11;
    } else if (_.includes(libPlay, "H5P.Crossword")) {
      // game ô chữ kì diệu
      return 12;
    } else if (_.includes(libPlay, "H5P.MemoryGame")) {
      // game trí nhớ
      return 13;
    } else if (_.includes(libPlay, "H5P.ImagePair")) {
      // game nối hình ảnh
      return 14;
    } else if (_.includes(libPlay, "H5P.DragQuestion")) {
      // game kéo thả nội dung
      return 15;
    } else if (_.includes(libPlay, "H5P.Column")) {
      // tạo bài kiểm tra đánh giá
      return 16;
    } else if (_.includes(libPlay, "H5P.ImageHotspots")) {
      // Những điểm truy cập hình ảnh
      return 17;
    } else if (_.includes(libPlay, "H5P.Accordion")) {
      // Accordion
      return 18;
    } else if (_.includes(libPlay, "H5P.Dialogcards")) {
      // Thẻ hội thoại
      return 19;
    } else if (_.includes(libPlay, "H5P.DocumentationTool")) {
      // Công cụ tài liệu
      return 20;
    } else if (_.includes(libPlay, "H5P.QuestionSet")) {
      // câu đố(bộ câu hỏi)
      return 21;
    } else if (_.includes(libPlay, "H5P.ImageSlider")) {
      // thanh trượt hình ảnh
      return 22;
    } else if (_.includes(libPlay, "H5P.IFrameEmbed")) {
      // bộ nhúng khu nội tuyến
      return 23;
    } else if (
      _.includes(libPlay, "H5P.Audio") &&
      !_.includes(libPlay, "H5P.AudioRecorder")
    ) {
      // Audio (loại trừ H5P.AudioRecorder vì tên chứa "H5P.Audio" — xem nhánh type 32)
      return 24;
    } else if (_.includes(libPlay, "H5P.Timeline")) {
      // mốc thời gian
      return 25;
    } else if (_.includes(libPlay, "H5P.SpeakTheWordsSet")) {
      // Nói bộ từ
      return 26;
    } else if (_.includes(libPlay, "H5P.ImageMultipleHotspotQuestion")) {
      // tìm nhiều điểm phát sóng
      return 27;
    } else if (_.includes(libPlay, "H5P.SpeakTheWords")) {
      // Nói các từ
      return 28;
    } else if (_.includes(libPlay, "H5P.ImageHotspotQuestion")) {
      // Tìm điểm phát sóng
      return 29;
    } else if (_.includes(libPlay, "H5P.ImageSequencing")) {
      // sắp xếp theo trình tự hình ảnh
      return 30;
    } else if (_.includes(libPlay, "H5P.ImageJuxtaposition")) {
      // vị trí kêt hợp hình ảnh
      return 31;
    } else if (_.includes(libPlay, "H5P.AudioRecorder")) {
      // máy ghi âm
      return 32;
    } else if (_.includes(libPlay, "H5P.Agamotto")) {
      // agamotto(trộn hình ảnh)
      return 33;
    } else if (_.includes(libPlay, "H5P.Dictation")) {
      // Chính tả
      return 34;
    } else if (_.includes(libPlay, "H5P.GuessTheAnswer")) {
      // đoán câu trả lời
      return 35;
    } else if (_.includes(libPlay, "H5P.Collage")) {
      // ảnh ghép
      return 36;
    } else if (_.includes(libPlay, "H5P.BranchingScenario")) {
      // kịch bản phân nhánh
      return 37;
    } else if (_.includes(libPlay, "H5P.PersonalityQuiz")) {
      // câu đố về tính cách
      return 38;
    } else if (_.includes(libPlay, "H5P.Questionnaire")) {
      // bảng câu hỏi
      return 39;
    } else if (_.includes(libPlay, "H5P.ThreeImage")) {
      // chuyến tham quan ảo(360)
      return 40;
    } else if (_.includes(libPlay, "H5P.Chart")) {
      // biểu đồ
      return 41;
    } else if (_.includes(libPlay, "H5P.KewArCode")) {
      // KewAr Code
      return 42;
    } else if (_.includes(libPlay, "H5P.AdventCalendar")) {
      // lịch ra đời
      return 43;
    } else if (_.includes(libPlay, "H5P.SortParagraphs")) {
      // sắp xếp các đoạn văn
      return 44;
    } else if (_.includes(libPlay, "H5P.MultiMediaChoice")) {
      // lựa chọn hình ảnh
      return 45;
    } else if (_.includes(libPlay, "H5P.Cornell")) {
      // Cornell note
      return 46;
    } else if (_.includes(libPlay, "H5P.ARScavenger")) {
      // ARScavenger
      return 47;
    } else if (_.includes(libPlay, "H5P.StructureStrip")) {
      // StructureStrip
      return 48;
    } else if (_.includes(libPlay, "H5P.TwitterUserFeed")) {
      // Twitter User Feed
      return 49;
    } else if (_.includes(libPlay, "H5P.Summary")) {
      // Trắc nghiệm chọn câu trả lời đúng nhất
      return 50;
    } else if (_.includes(libPlay, "H5P.Flashcards")) {
      // những thẻ ghi chú
      return 51;
    } else if (_.includes(libPlay, "H5P.InteractiveBook")) {
      // Tạo danh sách bài tập với nhiều dạng tương tác
      return 52;
    } else {
      return 0;
    }
  },
};

export default config;

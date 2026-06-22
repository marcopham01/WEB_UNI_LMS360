import { useState } from "react";
import { useTranslation } from "react-i18next";
import { UniButton } from "@/components/shared/UniButton";
import { UniInput } from "@/components/shared/input/UniInput";
import { gradeScalesApi, GradeScaleConvertResult } from "@/apis/modules/grade_scales";

export default function ConvertScorePanel() {
  const { t } = useTranslation();
  const [score, setScore] = useState("");
  const [result, setResult] = useState<GradeScaleConvertResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConvert = async () => {
    const numScore = parseFloat(score);
    if (isNaN(numScore)) {
      setError(t("academic_ops.grade_scales.convert.invalid_score", "Vui long nhap diem hop le"));
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await gradeScalesApi.convert(numScore);
      const data = res?.data ?? res;
      setResult(data);
    } catch {
      setError(t("academic_ops.grade_scales.convert.error", "Khong the quy doi diem"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dark:bg-dark-800 dark:border-dark-600 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <h3 className="dark:text-dark-100 mb-3 text-sm font-semibold text-gray-800">
        {t("academic_ops.grade_scales.convert.title", "Thu quy doi diem")}
      </h3>

      <div className="flex items-end gap-3">
        <div className="flex-1">
          <label className="dark:text-dark-200 mb-1 block text-sm font-medium text-gray-700">
            {t("academic_ops.grade_scales.convert.score_label", "Diem so (0-10)")}
          </label>
          <UniInput
            type="number"
            placeholder="7.5"
            value={score}
            onChange={(e) => setScore(e.target.value)}
            className="h-10 w-full"
            min={0}
            max={10}
            step={0.1}
          />
        </div>
        <UniButton
          variant="primary"
          onClick={handleConvert}
          disabled={loading || !score}
          className="shrink-0"
        >
          {loading
            ? t("academic_ops.grade_scales.convert.loading", "Dang tinh...")
            : t("academic_ops.grade_scales.convert.button", "Quy doi")}
        </UniButton>
      </div>

      {error && (
        <p className="mt-2 text-sm text-red-500">{error}</p>
      )}

      {result && (
        <div className="dark:bg-dark-700 mt-3 rounded-md bg-green-50 p-3">
          <p className="dark:text-dark-100 text-sm font-medium text-gray-800">
            {t("academic_ops.grade_scales.convert.result_label", "Ket qua:")}
          </p>
          <div className="mt-1 grid grid-cols-2 gap-2 text-sm">
            <div className="dark:text-dark-300 text-gray-600">
              {t("academic_ops.grade_scales.columns.letter", "Xep loai:")}
              <span className="ml-1 font-semibold text-gray-900 dark:text-white">{result.letter}</span>
            </div>
            <div className="dark:text-dark-300 text-gray-600">
              {t("academic_ops.grade_scales.columns.grade_point", "Diem he 4:")}
              <span className="ml-1 font-semibold text-gray-900 dark:text-white">{result.grade_point}</span>
            </div>
            <div className="dark:text-dark-300 col-span-2 text-gray-600">
              {t("academic_ops.grade_scales.columns.is_pass", "Ket qua:")}
              <span
                className={`ml-1 font-semibold ${result.is_pass ? "text-green-600" : "text-red-600"}`}
              >
                {result.is_pass
                  ? t("academic_ops.grade_scales.pass", "Dat")
                  : t("academic_ops.grade_scales.fail", "Truot")}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

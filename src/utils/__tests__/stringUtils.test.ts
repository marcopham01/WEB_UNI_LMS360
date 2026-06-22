import { describe, it, expect } from "vitest";
import {
  isString,
  equalsIgnoreCase,
  JSONParse,
  urlDecode,
  formatParams,
  normalizeString,
  isEqualNormalizedString,
  isNormalizedStringEndsWith,
  isNormalizedStringIncludes,
  filterOption,
} from "../stringUtils";

describe("stringUtils", () => {
  describe("isString", () => {
    it("should return true for string values", () => {
      expect(isString("hello")).toBe(true);
      expect(isString("")).toBe(true);
      expect(isString("123")).toBe(true);
    });

    it("should return false for non-string values", () => {
      expect(isString(123)).toBe(false);
      expect(isString(null)).toBe(false);
      expect(isString(undefined)).toBe(false);
      expect(isString({})).toBe(false);
      expect(isString([])).toBe(false);
    });
  });

  describe("equalsIgnoreCase", () => {
    it("should compare strings ignoring case", () => {
      expect(equalsIgnoreCase("Hello", "hello")).toBe(true);
      expect(equalsIgnoreCase("WORLD", "world")).toBe(true);
      expect(equalsIgnoreCase("Test", "test")).toBe(true);
    });

    it("should return false for different strings", () => {
      expect(equalsIgnoreCase("hello", "world")).toBe(false);
      expect(equalsIgnoreCase("test", "testing")).toBe(false);
    });

    it("should return null for non-string inputs", () => {
      expect(equalsIgnoreCase(123, "hello")).toBe(null);
      expect(equalsIgnoreCase("hello", null)).toBe(null);
      expect(equalsIgnoreCase(null, undefined)).toBe(null);
    });
  });

  describe("JSONParse", () => {
    it("should parse valid JSON strings", () => {
      expect(JSONParse('{"key": "value"}')).toEqual({ key: "value" });
      expect(JSONParse("[1, 2, 3]")).toEqual([1, 2, 3]);
      expect(JSONParse('"hello"')).toBe("hello");
      expect(JSONParse("123")).toBe(123);
    });

    it("should return default value for invalid JSON", () => {
      expect(JSONParse("invalid json")).toBe(null);
      expect(JSONParse("invalid json", "default")).toBe("default");
      expect(JSONParse("{invalid}", {})).toEqual({});
    });

    it("should return default value for non-string inputs", () => {
      expect(JSONParse(123)).toBe(null);
      expect(JSONParse(null)).toBe(null);
      expect(JSONParse(undefined, "default")).toBe("default");
    });
  });

  describe("urlDecode", () => {
    it("should decode URL-encoded strings", () => {
      expect(urlDecode("Hello%20World")).toBe("Hello World");
      expect(urlDecode("test%40example.com")).toBe("test@example.com");
      expect(urlDecode("100%25")).toBe("100%");
    });

    it("should handle already decoded strings", () => {
      expect(urlDecode("Hello World")).toBe("Hello World");
      expect(urlDecode("test@example.com")).toBe("test@example.com");
    });

    it("should throw error for non-string inputs", () => {
      expect(() => urlDecode(123 as any)).toThrow("Invalid URL encoding");
      expect(() => urlDecode(null as any)).toThrow("Invalid URL encoding");
    });
  });

  describe("formatParams", () => {
    it("should format object to URL parameters", () => {
      const params = { name: "John Doe", age: 30, city: "New York" };
      const result = formatParams(params);
      expect(result).toBe("name=John%20Doe&age=30&city=New%20York");
    });

    it("should handle empty object", () => {
      expect(formatParams({})).toBe("");
    });

    it("should handle special characters", () => {
      const params = { email: "test@example.com", message: "Hello & Welcome!" };
      const result = formatParams(params);
      expect(result).toBe(
        "email=test%40example.com&message=Hello%20%26%20Welcome!",
      );
    });
  });

  describe("normalizeString", () => {
    it("should normalize Vietnamese strings", () => {
      expect(normalizeString("Nguyễn Văn A")).toBe("nguyen van a");
      expect(normalizeString("Trần Thị B")).toBe("tran thi b");
      expect(normalizeString("Lê Hoàng C")).toBe("le hoang c");
    });

    it("should handle strings without accents", () => {
      expect(normalizeString("Hello World")).toBe("hello world");
      expect(normalizeString("TEST")).toBe("test");
    });
  });

  describe("isEqualNormalizedString", () => {
    it("should compare normalized strings", () => {
      expect(isEqualNormalizedString("Nguyễn", "nguyen")).toBe(true);
      expect(isEqualNormalizedString("Trần", "TRAN")).toBe(true);
      expect(isEqualNormalizedString("Hello", "hello")).toBe(true);
    });

    it("should return false for different strings", () => {
      expect(isEqualNormalizedString("Nguyễn", "Trần")).toBe(false);
      expect(isEqualNormalizedString("hello", "world")).toBe(false);
    });

    it("should return false for non-string inputs", () => {
      expect(isEqualNormalizedString(123 as any, "hello")).toBe(false);
      expect(isEqualNormalizedString("hello", null as any)).toBe(false);
    });
  });

  describe("isNormalizedStringEndsWith", () => {
    it("should check if normalized string ends with another", () => {
      expect(isNormalizedStringEndsWith("Nguyễn Văn A", "văn a")).toBe(true);
      expect(isNormalizedStringEndsWith("Hello World", "world")).toBe(true);
      expect(isNormalizedStringEndsWith("Testing", "ING")).toBe(true);
    });

    it("should return false when string does not end with suffix", () => {
      expect(isNormalizedStringEndsWith("Hello World", "hello")).toBe(false);
      expect(isNormalizedStringEndsWith("Testing", "test")).toBe(false);
    });

    it("should return false for non-string inputs", () => {
      expect(isNormalizedStringEndsWith(123 as any, "hello")).toBe(false);
      expect(isNormalizedStringEndsWith("hello", null as any)).toBe(false);
    });
  });

  describe("isNormalizedStringIncludes", () => {
    it("should check if normalized string includes another", () => {
      expect(isNormalizedStringIncludes("Nguyễn Văn A", "văn")).toBe(true);
      expect(isNormalizedStringIncludes("Hello World", "LO WO")).toBe(true);
      expect(isNormalizedStringIncludes("Testing", "EST")).toBe(true);
    });

    it("should return false when string does not include substring", () => {
      expect(isNormalizedStringIncludes("Hello World", "xyz")).toBe(false);
      expect(isNormalizedStringIncludes("Testing", "abc")).toBe(false);
    });

    it("should return false for non-string inputs", () => {
      expect(isNormalizedStringIncludes(123 as any, "hello")).toBe(false);
      expect(isNormalizedStringIncludes("hello", null as any)).toBe(false);
    });
  });

  describe("filterOption", () => {
    it("should filter options based on normalized input", () => {
      const option = { label: "Nguyễn Văn A", value: 1 };
      expect(filterOption("nguyen", option)).toBe(true);
      expect(filterOption("văn", option)).toBe(true);
      expect(filterOption("VAN", option)).toBe(true);
    });

    it("should return false for non-matching options", () => {
      const option = { label: "Nguyễn Văn A", value: 1 };
      expect(filterOption("xyz", option)).toBe(false);
      expect(filterOption("test", option)).toBe(false);
    });

    it("should return false for undefined option", () => {
      expect(filterOption("test", undefined)).toBe(false);
    });
  });
});

import { describe, expect, it } from "vitest";
import {
  extractJsonBlock,
  extractText,
  parseAIResponse,
  parseQuotaExhaustion,
  classifyError,
  type GenerateResponse,
} from "./worker";

// ---------------------------- extractText ----------------------------

describe("extractText", () => {
  it("returns plain strings as-is", () => {
    expect(extractText('{"titles":[]}')).toBe('{"titles":[]}');
  });

  it("extracts response field", () => {
    expect(extractText({ response: '{"titles":[]}' })).toBe('{"titles":[]}');
  });

  it("extracts text field", () => {
    expect(extractText({ text: '{"titles":[]}' })).toBe('{"titles":[]}');
  });

  it("extracts choices[0].text", () => {
    expect(extractText({ choices: [{ text: '{"titles":[]}' }] })).toBe('{"titles":[]}');
  });

  it("extracts choices[0].message.content", () => {
    expect(
      extractText({ choices: [{ message: { content: '{"titles":[]}' } }] }),
    ).toBe('{"titles":[]}');
  });

  it("falls back to JSON.stringify for unknown shapes", () => {
    expect(extractText({ foo: "bar" })).toBe('{"foo":"bar"}');
  });
});

// ---------------------------- extractJsonBlock ----------------------------

describe("extractJsonBlock", () => {
  it("parses a clean JSON object", () => {
    expect(extractJsonBlock('{"titles":["a"],"description":"x","hashtags":["#a"]}')).toBe(
      '{"titles":["a"],"description":"x","hashtags":["#a"]}',
    );
  });

  it("strips markdown fences", () => {
    const input = '```json\n{"titles":["a"],"description":"x","hashtags":["#a"]}\n```';
    expect(extractJsonBlock(input)).toBe('{"titles":["a"],"description":"x","hashtags":["#a"]}');
  });

  it("ignores leading prose and finds the JSON object", () => {
    const input = 'Here is the result:\n{"titles":["a"],"description":"x","hashtags":["#a"]}';
    expect(extractJsonBlock(input)).toBe('{"titles":["a"],"description":"x","hashtags":["#a"]}');
  });

  it("repairs missing commas between adjacent string literals", () => {
    const input =
      '{"titles":["a" "b" "c"],"description":"x","hashtags":["#a","#b","#c"]}';
    expect(extractJsonBlock(input)).toBe(
      '{"titles":["a", "b", "c"],"description":"x","hashtags":["#a","#b","#c"]}',
    );
  });

  it("preserves newlines inside string values", () => {
    const input =
      '{"titles":["a"],"description":"line one\\nline two","hashtags":["#a"]}';
    expect(JSON.parse(extractJsonBlock(input)).description).toBe("line one\nline two");
  });

  it("throws when no JSON object is present", () => {
    expect(() => extractJsonBlock("just some prose")).toThrow("no-parseable-json");
    expect(() => extractJsonBlock("[]")).toThrow("no-parseable-json");
  });
});

// ---------------------------- parseAIResponse ----------------------------

describe("parseAIResponse", () => {
  const validKit: GenerateResponse = {
    titles: [
      "Title one",
      "Title two",
      "Title three",
      "Title four",
      "Title five",
    ],
    description: "A description with a call to action.",
    hashtags: ["#a", "#b", "#c", "#d", "#e", "#f", "#g", "#h", "#i", "#j", "#k", "#l"],
  };

  it("parses valid JSON and validates schema", () => {
    const result = parseAIResponse(JSON.stringify(validKit));
    expect(result.titles).toHaveLength(5);
    expect(result.hashtags).toHaveLength(12);
  });

  it("parses wrapped model response (choices[0].text)", () => {
    const result = parseAIResponse({
      choices: [{ text: JSON.stringify(validKit) }],
    });
    expect(result.titles).toHaveLength(5);
  });

  it("rejects invalid JSON", () => {
    expect(() => parseAIResponse("{not json")).toThrow();
    expect(() => parseAIResponse("")).toThrow();
  });

  it("rejects truncated JSON", () => {
    expect(() =>
      parseAIResponse('{"titles":["a","b"],"description":"x","hashtags":["#a"]'),
    ).toThrow();
  });

  it("rejects wrong number of titles (schema mismatch)", () => {
    const bad = { ...validKit, titles: validKit.titles.slice(0, 3) };
    expect(() => parseAIResponse(JSON.stringify(bad))).toThrow("schema-mismatch");
  });

  it("rejects wrong number of hashtags (schema mismatch)", () => {
    const bad = { ...validKit, hashtags: validKit.hashtags.slice(0, 5) };
    expect(() => parseAIResponse(JSON.stringify(bad))).toThrow("schema-mismatch");
  });
});

// ---------------------------- classifyError ----------------------------

describe("classifyError", () => {
  it("classifies timeout", () => {
    expect(classifyError(new Error("AbortSignal timed out")).category).toBe("timeout");
    expect(classifyError(new Error("operation was aborted")).category).toBe("timeout");
  });

  it("classifies rate limit", () => {
    expect(classifyError(new Error("rate limit exceeded")).category).toBe("rate-limit");
    expect(classifyError(new Error("HTTP 429")).category).toBe("rate-limit");
  });

  it("classifies quota exhaustion with retryAfter", () => {
    const result = classifyError(new Error("4006: you have used up your daily free allocation of 10,000 neurons"));
    expect(result.category).toBe("quota");
    expect(result.retryAfter).toBeGreaterThan(0);
    expect(result.retryAfter).toBeLessThanOrEqual(86400);
  });

  it("classifies quota exhaustion from 'daily free allocation' phrase", () => {
    const result = classifyError(new Error("you have used up your daily free allocation"));
    expect(result.category).toBe("quota");
    expect(result.retryAfter).toBeDefined();
  });

  it("classifies network failure", () => {
    expect(classifyError(new Error("network failure")).category).toBe("network");
    expect(classifyError(new Error("fetch failed")).category).toBe("network");
  });

  it("classifies model errors", () => {
    expect(classifyError(new Error("invalid-json")).category).toBe("model");
    expect(classifyError(new Error("schema-mismatch")).category).toBe("model");
    expect(classifyError(new Error("no-parseable-json")).category).toBe("model");
    expect(classifyError(new Error("something else")).category).toBe("model");
  });
});

// ---------------------------- parseQuotaExhaustion ----------------------------

describe("parseQuotaExhaustion", () => {
  it("detects error code 4006", () => {
    const result = parseQuotaExhaustion("4006: you have used up your daily free allocation of 10,000 neurons");
    expect(result.exhausted).toBe(true);
    expect(result.retryAfter).toBeGreaterThan(0);
    expect(result.retryAfter).toBeLessThanOrEqual(86400);
  });

  it("detects 'daily free allocation' phrase", () => {
    const result = parseQuotaExhaustion("you have used up your daily free allocation");
    expect(result.exhausted).toBe(true);
    expect(result.retryAfter).toBeDefined();
  });

  it("detects 'neurons' keyword", () => {
    const result = parseQuotaExhaustion("daily neurons allocation exhausted");
    expect(result.exhausted).toBe(true);
  });

  it("returns false for non-quota errors", () => {
    expect(parseQuotaExhaustion("invalid-json").exhausted).toBe(false);
    expect(parseQuotaExhaustion("network failure").exhausted).toBe(false);
    expect(parseQuotaExhaustion("timeout").exhausted).toBe(false);
  });

  it("retryAfter is seconds until midnight UTC", () => {
    const result = parseQuotaExhaustion("4006: quota exceeded");
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
    const expected = Math.ceil((tomorrow.getTime() - now.getTime()) / 1000);
    expect(result.retryAfter).toBe(expected);
  });
});

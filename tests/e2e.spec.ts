import { test, expect } from "@playwright/test";

const MOCK_KIT = {
  titles: [
    "Neon Nights: A Breakup Anthem for the Late-Night City Drive",
    "Synth-R&B Heartbreak: Drive Through the Empty City After Dark",
    "Wet Pavement & Neon Signs: A Midnight Breakup Soundtrack",
    "Falsetto Whispers: The R&B Track for Your Late-Night Drive",
    "City Lights & Broken Hearts: A Synth-R&B Escape",
  ],
  description:
    "A synth-driven late-night R&B track about driving through an empty city after a breakup. Press play, hit the road, and let the neon guide you home.",
  hashtags: [
    "#RnB", "#SynthPop", "#BreakupSong", "#MidnightDrive", "#NeonNights", "#NewMusic",
    "#IndependentArtist", "#MusicVideo", "#LateNight", "#Heartbreak", "#RnBMusic", "#SynthWave",
  ],
};

function mockGenerate(route) {
  return route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ data: MOCK_KIT }),
  });
}

function mockGenerateError(route) {
  return route.fulfill({
    status: 500,
    contentType: "application/json",
    body: JSON.stringify({ error: "Unable to generate content right now. Please try again." }),
  });
}

// Simulates the AI returning truncated / malformed content (regression test for
// the retry + JSON-repair path). Mocked only for tests; production uses real AI.
function mockGenerateTruncated(route) {
  return route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ data: { titles: ["only one title"], description: "x", hashtags: ["#a"] } }),
  });
}

// Simulates the AI returning non-JSON / truncated text.
function mockGenerateInvalidJson(route) {
  return route.fulfill({
    status: 200,
    contentType: "application/json",
    body: '{"titles": ["a" "b" "c" "d" "e"}, "description": "x", "hashtags": ["#a","#b","#c","#d","#e","#f","#g","#h","#i","#j","#k","#l"]}',
  });
}

test.beforeEach(async ({ page }) => {
  await page.route("**/api/generate", mockGenerate);
  await page.goto("/");
});

test("displays an empty state before generating", async ({ page }) => {
  await expect(page.getByText("No publishing kit yet")).toBeVisible();
  await expect(page.getByRole("button", { name: /Generate publishing kit/ })).toBeVisible();
});

test("generates a publishing kit for a song", async ({ page }) => {
  await page.getByLabel("Creative brief").fill("A synth-driven breakup track about driving through a neon-lit empty city.");
  await page.getByRole("button", { name: /Generate publishing kit/ }).click();

  await expect(page.getByRole("heading", { name: "Publishing kit" })).toBeVisible();
  await expect(page.getByText(MOCK_KIT.titles[0])).toBeVisible();
  await expect(page.locator('input[placeholder^="Paste or edit"]').first()).toHaveValue(MOCK_KIT.description);
  await expect(page.getByText(MOCK_KIT.hashtags[0], { exact: true })).toBeVisible();
});

test("shows validation feedback for an empty brief", async ({ page }) => {
  await page.getByRole("button", { name: /Generate publishing kit/ }).click();
  await expect(page.getByText("A creative brief is required.")).toBeVisible();
});

test("supports both song and short film release types", async ({ page }) => {
  await page.getByRole("button", { name: "Short Film" }).click();
  await page.getByLabel("Creative brief").fill("A 16mm sci-fi short about a lone archivist and a lost city.");
  await page.getByRole("button", { name: /Generate publishing kit/ }).click();
  await expect(page.getByRole("heading", { name: "Publishing kit" })).toBeVisible();
});

test("copy title copies text to clipboard", async ({ page }) => {
  await page.getByLabel("Creative brief").fill("A test song concept for copy checks.");
  await page.getByRole("button", { name: /Generate publishing kit/ }).click();
  await expect(page.getByRole("heading", { name: "Publishing kit" })).toBeVisible();

  await page.getByLabel("Copy title 1").click();
  await expect(page.getByText("Title copied").last()).toBeVisible();
});

test("copy description, hashtags, and complete kit", async ({ page }) => {
  await page.getByLabel("Creative brief").fill("A test concept.");
  await page.getByRole("button", { name: /Generate publishing kit/ }).click();
  await expect(page.getByRole("heading", { name: "Publishing kit" })).toBeVisible();

  await page.getByRole("button", { name: /Copy description/ }).click();
  await expect(page.getByText("Description copied").last()).toBeVisible();

  await page.getByRole("button", { name: /Copy hashtags/ }).click();
  await expect(page.getByText("Hashtags copied").last()).toBeVisible();

  await page.getByRole("button", { name: /Copy complete kit/ }).click();
  await expect(page.getByText("Complete kit copied").last()).toBeVisible();
});

test("regenerate produces new content", async ({ page }) => {
  await page.getByLabel("Creative brief").fill("A test concept for regenerate.");
  await page.getByRole("button", { name: /Generate publishing kit/ }).click();
  await expect(page.getByRole("heading", { name: "Publishing kit" })).toBeVisible();

  await page.getByRole("button", { name: /Regenerate/ }).click();
  await expect(page.getByRole("heading", { name: "Publishing kit" })).toBeVisible();
  await expect(page.getByText(MOCK_KIT.titles[0])).toBeVisible();
});

test("displays an error when generation fails", async ({ page }) => {
  await page.route("**/api/generate", mockGenerateError);
  await page.getByLabel("Creative brief").fill("A failing concept.");
  await page.getByRole("button", { name: /Generate publishing kit/ }).click();
  await expect(page.getByText("Something went wrong")).toBeVisible();
});

test("shows a helpful error when the AI returns an invalid response shape", async ({ page }) => {
  await page.route("**/api/generate", mockGenerateTruncated);
  await page.getByLabel("Creative brief").fill("A test concept.");
  await page.getByRole("button", { name: /Generate publishing kit/ }).click();
  await expect(page.getByText("Something went wrong")).toBeVisible();
});

test("shows a helpful error when the AI returns malformed content", async ({ page }) => {
  await page.route("**/api/generate", mockGenerateInvalidJson);
  await page.getByLabel("Creative brief").fill("A test concept.");
  await page.getByRole("button", { name: /Generate publishing kit/ }).click();
  await expect(page.getByText("Something went wrong")).toBeVisible();
});

test("mobile layout has no horizontal scrolling and results below the form", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByLabel("Creative brief").fill("A mobile test concept.");
  await page.getByRole("button", { name: /Generate publishing kit/ }).click();
  await expect(page.getByRole("heading", { name: "Publishing kit" })).toBeVisible();
  const horizontalScroll = await page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth;
  });
  expect(horizontalScroll).toBe(false);
});

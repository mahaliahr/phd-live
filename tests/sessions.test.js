const assert = require("node:assert/strict");
const test = require("node:test");
const SessionsJson = require("../src/site/data/sessions.11ty.js");

test("exports sessions from raw input without accessing rendered content", () => {
  const note = {
    url: "/notes/example/",
    fileSlug: "example",
    rawInput: [
      "<!-- start:: 2026-01-01T00:00:00Z -->",
      "```",
      "start:: 2026-01-02T00:00:00Z",
      "```",
      "start:: 2026-01-03T10:00:00Z",
      "topic:: research",
      "end:: 2026-01-03T11:00:00Z",
      "start:: 2026-01-04T10:00:00Z",
      "topic:: writing",
    ].join("\n"),
    get templateContent() {
      throw new Error("rendered content is not available yet");
    },
  };

  const output = JSON.parse(new SessionsJson().render({
    collections: { all: [note], daily: [note] },
  }));

  assert.deepEqual(output.map(({ start, end, topic }) => ({ start, end, topic })), [
    { start: "2026-01-04T10:00:00.000Z", end: null, topic: "writing" },
    { start: "2026-01-03T10:00:00.000Z", end: "2026-01-03T11:00:00.000Z", topic: "research" },
  ]);
});

test("includes session data from front matter when raw input is unavailable", () => {
  const note = {
    url: "/notes/example/",
    fileSlug: "example",
    data: { start: "2026-01-03T10:00:00Z", topic: "research" },
  };

  const output = JSON.parse(new SessionsJson().render({ collections: { all: [note] } }));

  assert.equal(output.length, 1);
  assert.equal(output[0].start, "2026-01-03T10:00:00.000Z");
  assert.equal(output[0].topic, "research");
});

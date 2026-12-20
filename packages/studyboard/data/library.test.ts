import { validateLibraryUrl } from "./library";

describe("validateLibraryUrl", () => {
  it("should validate hostname & pathname", () => {
    // valid hostnames
    // -------------------------------------------------------------------------
    expect(
      validateLibraryUrl("https://www.studyboard.com", ["studyboard.com"]),
    ).toBe(true);
    expect(
      validateLibraryUrl("https://studyboard.com", ["studyboard.com"]),
    ).toBe(true);
    expect(
      validateLibraryUrl("https://library.studyboard.com", ["studyboard.com"]),
    ).toBe(true);
    expect(
      validateLibraryUrl("https://library.studyboard.com", [
        "library.studyboard.com",
      ]),
    ).toBe(true);
    expect(
      validateLibraryUrl("https://studyboard.com/", ["studyboard.com/"]),
    ).toBe(true);
    expect(
      validateLibraryUrl("https://studyboard.com", ["studyboard.com/"]),
    ).toBe(true);
    expect(
      validateLibraryUrl("https://studyboard.com/", ["studyboard.com"]),
    ).toBe(true);

    // valid pathnames
    // -------------------------------------------------------------------------
    expect(
      validateLibraryUrl("https://studyboard.com/path", ["studyboard.com"]),
    ).toBe(true);
    expect(
      validateLibraryUrl("https://studyboard.com/path/", ["studyboard.com"]),
    ).toBe(true);
    expect(
      validateLibraryUrl("https://studyboard.com/specific/path", [
        "studyboard.com/specific/path",
      ]),
    ).toBe(true);
    expect(
      validateLibraryUrl("https://studyboard.com/specific/path/", [
        "studyboard.com/specific/path",
      ]),
    ).toBe(true);
    expect(
      validateLibraryUrl("https://studyboard.com/specific/path", [
        "studyboard.com/specific/path/",
      ]),
    ).toBe(true);
    expect(
      validateLibraryUrl("https://studyboard.com/specific/path/other", [
        "studyboard.com/specific/path",
      ]),
    ).toBe(true);

    // invalid hostnames
    // -------------------------------------------------------------------------
    expect(() =>
      validateLibraryUrl("https://xstudyboard.com", ["studyboard.com"]),
    ).toThrow();
    expect(() =>
      validateLibraryUrl("https://x-studyboard.com", ["studyboard.com"]),
    ).toThrow();
    expect(() =>
      validateLibraryUrl("https://studyboard.comx", ["studyboard.com"]),
    ).toThrow();
    expect(() =>
      validateLibraryUrl("https://studyboard.comx", ["studyboard.com"]),
    ).toThrow();
    expect(() =>
      validateLibraryUrl("https://studyboard.com.mx", ["studyboard.com"]),
    ).toThrow();
    // protocol must be https
    expect(() =>
      validateLibraryUrl("http://studyboard.com.mx", ["studyboard.com"]),
    ).toThrow();

    // invalid pathnames
    // -------------------------------------------------------------------------
    expect(() =>
      validateLibraryUrl("https://studyboard.com/specific/other/path", [
        "studyboard.com/specific/path",
      ]),
    ).toThrow();
    expect(() =>
      validateLibraryUrl("https://studyboard.com/specific/paths", [
        "studyboard.com/specific/path",
      ]),
    ).toThrow();
    expect(() =>
      validateLibraryUrl("https://studyboard.com/specific/path-s", [
        "studyboard.com/specific/path",
      ]),
    ).toThrow();
    expect(() =>
      validateLibraryUrl("https://studyboard.com/some/specific/path", [
        "studyboard.com/specific/path",
      ]),
    ).toThrow();
  });
});

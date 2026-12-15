import { createRequire } from "node:module";
import path from "node:path";
import { describe, expect, it } from "vitest";
const require = createRequire(import.meta.url);
const { resolveAsset, isAppURL } = require("../desktop/assets.cjs") as {
  resolveAsset: (url: string, root: string) => string | null;
  isAppURL: (url: string) => boolean;
};
const root = path.resolve("/tmp/christmas-bundle");
describe("desktop bundled routing", () => {
  it.each(["/", "/presentation", "/presentation/", "/index.html"])(
    "serves the app shell at %s",
    (route) =>
      expect(resolveAsset(`app://noel${route}`, root)).toBe(
        path.join(root, "index.html"),
      ),
  );
  it("serves local scripts and fonts", () =>
    expect(resolveAsset("app://noel/assets/font.woff2", root)).toBe(
      path.join(root, "assets/font.woff2"),
    ));
  it.each([
    "https://noel/",
    "app://other/",
    "file:///etc/passwd",
    "app://noel/%2f..%2fsecret",
    "app://noel/%5c..%5csecret",
    "app://noel/%00secret",
    "invalid",
  ])("blocks unsafe file requests %s", (url) =>
    expect(resolveAsset(url, root)).toBeNull(),
  );
  it.each(["app://noel/", "app://noel/#history", "app://noel/presentation"])(
    "allows an app window for %s",
    (url) => expect(isAppURL(url)).toBe(true),
  );
  it.each([
    "https://example.com/",
    "file:///etc/passwd",
    "app://evil/",
    "app://noel/secret",
  ])("blocks untrusted windows %s", (url) => expect(isAppURL(url)).toBe(false));
});

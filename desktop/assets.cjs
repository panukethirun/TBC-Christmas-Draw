const path = require("node:path");

/** Resolve only bundled files; never allow a custom-protocol request outside the app. */
function resolveAsset(requestURL, bundleRoot) {
  try {
    const url = new URL(requestURL);
    if (
      url.protocol !== "app:" ||
      url.hostname !== "noel" ||
      url.port ||
      url.username ||
      url.password
    )
      return null;
    const pathname = decodeURIComponent(url.pathname);
    if (pathname.includes("\\") || pathname.includes("\0")) return null;
    const route = [
      "/",
      "/index.html",
      "/presentation",
      "/presentation/",
    ].includes(pathname)
      ? "index.html"
      : pathname.replace(/^\/+/, "");
    const resolved = path.resolve(bundleRoot, route);
    const relative = path.relative(bundleRoot, resolved);
    if (
      !relative ||
      relative === ".." ||
      relative.startsWith(`..${path.sep}`) ||
      path.isAbsolute(relative)
    )
      return null;
    return resolved;
  } catch {
    return null;
  }
}

function isAppURL(value) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "app:" &&
      url.hostname === "noel" &&
      !url.username &&
      !url.password &&
      !url.port &&
      ["/", "/presentation", "/presentation/"].includes(url.pathname)
    );
  } catch {
    return false;
  }
}

module.exports = { resolveAsset, isAppURL };

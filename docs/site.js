(() => {
  "use strict";

  // ── Latest release: version badge + download fallback ─────────────────
  // Primary download is the installer hosted on this site
  // (downloads/DraftFlowCAD-x64-setup.exe). If GitHub reports a newer
  // release than the bundled one, point downloads at the release asset.
  const RELEASES_API = "https://api.github.com/repos/DF172/DFlow/releases/latest";

  const setRelease = (release) => {
    const version = String(release.tag_name || "").replace(/^v/i, "");
    if (version) {
      document.querySelectorAll("[data-version]").forEach((el) => {
        el.textContent = version;
      });
    }
    const assets = Array.isArray(release.assets) ? release.assets : [];
    const setup =
      assets.find((a) => /setup\.exe$/i.test(a.name)) ||
      assets.find((a) => /\.exe$/i.test(a.name));
    const local = document.querySelector("[data-download][data-local-version]");
    const localVersion = local ? local.getAttribute("data-local-version") : "";
    if (setup && setup.browser_download_url && version && version !== localVersion) {
      document.querySelectorAll("[data-download]").forEach((a) => {
        a.href = setup.browser_download_url;
        a.removeAttribute("download");
        a.removeAttribute("data-local-version");
      });
    }
  };

  fetch(RELEASES_API, { headers: { Accept: "application/vnd.github+json" } })
    .then((response) => (response.ok ? response.json() : null))
    .then((release) => {
      if (release && !release.draft && !release.prerelease) setRelease(release);
    })
    .catch(() => {
      // Keep the site-hosted installer as-is.
    });

  // ── Sticky navigation ─────────────────────────────────────────────────
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // ── Mobile menu ───────────────────────────────────────────────────────
  const burger = document.getElementById("nav-burger");
  const links = document.getElementById("nav-links");
  if (burger && links) {
    const close = () => {
      links.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    };
    burger.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
    });
    links.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
  }

  // ── Reveal on scroll ──────────────────────────────────────────────────
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("in"));
  }

  // ── Footer year ───────────────────────────────────────────────────────
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();

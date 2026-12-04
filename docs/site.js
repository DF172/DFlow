(() => {
  "use strict";

  // ── Latest release: version badge + direct installer link ──────────────
  const RELEASES_API = "https://api.github.com/repos/DF172/DFlow/releases/latest";
  const FALLBACK = "https://github.com/DF172/DFlow/releases/latest";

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
    if (setup && setup.browser_download_url) {
      document.querySelectorAll("[data-download]").forEach((a) => {
        a.href = setup.browser_download_url;
      });
    }
  };

  fetch(RELEASES_API, { headers: { Accept: "application/vnd.github+json" } })
    .then((response) => (response.ok ? response.json() : null))
    .then((release) => {
      if (release && !release.draft && !release.prerelease) setRelease(release);
    })
    .catch(() => {
      document.querySelectorAll("[data-download]").forEach((a) => {
        if (!a.href || a.href.endsWith("#download")) a.href = FALLBACK;
      });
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

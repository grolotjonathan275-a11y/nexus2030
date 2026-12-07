(function () {
  const SUPA_URL = "https://fnuplvbiwfvauwkpxsoc.supabase.co";
  const SUPA_KEY = "sb_publishable_QBqdKkpcjDS3_psUdmc4uA_sMCzLqLo";
  const CHECK_INTERVAL = 30000;
  const REAPPEAR_EVERY = 2 * 60000;
  const LOCKDOWN_AFTER = 15 * 60000;

  let lastShown = 0;
  let overlayEl = null;

  async function fetchState() {
    const res = await fetch(SUPA_URL + "/rest/v1/system_notifications?id=eq.1&select=active,message,activated_at", {
      headers: { apikey: SUPA_KEY, Authorization: "Bearer " + SUPA_KEY }
    });
    const data = await res.json();
    return data[0];
  }

  function buildBanner(message, dismissible) {
    removeBanner();
    overlayEl = document.createElement("div");
    overlayEl.id = "dns-alert-overlay";

    if (dismissible) {
      overlayEl.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:99999;background:#f59e0b;color:#000;padding:14px 18px;font-weight:600;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,.2);";
      overlayEl.innerHTML =
        '<span style="white-space:pre-line">' + message + '</span>' +
        '<button id="dns-alert-close" style="margin-left:14px;background:#000;color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;">✕</button>';
      document.body.appendChild(overlayEl);
      document.getElementById("dns-alert-close").onclick = removeBanner;
    } else {
      overlayEl.style.cssText = "position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,.85);color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;padding:40px;font-size:1.1rem;white-space:pre-line;";
      overlayEl.innerHTML = '<div style="max-width:600px">' + message + '</div>';
      document.body.appendChild(overlayEl);
      document.body.style.overflow = "hidden";
      document.body.style.pointerEvents = "none";
      overlayEl.style.pointerEvents = "auto";
    }
  }

  function removeBanner() {
    if (overlayEl) overlayEl.remove();
    overlayEl = null;
  }

  function unlockPage() {
    removeBanner();
    document.body.style.overflow = "";
    document.body.style.pointerEvents = "";
  }

  async function tick() {
    const state = await fetchState();
    if (!state || !state.active) {
      unlockPage();
      return;
    }

    const elapsed = Date.now() - new Date(state.activated_at).getTime();

    if (elapsed >= LOCKDOWN_AFTER) {
      buildBanner(state.message, false);
      return;
    }

    if (!overlayEl || Date.now() - lastShown >= REAPPEAR_EVERY) {
      buildBanner(state.message, true);
      lastShown = Date.now();
    }
  }

  tick();
  setInterval(tick, CHECK_INTERVAL);
})();
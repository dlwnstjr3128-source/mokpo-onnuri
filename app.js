// 화면 그리기 — 이 파일은 고치지 않으셔도 됩니다. (내용은 content.js)
(function () {
  const C = CHURCH;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");

  // ── 단순 글자 채우기 ──
  document.querySelectorAll("[data-k]").forEach((el) => {
    const v = C[el.dataset.k];
    if (v) el.textContent = v; else el.style.display = "none";
  });
  document.querySelector(".welcome").textContent = C.name + "에 오신 것을 환영합니다";
  document.title = C.name + " · " + C.tagline;
  $("year").textContent = new Date().getFullYear();

  // ── 올해의 표어 ──
  const T = C.yearTheme || {};
  // 휴대폰에서 줄이 바뀔 때 가운데쯤에서 고르게 나뉘도록 두 덩어리로 묶기
  const half = (t) => {
    const sp = [...t.matchAll(/ /g)].map((m) => m.index);
    if (!sp.length) return esc(t);
    const cut = sp.reduce((a, b) => (Math.abs(b - t.length / 2) < Math.abs(a - t.length / 2) ? b : a));
    return `<span>${esc(t.slice(0, cut))}</span> <span>${esc(t.slice(cut + 1))}</span>`;
  };
  if (T.text) $("theme").innerHTML = `<p class="ty"><b>${esc(T.year || "")}</b> 교회 표어</p>
    <p class="tt">${half(T.text)}</p>${T.ref ? `<p class="tr">${esc(T.ref)}</p>` : ""}`;
  else $("theme").style.display = "none";

  // ── 첫 화면: 사진 + 큰 글자 한 자씩 ──
  if (C.heroPhoto) $("heroImg").innerHTML = `<img src="${esc(C.heroPhoto)}" alt="" fetchpriority="high">`;
  else { $("heroImg").style.display = "none"; $("home").classList.add("noimg"); }
  const big = document.querySelector(".s1 .tx02");
  if (C.bigWord) big.innerHTML = [...C.bigWord].map((ch, i) =>
    `<span class="ch" style="transition-delay:${0.15 + i * 0.06}s">${ch === " " ? "&nbsp;" : esc(ch)}</span>`).join("");
  // 큰 글자를 화면 폭에 꼭 맞추기
  const fitBig = () => {
    if (!C.bigWord) return;
    big.style.fontSize = "100px";
    const cs = getComputedStyle(big.parentElement);
    const avail = big.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const w = big.getBoundingClientRect().width;
    big.style.fontSize = Math.min(420, Math.floor(100 * avail / w * 0.98)) + "px";
  };
  fitBig();
  if (document.fonts) document.fonts.load('900 100px Archivo').then(fitBig, () => {});
  addEventListener("load", fitBig);
  addEventListener("resize", fitBig);
  requestAnimationFrame(() => setTimeout(() => $("home").classList.add("ready"), 60));

  // ── 사역: 어두운 큰 화면 ──
  $("ministryList").innerHTML = (C.ministries || []).map((m, i, all) => `
    <div class="blk">
      <div class="vbox">${m.photo ? `<img src="${esc(m.photo)}" alt="" loading="lazy">` : ""}</div>
      <p class="label">${pad(i + 1)} / ${pad(all.length)}<b>${esc(m.title)}</b></p>
      <div class="copy">
        <p class="tx01">${esc(m.title)}${(m.keys || []).map((k) => `<span class="key">${esc(k)}</span>`).join("")}</p>
        <p class="desc">${esc(m.text)}</p>
        ${m.verse ? `<p class="mverse">“${esc(m.verse)}”${m.ref ? `<cite>${esc(m.ref)}</cite>` : ""}</p>` : ""}
        <div class="tx02"><span class="ol">${esc(m.en || m.title)}</span><span class="fl" aria-hidden="true">${esc(m.en || m.title)}</span>
          <span class="num">${pad(i + 1)}</span></div>
      </div>
    </div>`).join("");

  // ── 담임목사 ──
  $("greeting").innerHTML = (C.pastor.greeting || []).map((p) => `<p>${esc(p)}</p>`).join("");
  $("pastorName2").textContent = C.pastor.name;
  $("pastorName1").textContent = C.pastor.name;
  $("pastorPhoto").innerHTML = C.pastor.photo
    ? `<img src="${esc(C.pastor.photo)}" alt="${esc(C.pastor.name)}">` : "";
  if (!C.pastor.photo) $("pastorSide").style.display = "none";

  // ── 예배 ──
  const splitTime = (t) => {
    const m = String(t || "").match(/^(오전|오후)\s*(.+)$/);
    return m ? `<small>${m[1]}</small>${esc(m[2])}` : esc(t || "준비 중");
  };
  $("worshipList").innerHTML = C.worship.map((w, i) => `
    <li class="rv"><span class="no">${pad(i + 1)}</span><span class="nm">${esc(w.name)}</span>
      <span class="tm">${splitTime(w.time)}</span>${w.place ? `<span class="pl">${esc(w.place)}</span>` : ""}</li>`).join("");

  // ── 유튜브 영상 목록 (채널에서 자동으로, 안 되면 videos.json) ──
  const ytId = (u) => (String(u).match(/(?:v=|youtu\.be\/|embed\/|video:)([\w-]{11})/) || [])[1];
  const isWorship = (t) => /예배|설교|말씀/.test(t);
  const groupOf = (t) => /선교|봉사|섬김|구제/.test(t) ? "선교·봉사"
    : /유치|초등|중고|청년|캠프|성경학교|수련회|다음세대|주일학교/.test(t) ? "다음세대"
    : /새가족|환영/.test(t) ? "새가족" : "예배·행사";
  const loadVideos = async () => {
    if (!C.youtubeChannelId) return [];
    try {
      const feed = encodeURIComponent("https://www.youtube.com/feeds/videos.xml?channel_id=" + C.youtubeChannelId);
      const ctl = new AbortController(); setTimeout(() => ctl.abort(), 6000);
      const r = await fetch("https://api.rss2json.com/v1/api.json?rss_url=" + feed, { signal: ctl.signal });
      const j = await r.json();
      if (j.status !== "ok" || !j.items || !j.items.length) throw 0;
      return j.items.map((it) => ({ id: ytId(it.link || it.guid), title: it.title, date: String(it.pubDate || "").slice(0, 10) }))
        .filter((v) => v.id);
    } catch {
      try { return (await (await fetch("videos.json", { cache: "no-cache" })).json()).videos || []; }
      catch { return []; }
    }
  };
  const thumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  // 유튜브에 "어느 홈페이지에서 여는지"를 꼭 알려 줘야 오류(153)가 나지 않습니다.
  const here = /^https?:/.test(location.protocol) ? location.origin : "";
  const embed = (id, auto) => `https://www.youtube.com/embed/${id}?rel=0&playsinline=1${auto ? "&autoplay=1" : ""}` +
    (here ? `&origin=${encodeURIComponent(here)}&widget_referrer=${encodeURIComponent(location.href.split("#")[0])}` : "");
  const watch = (id) => `https://www.youtube.com/watch?v=${id}`;
  const ifr = (id, title) => `<iframe referrerpolicy="strict-origin-when-cross-origin" src="${embed(id, true)}" title="${esc(title || "")}"
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;

  // ── 교제 · 교회 이야기 ──
  const F = C.fellowship || {};
  $("famTitle").textContent = F.title || "";
  $("famText").textContent = F.text || "";
  const N = F.newcomer;
  if (N && N.title) $("newcomer").innerHTML = `
    <div class="nc-t"><span class="nc-k">NEW FAMILY</span><h3>${esc(N.title)}</h3><p>${esc(N.text || "")}</p></div>
    <div class="nc-b">${C.phone ? `<a class="btn" href="tel:${esc(C.phone)}">☎ ${esc(C.phone)}</a>` : ""}
      <a class="btn line" href="#worship">예배 시간 보기</a></div>`;
  else $("newcomer").style.display = "none";

  const groups = F.groups || [];
  let items = (F.photos || []).filter((p) => p && p.photo).map((p) => ({ ...p, kind: "photo" }));
  let curGroup = "전체";
  const renderTabs = () => {
    $("famTabs").innerHTML = ["전체", ...groups].map((g) =>
      `<button role="tab" class="${g === curGroup ? "on" : ""}" data-g="${esc(g)}">${esc(g)}</button>`).join("");
    $("famTabs").querySelectorAll("button").forEach((b) => (b.onclick = () => { curGroup = b.dataset.g; renderTabs(); renderGallery(); }));
  };
  const renderGallery = () => {
    const shown = items.filter((p) => curGroup === "전체" || p.group === curGroup);
    const empties = Math.max(0, 3 - shown.length);
    $("gallery").innerHTML = shown.map((p, i) => `
      <button class="gitem fade" data-i="${items.indexOf(p)}">
        <span class="gimg${p.kind === "video" ? " vid" : ""}"><img src="${esc(p.photo)}" alt="${esc(p.caption || "교회 사진")}" loading="lazy">
          ${p.group ? `<em class="gtag">${esc(p.group)}</em>` : ""}</span>
        <span class="gcap"><b>${esc(p.caption || "")}</b><small>${esc(p.date || "")}</small></span>
      </button>`).join("") +
      Array.from({ length: empties }, () => `<div class="gitem empty fade"><span class="gimg"><span>${esc(curGroup === "전체" ? "" : curGroup + " ")}사진 준비 중</span></span></div>`).join("");
    $("gallery").querySelectorAll("button.gitem").forEach((b) => (b.onclick = () => openLb(items[b.dataset.i])));
  };
  renderTabs(); renderGallery();

  const lb = $("lb"), lbImg = lb.querySelector("img"), lbV = lb.querySelector(".lbv");
  const openLb = (p) => {
    if (p.kind === "video") { lbImg.style.display = "none"; lbV.innerHTML = here ? `<div class="frame">${ifr(p.vid, p.caption)}</div><a class="ytgo" href="${watch(p.vid)}" target="_blank" rel="noopener">화면이 안 나오면 ▶ 유튜브에서 보기</a>` : ""; if (!here) { open(watch(p.vid), "_blank"); return; } }
    else { lbV.innerHTML = ""; lbImg.style.display = ""; lbImg.src = p.photo; }
    lb.querySelector("figcaption").textContent = [p.caption, p.date].filter(Boolean).join(" · ");
    lb.classList.add("on"); document.body.style.overflow = "hidden";
  };
  const closeLb = () => { lb.classList.remove("on"); lbV.innerHTML = ""; document.body.style.overflow = ""; };
  lb.onclick = (e) => { if (e.target.tagName !== "IMG" && e.target.tagName !== "IFRAME") closeLb(); };
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeLb(); });

  // ── 설교 ──
  // 큰 화면: 처음에는 사진(썸네일)만 보여 주고, 누르면 그 자리에서 재생합니다.
  const playMain = (v, auto) => {
    $("latest").innerHTML = `<p class="lt">${esc(v.title)} <small>${esc(v.date || "")}</small></p>
      <div class="frame">${auto && here ? ifr(v.id, v.title)
        : `<button class="poster" aria-label="영상 재생"><img src="${thumb(v.id)}" alt=""><span class="playbtn"></span></button>`}</div>
      <a class="ytgo" href="${watch(v.id)}" target="_blank" rel="noopener">화면이 안 나오면 ▶ 유튜브에서 보기</a>`;
    const pb = $("latest").querySelector(".poster");
    if (pb) pb.onclick = () => { if (here) playMain(v, true); else open(watch(v.id), "_blank"); };
  };
  $("latest").innerHTML = `<p class="lt">최근 예배 영상을 불러오는 중…</p><div class="frame"></div>`;
  loadVideos().then((all) => {
    const vids = all.map((v) => ({ ...v, title: String(v.title || "").normalize("NFC") }));
    const worship = vids.filter((v) => isWorship(v.title));
    const events = vids.filter((v) => !isWorship(v.title));
    // 설교: 가장 최근 예배 영상 + 지난 예배
    if (worship.length) {
      playMain(worship[0], false);
      const rest = worship.slice(0, 7);
      $("past").innerHTML = `<p class="lt">지난 예배 <small>누르면 위 화면에서 재생됩니다</small></p><div class="plist">` +
        rest.map((v, i) => `<button class="pv${i === 0 ? " on" : ""}" data-i="${i}"><span class="pimg"><img src="${thumb(v.id)}" alt="" loading="lazy"></span>
          <b>${esc(v.title)}</b><small>${esc(v.date)}</small></button>`).join("") + `</div>`;
      $("past").querySelectorAll(".pv").forEach((b) => (b.onclick = () => {
        $("past").querySelectorAll(".pv").forEach((x) => x.classList.toggle("on", x === b));
        playMain(rest[b.dataset.i], true);
        $("latest").scrollIntoView({ behavior: "smooth", block: "center" });
      }));
    } else $("latest").innerHTML = `<p class="lt">아래 단추를 눌러 유튜브 채널에서 영상을 보실 수 있습니다.</p>`;
    // 교제: 행사 영상도 함께
    items = items.concat(events.map((v) => ({ kind: "video", vid: v.id, photo: `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`, caption: v.title, date: v.date, group: groupOf(v.title) })));
    renderGallery();
  });
  if (C.sermons.length) {
    $("sermonList").innerHTML = C.sermons.map((s) => `
      <div class="video rv">
        <div class="frame"><iframe referrerpolicy="strict-origin-when-cross-origin" src="${embed(esc(s.youtube), false)}"
          title="${esc(s.title)}" loading="lazy" allowfullscreen></iframe></div>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.date)} · ${esc(s.text)}</p>
      </div>`).join("");
  } else $("sermonList").style.display = "none";
  $("channel").innerHTML = C.youtubeChannel
    ? `<a class="btn yt" href="${esc(C.youtubeChannel)}" target="_blank" rel="noopener">▶ 유튜브 채널에서 더 보기</a>` : "";

  // ── 소식 ──
  if (C.news.length) {
    $("newsList").innerHTML = C.news.map((n, i) => `
      <li class="rv"><span class="no">${pad(i + 1)}</span>
        <span class="nm">${esc(n.title)}${n.text ? `<small>${esc(n.text)}</small>` : ""}</span>
        <span class="dt">${esc(n.date)}</span></li>`).join("");
  } else $("news").style.display = "none";

  // ── 오시는 길 ──
  if (C.visitPhoto) $("visitBg").style.backgroundImage = `url("${C.visitPhoto.replace(/"/g, "")}")`;
  if (C.phone) {
    $("phoneLink").textContent = C.phone; $("phoneLink").href = "tel:" + C.phone;
    $("fab").href = "tel:" + C.phone;
  } else { $("phoneRow").style.display = "none"; $("fab").remove(); }
  if (C.email) { $("emailLink").textContent = C.email; $("emailLink").href = "mailto:" + C.email; }
  else $("emailRow").style.display = "none";
  if (!C.parking) $("parkRow").style.display = "none";
  // 보이는 줄만 01, 02… 다시 번호 매기기
  [...document.querySelectorAll(".vrow")].filter((r) => r.style.display !== "none")
    .forEach((r, i) => (r.querySelector(".no").textContent = pad(i + 1)));

  const q = encodeURIComponent(C.address);
  $("maps").innerHTML = `
    <a class="btn naver" href="https://map.naver.com/p/search/${q}" target="_blank" rel="noopener">네이버 지도 길찾기</a>
    <a class="btn kakao" href="https://map.kakao.com/?q=${q}" target="_blank" rel="noopener">카카오맵 길찾기</a>
    ${C.kakao ? `<a class="btn white" href="${esc(C.kakao)}" target="_blank" rel="noopener">카카오톡 채널</a>` : ""}`;

  // ── 복사 단추 ──
  const toast = (msg) => {
    const t = $("toast"); t.textContent = msg; t.classList.add("on");
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 1800);
  };
  document.querySelectorAll("[data-copy-k]").forEach((b) => {
    b.onclick = async () => {
      const v = C[b.dataset.copyK] || "";
      try { await navigator.clipboard.writeText(v); }
      catch { const ta = document.createElement("textarea"); ta.value = v; document.body.appendChild(ta);
        ta.select(); document.execCommand("copy"); ta.remove(); }
      toast("복사했습니다: " + v);
    };
  });

  // ── 휴대폰 메뉴 ──
  const burger = $("burger"), mnav = $("mnav");
  const setMenu = (on) => { burger.classList.toggle("on", on); mnav.classList.toggle("on", on);
    document.body.style.overflow = on ? "hidden" : ""; onScroll(); };
  burger.onclick = () => setMenu(!mnav.classList.contains("on"));
  mnav.querySelectorAll("a").forEach((a) => (a.onclick = () => setMenu(false)));

  // ── 스크롤하면 떠오르기 ──
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".rv").forEach((el) => io.observe(el));

  // ── 스크롤 효과: 머리줄 색 · 사진 움직임 · 큰 글자 채우기 ──
  const hd = $("hd");
  const darks = [...document.querySelectorAll(".dark")];
  const blks = [...document.querySelectorAll(".blk")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = window.scrollY, vh = window.innerHeight, h = hd.offsetHeight;
    hd.classList.toggle("solid", y > 20);
    const fab = $("fab"); if (fab) fab.classList.toggle("on", y > vh * 0.8);
    const overDark = darks.some((d) => { const r = d.getBoundingClientRect(); return r.top <= h / 2 && r.bottom >= h / 2; });
    hd.classList.toggle("inv", overDark && !mnav.classList.contains("on"));
    if (reduce) return;
    blks.forEach((b) => {
      const r = b.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));   // 0 → 1
      const img = b.querySelector(".vbox img");
      if (img) img.style.transform = `translateY(${(p - 0.5) * 18}%)`;
      const f = Math.min(1, Math.max(0, (vh - r.top) / vh * 1.25 - 0.35));   // 화면에 들어오며 채워짐
      b.querySelector(".fl").style.clipPath = `inset(0 ${100 - f * 100}% 0 0)`;
    });
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();
})();

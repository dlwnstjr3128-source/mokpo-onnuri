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
        <p class="tx01">${esc(m.title)}</p>
        <p class="desc">${esc(m.text)}</p>
        <div class="tx02"><span class="ol">${esc(m.en || m.title)}</span><span class="fl" aria-hidden="true">${esc(m.en || m.title)}</span>
          <span class="num">${pad(i + 1)}</span></div>
      </div>
    </div>`).join("");

  // ── 담임목사 ──
  $("greeting").innerHTML = (C.pastor.greeting || []).map((p) => `<p>${esc(p)}</p>`).join("");
  $("pastorName").textContent = C.pastor.name;
  $("pastorName2").textContent = C.pastor.name;
  $("pastorEn").textContent = C.pastor.nameEn || "";
  $("pastorPhoto").innerHTML = C.pastor.photo
    ? `<img src="${esc(C.pastor.photo)}" alt="${esc(C.pastor.name)}">` : "";
  if (!C.pastor.photo) $("pastorPhoto").style.display = "none";

  // ── 예배 ──
  const splitTime = (t) => {
    const m = String(t || "").match(/^(오전|오후)\s*(.+)$/);
    return m ? `<small>${m[1]}</small>${esc(m[2])}` : esc(t || "준비 중");
  };
  $("worshipList").innerHTML = C.worship.map((w, i) => `
    <li class="rv"><span class="no">${pad(i + 1)}</span><span class="nm">${esc(w.name)}</span>
      <span class="tm">${splitTime(w.time)}</span>${w.place ? `<span class="pl">${esc(w.place)}</span>` : ""}</li>`).join("");

  // ── 새가족 · 교제 사진 ──
  const F = C.fellowship || {};
  $("famTitle").textContent = F.title || "";
  $("famText").textContent = F.text || "";
  const photos = (F.photos || []).filter((p) => p && p.photo);
  $("gallery").innerHTML = photos.length
    ? photos.map((p, i) => `
      <button class="gitem rv" data-i="${i}">
        <span class="gimg"><img src="${esc(p.photo)}" alt="${esc(p.caption || "교제 사진")}" loading="lazy"></span>
        ${p.caption || p.date ? `<span class="gcap"><b>${esc(p.caption || "")}</b><small>${esc(p.date || "")}</small></span>` : ""}
      </button>`).join("")
    : [1, 2, 3].map(() => `<div class="gitem empty rv"><span class="gimg"><span>사진 준비 중</span></span></div>`).join("");
  const lb = $("lb");
  const closeLb = () => { lb.classList.remove("on"); document.body.style.overflow = ""; };
  $("gallery").querySelectorAll("button.gitem").forEach((b) => (b.onclick = () => {
    const p = photos[b.dataset.i];
    lb.querySelector("img").src = p.photo;
    lb.querySelector("figcaption").textContent = [p.caption, p.date].filter(Boolean).join(" · ");
    lb.classList.add("on"); document.body.style.overflow = "hidden";
  }));
  lb.onclick = (e) => { if (e.target.tagName !== "IMG") closeLb(); };
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeLb(); });

  // ── 설교 ──
  if (C.youtubeChannelId) {
    const list = "UU" + C.youtubeChannelId.replace(/^UC/, "");
    $("latest").innerHTML = `<p class="lt">최근 영상 <small>채널에 새 영상이 올라오면 저절로 바뀝니다</small></p>
      <div class="frame"><iframe src="https://www.youtube-nocookie.com/embed/videoseries?list=${esc(list)}"
        title="${esc(C.name)} 최근 설교 영상" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
  } else $("latest").style.display = "none";
  if (C.sermons.length) {
    $("sermonList").innerHTML = C.sermons.map((s) => `
      <div class="video rv">
        <div class="frame"><iframe src="https://www.youtube-nocookie.com/embed/${esc(s.youtube)}"
          title="${esc(s.title)}" loading="lazy" allowfullscreen></iframe></div>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.date)} · ${esc(s.text)}</p>
      </div>`).join("");
  } else $("sermonList").style.display = "none";
  $("channel").innerHTML = C.youtubeChannel
    ? `<a class="btn yt" href="${esc(C.youtubeChannel)}" target="_blank" rel="noopener">▶ 유튜브 채널에서 설교 보기</a>` : "";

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

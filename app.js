// 화면 그리기 — 이 파일은 고치지 않으셔도 됩니다. (내용은 content.js)
(function () {
  const C = CHURCH;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const hide = (id) => { const el = $(id); if (el) el.closest("section").style.display = "none"; };

  // 단순 글자 채우기
  document.querySelectorAll("[data-k]").forEach((el) => {
    const v = C[el.dataset.k];
    if (v) el.textContent = v; else el.style.display = "none";
  });
  document.title = C.name + " · " + C.tagline;
  $("year").textContent = new Date().getFullYear();

  // 담임목사 인사
  $("greeting").innerHTML = (C.pastor.greeting || []).map((p) => `<p>${esc(p)}</p>`).join("");
  $("pastorName").textContent = C.pastor.name;
  if (C.pastor.photo) $("pastorPhoto").innerHTML = `<img src="${esc(C.pastor.photo)}" alt="${esc(C.pastor.name)}">`;

  // 예배
  $("worshipList").innerHTML = C.worship.map((w) => `
    <div class="card">
      <h3>${esc(w.name)}</h3>
      <p class="time">${w.time ? esc(w.time) : '<span class="soon">시간 안내 준비 중</span>'}</p>
      ${w.place ? `<p class="muted">${esc(w.place)}</p>` : ""}
    </div>`).join("");

  // 사역
  $("ministryList").innerHTML = C.ministries.map((m) => `
    <div class="card">
      <div class="icon">${esc(m.icon)}</div>
      <h3>${esc(m.title)}</h3>
      <p class="muted">${esc(m.text)}</p>
    </div>`).join("");

  // 설교
  if (C.sermons.length) {
    $("sermonList").innerHTML = C.sermons.map((s) => `
      <div class="video">
        <div class="frame"><iframe src="https://www.youtube-nocookie.com/embed/${esc(s.youtube)}"
          title="${esc(s.title)}" loading="lazy" allowfullscreen></iframe></div>
        <h3>${esc(s.title)}</h3>
        <p class="muted">${esc(s.date)} · ${esc(s.text)}</p>
      </div>`).join("");
  } else {
    $("sermonList").innerHTML = `<p class="center muted">설교 영상이 곧 올라옵니다.</p>`;
  }
  if (C.youtubeChannel) $("channel").innerHTML =
    `<a class="btn gold" href="${esc(C.youtubeChannel)}" target="_blank" rel="noopener">▶ 유튜브 채널 가기</a>`;

  // 소식
  if (C.news.length) {
    $("newsList").innerHTML = C.news.map((n) => `
      <li><span class="date">${esc(n.date)}</span><div><b>${esc(n.title)}</b>
      ${n.text ? `<p class="muted">${esc(n.text)}</p>` : ""}</div></li>`).join("");
  } else hide("newsList");

  // 오시는 길
  const q = encodeURIComponent(C.address);
  $("maps").innerHTML = `
    <a class="btn gold" href="https://map.kakao.com/?q=${q}" target="_blank" rel="noopener">카카오맵으로 보기</a>
    <a class="btn line dark" href="https://map.naver.com/p/search/${q}" target="_blank" rel="noopener">네이버지도로 보기</a>`;
  const rows = [];
  if (C.phone) rows.push(`☎ <a href="tel:${esc(C.phone)}">${esc(C.phone)}</a>`);
  if (C.email) rows.push(`✉ <a href="mailto:${esc(C.email)}">${esc(C.email)}</a>`);
  if (C.kakao) rows.push(`💬 <a href="${esc(C.kakao)}" target="_blank" rel="noopener">카카오톡 채널</a>`);
  if (C.parking) rows.push(`🅿 ${esc(C.parking)}`);
  $("contact").innerHTML = rows.map((r) => `<li>${r}</li>`).join("");

  // 휴대폰 메뉴
  const nav = document.querySelector("nav");
  document.querySelector(".menu-btn").onclick = () => nav.classList.toggle("open");
  nav.querySelectorAll("a").forEach((a) => (a.onclick = () => nav.classList.remove("open")));
})();

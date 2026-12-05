/* 홈페이지를 그려 주는 파일입니다. 내용은 content.js 에서 바꾸세요. (이 파일은 고치지 않아도 됩니다) */

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const S = SITE;
const FULL = (S.subName || "") + S.name;   // 브라우저 탭·바닥글에 쓰는 전체 이름
const tel = (n) => String(n).replace(/[^0-9]/g, "");
const list = (a) => (Array.isArray(a) ? a : []);
const on = (k) => S[k] && S[k].show;

// 지도가 막히는 화면(예: 미리보기)에서는 지도 대신 안내 카드를 보여 줍니다
document.addEventListener("securitypolicyviolation", (e) => {
  if (/frame|child/.test(e.violatedDirective) && /google/.test(e.blockedURI)) showMapFallback();
});
function showMapFallback() {
  const f = document.getElementById("gmap");
  const fb = document.getElementById("mapFallback");
  if (f) f.remove();
  if (fb) fb.hidden = false;
}

function head(icon, title, text) {
  return `<div class="sec-head reveal"><div class="icon">${icon}</div><h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ""}</div>`;
}

const sections = [];

/* ---------- 맨 위 ---------- */
// slides 가 있으면 사진이 넘어가는 슬라이드, 없으면 캐릭터(나란히) 또는 사진 한 장
const slides = list(S.hero.slides).filter((x) => x && x.photo);
const heroMode = slides.length ? "slides" : S.hero.character ? "split" : "photo";
const sideSlides = heroMode === "slides" && S.hero.slideStyle !== "full";
const split = heroMode !== "photo";          // 머리 메뉴를 처음부터 흰 바탕으로
const slideStart = slides.length === 4 && S.hero.slidesBySeason ? [3, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3][new Date().getMonth()] : 0;
const slideBox = () => `
  ${slides.map((x, i) => `<div class="hs${i === slideStart ? " on" : ""}" role="img" aria-label="${esc(x.alt || "")}" style="background-image:url('${esc(x.photo)}')"></div>`).join("")}
  ${slides.length > 1 ? `
    <button type="button" class="hs-btn hs-prev" aria-label="이전 사진">‹</button>
    <button type="button" class="hs-btn hs-next" aria-label="다음 사진">›</button>
    <div class="hs-dots">${slides.map((x, i) => `<button type="button" class="${i === slideStart ? "on" : ""}" data-i="${i}" aria-label="${i + 1}번째 사진"></button>`).join("")}</div>` : ""}`;
const heroClass = heroMode === "split" ? " split" : heroMode === "slides" ? (sideSlides ? " split slides-side" : " slides") : "";
sections.push({
  id: "top", menu: "",
  html: `<section class="hero${heroClass}" id="top">
    ${heroMode === "photo" ? `<div class="hero-bg" style="background-image:url('${esc(S.hero.photo)}')"></div>` : ""}
    ${heroMode === "slides" && !sideSlides ? `<div class="hero-slides">${slideBox()}</div>` : ""}
    <div class="wrap">
      <div class="hero-text">
        <h1>${esc(S.hero.title)}</h1>
        <p>${esc(S.hero.text)}</p>
        ${list(S.hero.chips).length ? `<div class="chips">${S.hero.chips.map((c) => `<span>${esc(c)}</span>`).join("")}</div>` : ""}
        ${(on("enroll") && S.hero.button1) || S.hero.button2 ? `<div class="hero-btns">
          ${on("enroll") && S.hero.button1 ? `<a class="btn btn-main" href="#enroll">${esc(S.hero.button1)} 🌿</a>` : ""}
          ${S.hero.button2 ? `<a class="btn btn-ghost" href="${esc(S.hero.button2Link || "#story")}">${esc(S.hero.button2)}</a>` : ""}
        </div>` : ""}
      </div>
      ${heroMode === "split" ? `<div class="hero-char"><img src="${esc(S.hero.character)}" alt="${esc(FULL)} 캐릭터"></div>` : ""}
      ${sideSlides ? `<div class="hero-slider hero-slides">${slideBox()}</div>` : ""}
    </div>
    <a class="scroll-hint" href="#${on("day") ? "day" : "about"}" aria-label="아래로">⌄</a>
  </section>`,
});

/* ---------- 우리의 하루 ---------- */
if (on("day")) sections.push({
  id: "day", menu: S.day.title, top: true,
  html: `<section class="block" id="day"><div class="wrap">
    ${head("🌱", S.day.title, S.day.text)}
    ${list(S.day.cards).length
      ? `<div class="day-cards">${S.day.cards.map((c) => `<div class="d-card reveal${c.photo ? "" : " no-photo"}">
          ${c.photo ? `<img src="${esc(c.photo)}" alt="${esc(c.title)}">` : ""}
          <div>${!c.photo && c.icon ? `<span class="d-icon">${esc(c.icon)}</span>` : ""}<h4>${esc(c.title)}</h4><p>${esc(c.text)}</p></div>
        </div>`).join("")}</div>`
      : `<div class="day-photos reveal">${list(S.day.photos).map((p) => `<img src="${esc(p)}" alt="">`).join("")}</div>
         <div class="badges reveal">${list(S.day.badges).map((b) => `<span class="badge">${esc(b.icon)} ${esc(b.text)}</span>`).join("")}</div>`}
  </div></section>`,
});

/* ---------- 연령별 성장 ---------- */
if (on("growth")) sections.push({
  id: "growth", menu: S.growth.title,
  html: `<section class="block" id="growth"><div class="wrap">
    ${head("🌱", S.growth.title, S.growth.text)}
    ${S.growth.photo ? `<div class="growth-photo reveal zoomable" data-src="${esc(S.growth.photo)}" data-text="${esc(S.growth.title)}"><img src="${esc(S.growth.photo)}" alt="${esc(S.growth.title)}"></div>` : ""}
    <div class="growth-cards">${list(S.growth.classes).map((c, i) => `<div class="g-card g${i} reveal">
      ${list(c.kids).length ? `<div class="g-kids">${c.kids.map((k, j) => `<img src="${esc(k)}" alt="" style="animation-delay:${(i * 0.4 + j * 0.7).toFixed(1)}s">`).join("")}</div>` : ""}
      <div class="g-top"><span class="g-age">${esc(c.age)}</span><span class="g-rooms">${esc(c.rooms)}</span></div>
      <h4>${esc(c.name)}</h4><p class="g-motto">${esc(c.motto)}</p>
      <dl><dt>발달 특성</dt><dd>${esc(c.trait)}</dd><dt>아크베이의 지원</dt><dd>${esc(c.care)}</dd></dl>
    </div>`).join("")}</div>
  </div></section>`,
});

/* ---------- 반 소개 · 교직원 ---------- */
if (on("classes")) {
  const who = (names) => {
    const named = list(names).filter(Boolean);
    return named.length ? named.map((n) => `${esc(n)} 선생님`).join(", ") : `담임교사 ${list(names).length}명`;
  };
  sections.push({
    id: "classes", menu: "반 소개", top: true,
    html: `<section class="block" id="classes"><div class="wrap">
      ${head("🏫", S.classes.title, S.classes.text)}
      <div class="staff reveal">${list(S.classes.staff).map((p) => `<div class="st">
        <small>${esc(p.role)}</small><b>${p.name ? esc(p.name) : `${esc(p.count || 1)}명`}</b><span>${esc(p.text)}</span>
      </div>`).join("")}</div>
      <div class="rooms">${list(S.classes.rooms).map((r) => {
        const ph = list(r.photos);
        const gal = JSON.stringify(ph.map((src, i) => ({ src, text: `${r.name} (${i + 1}/${ph.length})` })));
        return `<div class="room a${esc(String(r.age).replace(/[^0-9]/g, ""))} reveal">
        ${ph.length ? `<div class="room-photo zoomable" data-src="${esc(ph[0])}" data-list="${esc(gal)}">
          <img src="${esc(ph[0])}" alt="${esc(r.name)}">${ph.length > 1 ? `<span class="photo-count">사진 ${ph.length}장</span>` : ""}
        </div>` : ""}
        <div class="r-head"><span class="r-age">${esc(r.age)}</span><h4>${esc(r.name)}</h4></div>
        <p class="ratio">${esc(r.ratio)}</p>
        <p>${esc(r.text)}</p>
        <p class="tch">${who(r.teachers)}</p>
      </div>`;
      }).join("")}</div>
      ${S.classes.note ? `<p class="sec-note reveal">${esc(S.classes.note)}</p>` : ""}
    </div></section>`,
  });
}

/* ---------- 교직원 소개 ---------- */
if (on("staffs")) {
  const ageNo = (a) => String(a || "").replace(/[^0-9]/g, "");
  const face = (p) => `<div class="sf-face${p.photo ? " has-photo" : ""}"><img src="${esc(p.photo || "images/cursor-tree.png")}" alt=""></div>`;
  const leaders = list(S.staffs.leaders).length ? S.staffs.leaders : (S.staffs.director ? [S.staffs.director] : []);
  sections.push({
    id: "staffs", menu: S.staffs.title,
    html: `<section class="block" id="staffs"><div class="wrap">
      ${head("🧑‍🏫", S.staffs.title, S.staffs.text)}
      ${S.staffs.groupPhoto ? `<figure class="sf-photo reveal">
        <div class="zoomable" data-src="${esc(S.staffs.groupPhotoFull || S.staffs.groupPhoto)}" data-text="${esc(S.staffs.groupCaption || "")}">
          <img src="${esc(S.staffs.groupPhoto)}" alt="${esc(S.staffs.groupCaption || "교직원 단체 사진")}">
          <span class="zoom-hint">크게 보기 ⤢</span>
        </div>
        ${S.staffs.groupCaption ? `<figcaption>${esc(S.staffs.groupCaption)}</figcaption>` : ""}
      </figure>` : ""}
      ${leaders.length ? `<div class="sf-leaders">${leaders.map((d) => `<div class="sf-director reveal">${face(d)}
        <div><span class="sf-role">${esc(d.role)}</span><h4>${esc(d.name)}</h4>${d.text ? `<p>${esc(d.text)}</p>` : ""}</div>
      </div>`).join("")}</div>` : ""}
      <div class="sf-grid">${list(S.staffs.teachers).map((t) => `<div class="sf-card a${esc(ageNo(t.age))} reveal">
        ${face(t)}
        <span class="sf-room">${esc(t.age)} · ${esc(t.room)}</span>
        <h4>${t.name ? `${esc(t.name)} <small>선생님</small>` : "담임교사"}</h4>
        ${t.text ? `<p>${esc(t.text)}</p>` : ""}
      </div>`).join("")}</div>
    </div></section>`,
  });
}

/* ---------- 공간 둘러보기 ---------- */
if (on("spaces")) sections.push({
  id: "spaces", menu: S.spaces.title,
  html: `<section class="block" id="spaces"><div class="wrap">
    ${head("🧸", S.spaces.title, S.spaces.text)}
    <div class="spaces">${list(S.spaces.items).map((it) => `<div class="sp reveal">
      ${it.photo ? `<div class="sp-img zoomable" data-src="${esc(it.photo)}" data-text="${esc(it.name)}"><img src="${esc(it.photo)}" alt="${esc(it.name)}"></div>` : ""}
      <div class="sp-body"><h4>${esc(it.name)}</h4><p>${esc(it.text)}</p></div>
    </div>`).join("")}</div>
  </div></section>`,
});

/* ---------- 어린이집 소개 ---------- */
if (on("about")) sections.push({
  id: "about", menu: S.about.menu || S.about.title, top: true,
  html: `<section class="block" id="about"><div class="wrap">
    ${head("🏡", S.about.title)}
    <div class="about">
      <div class="about-photos reveal">
        <div class="about-photo"><img src="${esc(S.about.photo)}" alt="${esc(FULL)}"></div>
        ${list(S.about.morePhotos).map((m) => `<figure class="about-more">
          <div class="zoomable" data-src="${esc(m.full || m.photo)}" data-text="${esc(m.caption || "")}"><img src="${esc(m.photo)}" alt="${esc(m.caption || "")}"><span class="zoom-hint">크게 보기 ⤢</span></div>
          ${m.caption ? `<figcaption>${esc(m.caption)}</figcaption>` : ""}
        </figure>`).join("")}
      </div>
      <div class="reveal">
        <h3>${esc(S.about.headline)}</h3>
        ${(() => {
          const paras = String(S.about.greeting || "").split(/\n\s*\n/);
          const n = Math.max(1, S.about.greetingShow || paras.length);
          const more = paras.slice(n);
          return `<p class="greet">${esc(paras.slice(0, n).join("\n\n"))}</p>
            ${more.length ? `<div class="greet-more" id="greetMore" hidden><p class="greet">${esc(more.join("\n\n"))}</p></div>
            <button type="button" class="greet-btn" id="greetBtn" aria-expanded="false" aria-controls="greetMore">원장님 인사말 전체 보기 ▾</button>` : ""}`;
        })()}
        <p class="sign">— ${esc(S.about.sign)}</p>
        <div class="highlights">${list(S.about.highlights).map((h) => `<div class="hl"><b>${esc(h.big)}</b><span>${esc(h.small)}</span></div>`).join("")}</div>
      </div>
    </div>
  </div></section>`,
});

/* ---------- 사계절 ---------- */
let seasonStart = 0;
if (on("seasons")) {
  const items = list(S.seasons.items);
  // 4장이 봄·여름·가을·겨울 순서면 오늘 날짜의 계절부터 보여 줍니다
  if (items.length === 4 && S.seasons.startBySeason) seasonStart = [3, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3][new Date().getMonth()];
  const it = items[seasonStart];
  sections.push({
    id: "seasons", menu: "",
    html: `<section class="block" id="seasons"><div class="wrap">
      ${head("🍃", S.seasons.title, S.seasons.text)}
      <div class="season-tabs reveal" role="tablist">${items.map((x, i) => `<button type="button" role="tab" class="s-tab${i === seasonStart ? " on" : ""}" data-i="${i}" aria-selected="${i === seasonStart}">${esc(x.icon)} ${esc(x.name)}</button>`).join("")}</div>
      <figure class="season-view reveal">
        <div class="zoomable" id="seasonBox" data-src="${esc(it.photo)}" data-text="${esc(it.name + " · " + it.text)}">
          <img id="seasonImg" src="${esc(it.photo)}" alt="${esc(it.name)} 전경">
          <span class="zoom-hint">크게 보기 ⤢</span>
        </div>
        <figcaption id="seasonCap"><b>${esc(it.icon)} ${esc(it.name)}</b> ${esc(it.text)}</figcaption>
      </figure>
    </div></section>`,
  });
}

/* ---------- 2027학년도 프로그램 ---------- */
if (on("program")) sections.push({
  id: "program", menu: "2027 프로그램", top: true,
  html: `<section class="block" id="program"><div class="wrap">
    ${head("✨", S.program.title)}
    ${S.program.headline ? `<p class="quote reveal">${esc(S.program.headline)}</p>` : ""}
    ${S.program.text ? `<p class="edu-text reveal">${esc(S.program.text)}</p>` : ""}
    <div class="pg-grid">${list(S.program.items).map((it) => `<div class="pg reveal">
      <span class="tag">${esc(it.tag)}</span>
      <h4>${esc(it.name)}</h4>
      <p class="sub">${esc(it.title)}</p>
      <p class="pg-text">${esc(it.text)}</p>
      <ol>${list(it.points).map((p) => `<li><b>${esc(p.t)}</b><span>${esc(p.d)}</span></li>`).join("")}</ol>
    </div>`).join("")}</div>
    ${S.program.note ? `<p class="sec-note reveal">${esc(S.program.note)}</p>` : ""}
  </div></section>`,
});

/* ---------- 보육이야기 (특색 프로그램) ---------- */
if (on("edu")) sections.push({
  id: "edu", menu: S.edu.title, top: true,
  html: `<section class="block" id="edu"><div class="wrap">
    ${head("🌳", S.edu.title)}
    <p class="quote reveal">${esc(S.edu.quote)}</p>
    <p class="edu-text reveal">${esc(S.edu.text)}</p>
    <div class="programs">${list(S.edu.programs).map((p) => `<div class="prog reveal">
      <div class="prog-img">${p.photo ? `<img src="${esc(p.photo)}" alt="">` : esc(p.icon)}</div>
      <div class="prog-body"><h4>${esc(p.name)}${p.age ? ` <small>(${esc(p.age)})</small>` : ""}</h4><p>${esc(p.text)}</p></div>
    </div>`).join("")}</div>
  </div></section>`,
});

/* ---------- 주간 식단표 ---------- */
if (on("meals")) sections.push({
  id: "meals", menu: "식단표",
  html: `<section class="block" id="meals"><div class="wrap">
    ${head("🍚", S.meals.title, S.meals.text)}
    ${list(S.meals.tags).length ? `<div class="meal-tags reveal">${S.meals.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
    ${S.meals.week ? `<p class="week reveal">${esc(S.meals.week)}</p>` : ""}
    ${S.meals.update ? `<p class="update reveal"><span>🔄 ${esc(S.meals.update)}</span></p>` : ""}
    <div class="meals">${list(S.meals.days).map((d) => `<div class="meal reveal">
      <h4>${esc(d.day)}<small>${esc(d.date)}</small></h4>
      <dl>
        <dt>오전 간식</dt><dd>${esc(d.am)}</dd>
        <dt>점심</dt><dd class="lunch">${list(d.lunch).map((x) => `<span>${esc(x)}</span>`).join("")}</dd>
        <dt>오후 간식</dt><dd>${esc(d.pm)}</dd>
      </dl>
    </div>`).join("")}</div>
    ${list(S.meals.origin).length ? `<div class="origin-card reveal">
      <h4>${esc(S.meals.originTitle || "원산지 표시")}</h4>
      <div class="origin">${S.meals.origin.map(([a, b]) => `<div><span>${esc(a)}</span><b${b ? "" : ' class="todo"'}>${b ? esc(b) : "확인 후 입력"}</b></div>`).join("")}</div>
    </div>` : ""}
    ${S.meals.note ? `<p class="sec-note reveal">${esc(S.meals.note)}</p>` : ""}
  </div></section>`,
});

/* ---------- 하루 일과 ---------- */
if (on("routine")) sections.push({
  id: "routine", menu: "하루 일과",
  html: `<section class="block" id="routine"><div class="wrap">
    ${head("⏰", S.routine.title)}
    <div class="routine">${list(S.routine.items).map((r) => `<div class="r-item reveal">
      <div class="r-time">${esc(r.time)}</div><div class="r-dot"></div>
      <div class="r-body"><b>${esc(r.name)}</b><p>${esc(r.text)}</p></div>
    </div>`).join("")}</div>
  </div></section>`,
});

/* ---------- 부모님과 함께 ---------- */
if (on("family")) sections.push({
  id: "family", menu: "부모님과 함께",
  html: `<section class="block" id="family"><div class="wrap">
    ${head("🤝", S.family.title, S.family.text)}
    <div class="family">${list(S.family.items).map((it) => `<div class="fm reveal${it.photo ? " zoomable" : ""}"${it.photo ? ` data-src="${esc(it.photo)}" data-text="${esc(it.text)}"` : ""}>
      <div class="fm-img">${it.photo ? `<img src="${esc(it.photo)}" alt="${esc(it.text)}">` : esc(it.icon)}</div>
      <p>${esc(it.text)}</p>
    </div>`).join("")}</div>
  </div></section>`,
});

/* ---------- 오늘의 풍경 ---------- */
if (on("story")) sections.push({
  id: "story", menu: S.story.title,
  html: `<section class="block" id="story"><div class="wrap">
    ${head("📷", S.story.title)}
    <div class="stories">${list(S.story.items).map((it) => `<div class="story reveal" data-src="${esc(it.photo)}" data-text="${esc(it.text)}">
      <img src="${esc(it.photo)}" alt="${esc(it.text)}"><p>${esc(it.text)}</p></div>`).join("")}</div>
    ${S.story.moreLink ? `<div class="more"><a class="btn btn-main" href="${esc(S.story.moreLink)}" target="_blank" rel="noopener">${esc(S.story.moreText)}</a></div>` : ""}
  </div></section>`,
});

/* ---------- 입학 안내 ---------- */
if (on("enroll")) sections.push({
  id: "enroll", menu: S.enroll.title, top: true,
  html: `<section class="block" id="enroll"><div class="wrap">
    ${head("🎒", S.enroll.title)}
    <div class="enroll">
      <div class="e-card reveal"><h4>보육 시간</h4>
        <div class="hours">${list(S.enroll.hours).map((h) => `<div><span>${esc(h.name)}</span><b>${esc(h.time)}</b></div>`).join("")}</div>
      </div>
      <div class="e-card reveal"><h4>입소 절차</h4>
        <div class="steps">${list(S.enroll.steps).map((s) => `<span class="step">${esc(s)}</span>`).join('<span class="arrow">›</span>')}</div>
        <p class="e-note">${esc(S.enroll.note)}</p>
        <div class="call">
          ${S.phone ? `<a class="btn btn-main" href="tel:${tel(S.phone)}">📞 ${esc(S.phone)}</a>` : ""}
          ${S.phone2 ? `<a class="btn btn-ghost" style="border:1px solid var(--line)" href="tel:${tel(S.phone2)}">💬 ${esc(S.phone2Label || "")} ${esc(S.phone2)}</a>` : ""}
          ${S.links.waitlist ? `<a class="btn btn-ghost" style="border:1px solid var(--line)" href="${esc(S.links.waitlist)}" target="_blank" rel="noopener">입소대기 신청</a>` : ""}
        </div>
      </div>
    </div>
  </div></section>`,
});

/* ---------- 보육료 · 필요경비 ---------- */
if (on("fees")) {
  const table = (rows) => `<table class="fee">${list(rows).map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join("")}</table>`;
  sections.push({
    id: "fees", menu: "보육료",
    html: `<section class="block" id="fees"><div class="wrap">
      ${head("💳", S.fees.title, S.fees.text)}
      <div class="fees${list(S.fees.costs).length ? "" : " one"}">
        ${list(S.fees.costs).length ? `<div class="fee-card reveal"><h4>${esc(S.fees.costTitle)}</h4>${table(S.fees.costs)}<p class="small">${esc(S.fees.costNote)}</p></div>` : ""}
        <div class="fee-card reveal"><h4>${esc(S.fees.attendTitle)}</h4>${table(S.fees.attend)}<p class="small">${esc(S.fees.attendNote)}</p></div>
      </div>
    </div></section>`,
  });
}

/* ---------- 자주 묻는 질문 ---------- */
if (on("faq")) sections.push({
  id: "faq", menu: "자주 묻는 질문",
  html: `<section class="block" id="faq"><div class="wrap">
    ${head("💬", S.faq.title, S.faq.text)}
    <div class="faq">${list(S.faq.items).map((q) => `<details class="reveal"><summary>${esc(q.q)}</summary><p>${esc(q.a)}</p></details>`).join("")}</div>
  </div></section>`,
});

/* ---------- 오시는 길 (구글 지도) ---------- */
if (on("location")) {
  const q = encodeURIComponent(S.mapAddress || S.address);
  const gmap = `https://www.google.com/maps/search/?api=1&query=${q}`;
  sections.push({
    id: "location", menu: S.location.title, top: true,
    html: `<section class="block" id="location"><div class="wrap">
      ${head("📍", S.location.title, S.location.text)}
      <div class="loc">
        ${S.location.mapImage ? `<a class="map map-img reveal" href="${esc(S.location.mapLink || gmap)}" target="_blank" rel="noopener" aria-label="지도 크게 보기">
          <img src="${esc(S.location.mapImage)}" alt="${esc(FULL)} 위치 지도">
          <span class="map-open">지도 크게 보기 ↗</span>
        </a>` : S.location.showMap ? `<div class="map reveal">
          <iframe id="gmap" loading="lazy" src="https://www.google.com/maps?q=${q}&z=17&hl=ko&output=embed" title="구글 지도" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
          <div class="map-fallback" id="mapFallback" hidden>
            <div class="pin">📍</div>
            <b>${esc(S.address)}</b>
            <p>지도를 불러오지 못했어요.<br>아래 단추를 누르면 구글 지도에서 바로 볼 수 있어요.</p>
            <a class="btn btn-main" href="${gmap}" target="_blank" rel="noopener">구글 지도에서 보기</a>
          </div>
        </div>` : ""}
        <div class="loc-info reveal">
          <div class="loc-row"><small>주소</small><b>${esc(S.address)}</b></div>
          <div class="loc-row"><small>전화</small><b>${esc(S.phone)}</b></div>
          ${S.phone2 ? `<div class="loc-row"><small>${esc(S.phone2Label || "연락처")}</small><b>${esc(S.phone2)}</b></div>` : ""}
          <div class="map-links">
            <a href="${gmap}" target="_blank" rel="noopener">구글 지도로 보기</a>
            <a href="https://map.kakao.com/?q=${q}" target="_blank" rel="noopener">카카오맵으로 보기</a>
            <a href="https://map.naver.com/p/search/${q}" target="_blank" rel="noopener">네이버지도로 보기</a>
          </div>
        </div>
      </div>
    </div></section>`,
  });
}

/* ---------- 화면에 그리기 (content.js 의 order 순서대로) ---------- */
if (list(S.order).length) {
  const rank = (id) => { const i = S.order.indexOf(id); return id === "top" ? -1 : i === -1 ? 999 : i; };
  sections.sort((a, b) => rank(a.id) - rank(b.id));
}
document.getElementById("main").innerHTML = sections.map((s) => s.html).join("");
const hint = document.querySelector(".scroll-hint");
if (hint && sections[1]) hint.setAttribute("href", `#${sections[1].id}`);
document.getElementById("navList").innerHTML = sections.filter((s) => s.menu)
  .map((s) => `<li${s.top ? ' class="top"' : ""}><a href="#${s.id}">${esc(s.menu)}</a></li>`).join("");

document.title = FULL;
document.querySelector('meta[name="description"]').content = S.description;
document.querySelector('meta[property="og:title"]').content = FULL;
document.querySelector('meta[property="og:description"]').content = S.description;
document.getElementById("brandName").textContent = S.headerName || [S.subName, S.name].filter(Boolean).join(" ");

/* 사이트 이름 밑 바로가기 */
if (S.quick && S.quick.show) {
  const ids = sections.map((x) => x.id);
  const items = list(S.quick.items).filter((q) => {
    if (q.link === "chat") return S.chatbot && S.chatbot.show;
    if (String(q.link).startsWith("#")) return ids.includes(q.link.slice(1));
    return !!q.link;
  });
  if (items.length) {
    const bar = document.createElement("div");
    bar.className = "quick-bar";
    bar.innerHTML = `<div class="wrap"><ul class="quick" aria-label="바로가기">${items.map((q, i) => {
      const inner = `<span class="q-ic" aria-hidden="true">${esc(q.icon || "")}</span>${esc(q.label)}`;
      const cls = `q q${i % 7}`;
      if (q.link === "chat") return `<li><button type="button" class="${cls}" data-chat>${inner}</button></li>`;
      const ext = !String(q.link).startsWith("#");
      return `<li><a class="${cls}" href="${esc(q.link)}"${ext ? ' target="_blank" rel="noopener"' : ""}>${inner}${ext ? '<span class="q-ext" aria-label="새 창">↗</span>' : ""}</a></li>`;
    }).join("")}</ul></div>`;
    document.getElementById("header").appendChild(bar);
    document.body.classList.add("has-quick");
    bar.addEventListener("click", (e) => {
      if (e.target.closest("[data-chat]")) openChat();
      if (e.target.closest(".q")) { const n = document.getElementById("nav"); n.classList.remove("open"); document.getElementById("menuBtn").textContent = "☰"; }
    });
  }
}
document.getElementById("brandSub").textContent = "";
if (S.logo) {
  const bl = document.getElementById("brandLogo");
  bl.classList.add("img");
  bl.innerHTML = `<img src="${esc(S.logo)}" alt="">`;
}

document.getElementById("footName").textContent = FULL;
document.getElementById("footInfo").innerHTML = `${esc(S.address)}<br>☎ ${esc(S.phone)}${S.phone2 ? ` · ${esc(S.phone2Label || "")} ${esc(S.phone2)}` : ""}`;
document.getElementById("footCopy").textContent = `© ${new Date().getFullYear()} ${FULL}`;
const linkNames = { blog: "블로그", instagram: "인스타그램", cafe: "카페·밴드", waitlist: "입소대기 신청" };
document.getElementById("footLinks").innerHTML = Object.entries(S.links)
  .filter(([, u]) => u)
  .map(([k, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${linkNames[k] || k}</a>`)
  .join("");

/* ---------- 움직임 ---------- */
const header = document.getElementById("header");
const setHead = () => document.documentElement.style.setProperty("--head-h", `${header.offsetHeight}px`);
setHead();
window.addEventListener("resize", setHead);
if (document.fonts) document.fonts.ready.then(setHead);
const onScroll = () => header.classList.toggle("solid", split || window.scrollY > 60);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const nav = document.getElementById("nav");
const menuBtn = document.getElementById("menuBtn");
menuBtn.setAttribute("aria-label", "전체 메뉴");
menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.textContent = open ? "✕" : "☰";
  header.classList.add("solid");
});
nav.addEventListener("click", (e) => {
  if (e.target.tagName === "A") { nav.classList.remove("open"); menuBtn.textContent = "☰"; }
});

const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("on"); io.unobserve(en.target); } });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

/* 원장님 인사말 펼치기 */
const greetBtn = document.getElementById("greetBtn");
if (greetBtn) greetBtn.addEventListener("click", () => {
  const box = document.getElementById("greetMore");
  const open = box.hidden;
  box.hidden = !open;
  greetBtn.setAttribute("aria-expanded", open);
  greetBtn.textContent = open ? "접기 ▴" : "원장님 인사말 전체 보기 ▾";
});

/* 크게 보기 (여러 장이면 ‹ › 로 넘겨 보기) */
const lb = document.getElementById("lightbox");
lb.insertAdjacentHTML("beforeend", `<span class="lb-count"></span><button type="button" class="lb-btn lb-prev" aria-label="이전 사진">‹</button><button type="button" class="lb-btn lb-next" aria-label="다음 사진">›</button>`);
let lbList = [], lbIdx = 0;
const showLB = () => {
  const it = lbList[lbIdx];
  lb.querySelector("img").src = it.src;
  lb.querySelector("p").textContent = it.text || "";
  const many = lbList.length > 1;
  lb.querySelector(".lb-prev").hidden = !many;
  lb.querySelector(".lb-next").hidden = !many;
  lb.querySelector(".lb-count").textContent = many ? `${lbIdx + 1} / ${lbList.length}` : "";
};
const openLB = (src, text, listJson) => {
  let items = [];
  try { items = listJson ? JSON.parse(listJson) : []; } catch (e) { items = []; }
  lbList = items.length ? items : [{ src, text }];
  lbIdx = Math.max(0, lbList.findIndex((x) => x.src === src));
  showLB();
  lb.classList.add("open");
};
const stepLB = (d) => { lbIdx = (lbIdx + d + lbList.length) % lbList.length; showLB(); };
document.querySelectorAll(".story, .zoomable").forEach((el) => el.addEventListener("click", () => openLB(el.dataset.src, el.dataset.text, el.dataset.list)));
lb.querySelector(".lb-prev").addEventListener("click", (e) => { e.stopPropagation(); stepLB(-1); });
lb.querySelector(".lb-next").addEventListener("click", (e) => { e.stopPropagation(); stepLB(1); });
lb.addEventListener("click", () => lb.classList.remove("open"));
document.addEventListener("keydown", (e) => {
  if (!lb.classList.contains("open")) return;
  if (e.key === "Escape") lb.classList.remove("open");
  if (e.key === "ArrowLeft" && lbList.length > 1) stepLB(-1);
  if (e.key === "ArrowRight" && lbList.length > 1) stepLB(1);
});

/* 맨 위 슬라이드 */
if (heroMode === "slides" && slides.length > 1) {
  const shots = [...document.querySelectorAll(".hs")];
  const dots = [...document.querySelectorAll(".hs-dots button")];
  let cur = slideStart, timer = null;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const go = (n) => {
    cur = (n + shots.length) % shots.length;
    shots.forEach((el, i) => el.classList.toggle("on", i === cur));
    dots.forEach((el, i) => el.classList.toggle("on", i === cur));
  };
  const play = () => { clearInterval(timer); if (!still) timer = setInterval(() => go(cur + 1), (S.hero.slideSeconds || 5) * 1000); };
  document.querySelector(".hs-prev").addEventListener("click", () => { go(cur - 1); play(); });
  document.querySelector(".hs-next").addEventListener("click", () => { go(cur + 1); play(); });
  dots.forEach((d) => d.addEventListener("click", () => { go(+d.dataset.i); play(); }));
  // 마우스가 사진 액자 위에 있을 때만 잠시 멈춤
  const hero = document.querySelector(".hero-slider") || document.getElementById("top");
  hero.addEventListener("mouseenter", () => clearInterval(timer));
  hero.addEventListener("mouseleave", play);
  let sx = null;   // 휴대폰에서 옆으로 밀어 넘기기
  hero.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener("touchend", (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); play(); }
  });
  play();
}

/* 사계절 단추 */
if (on("seasons")) {
  const items = list(S.seasons.items);
  items.forEach((it) => { const im = new Image(); im.src = it.photo; });   // 미리 불러 두기
  const img = document.getElementById("seasonImg");
  const box = document.getElementById("seasonBox");
  const cap = document.getElementById("seasonCap");
  document.querySelectorAll(".s-tab").forEach((btn) => btn.addEventListener("click", () => {
    const it = items[+btn.dataset.i];
    document.querySelectorAll(".s-tab").forEach((b) => { b.classList.toggle("on", b === btn); b.setAttribute("aria-selected", b === btn); });
    img.classList.add("fade");
    setTimeout(() => {
      img.src = it.photo; img.alt = `${it.name} 전경`;
      box.dataset.src = it.photo; box.dataset.text = `${it.name} · ${it.text}`;
      cap.innerHTML = `<b>${esc(it.icon)} ${esc(it.name)}</b> ${esc(it.text)}`;
      img.classList.remove("fade");
    }, 220);
  }));
}

/* 화면 오른쪽 아래에서 손 흔드는 아이들 (누르면 새싹이 도우미가 열려요) */
const chatOn = S.chatbot && S.chatbot.show;
if (S.greeter && S.greeter.show && list(S.greeter.kids).length) {
  const g = document.createElement(chatOn ? "button" : "a");
  g.className = "greeter";
  if (chatOn) { g.type = "button"; g.setAttribute("aria-label", `${S.chatbot.name} 열기`); g.addEventListener("click", () => openChat()); }
  else { g.href = "#top"; g.setAttribute("aria-label", "맨 위로"); }
  g.innerHTML = `${S.greeter.text ? `<span class="gr-bubble">${esc(S.greeter.text)}</span>` : ""}
    <span class="gr-kids">${S.greeter.kids.map((k, i) => `<img src="${esc(k)}" alt="" class="gr-k gr-k${i}">`).join("")}</span>`;
  document.body.appendChild(g);
  setTimeout(() => g.classList.add("show"), 900);
}

/* 새싹이 도우미: 홈페이지 내용으로 대답하는 안내 채팅 */
function openChat() {
  let box = document.getElementById("chat");
  if (!box) box = buildChat();
  box.hidden = false;
  requestAnimationFrame(() => box.classList.add("open"));
  setTimeout(() => box.querySelector(".ch-input").focus({ preventScroll: true }), 250);
}
function closeChat() {
  const box = document.getElementById("chat");
  if (!box) return;
  box.classList.remove("open");
  setTimeout(() => { box.hidden = true; }, 250);
}
function buildChat() {
  const C = S.chatbot;
  const phoneLine = `☎ ${S.phone}${S.phone2 ? `\n💬 ${S.phone2Label || ""} ${S.phone2}` : ""}`;
  const faq = (word) => (list(S.faq && S.faq.items).find((q) => q.q.includes(word)) || {}).a || "";
  // 주제마다: 단추 이름, 알아듣는 낱말, 대답 만들기
  const topics = [
    { label: "입학 상담", words: ["입학", "입소", "대기", "신청", "상담", "서류"], answer: () =>
      `입소는 이렇게 진행돼요.\n${list(S.enroll.steps).map((x, i) => `${i + 1}. ${x}`).join("\n")}\n\n${S.enroll.note}`, link: S.links.waitlist ? { href: S.links.waitlist, text: "입소대기 신청하러 가기" } : null },
    { label: "보육 시간", words: ["시간", "몇 시", "운영", "통합보육", "기본보육", "방학", "몇시"], answer: () =>
      list(S.enroll.hours).map((h) => `• ${h.name}: ${h.time}`).join("\n") + (faq("보육 시간") ? `\n\n${faq("보육 시간")}` : "") },
    { label: "보육료", words: ["보육료", "비용", "돈", "필요경비", "지원", "행복카드", "출석"], answer: () =>
      `${String(S.fees.text || "").replace(/\n/g, " ")}\n\n${S.fees.attendTitle || "출석일수에 따른 지원"}\n${list(S.fees.attend).map(([a, b]) => `• ${a}: ${b}`).join("\n")}\n\n${S.fees.attendNote || ""}` },
    { label: "반 구성", words: ["반", "나이", "연령", "몇 살", "개월", "정원", "교사"], answer: () =>
      list(S.classes.rooms).map((r) => `• ${r.name} (${r.age}) ${r.ratio}`).join("\n") + (faq("몇 살") ? `\n\n${faq("몇 살")}` : "") },
    { label: "특별 프로그램", words: ["프로그램", "특활", "특별활동", "영어", "발레", "체육", "음악", "로지코", "킨더로그", "독서"], answer: () =>
      list(S.edu.programs).map((p) => `• ${p.name}${p.age ? ` (${p.age})` : ""}`).join("\n") },
    { label: "알림장", words: ["알림장", "키즈노트", "사진", "소통"], answer: () => faq("알림장") },
    { label: "급식·알레르기", words: ["급식", "밥", "식단", "간식", "알레르기", "식재료"], answer: () =>
      faq("알레르기") || "좋은 식재료로 정성껏 급식을 준비해요." },
    { label: "차량 운행", words: ["차량", "버스", "셔틀", "통학"], answer: () => faq("차량") },
    { label: "오시는 길", words: ["위치", "주소", "어디", "오시는", "지도", "찾아"], answer: () =>
      `${S.address}\n${S.location.text || ""}`, link: { href: S.location.mapLink || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(S.mapAddress || S.address)}`, text: "지도에서 보기" } },
    { label: "전화 상담", words: ["전화", "연락", "번호", "카톡", "카카오", "문의"], answer: () =>
      `언제든 편하게 연락 주세요.\n${phoneLine}` },
  ];
  // 양육 고민 (content.js 의 parenting)
  const P = S.parenting && S.parenting.show ? S.parenting : null;
  const pTopics = P ? list(P.topics).map((t) => ({ label: t.label, words: list(t.words), answer: () => t.answer })) : [];
  const isUrgent = (q) => {
    if (!P) return false;
    const s = q.replace(/경기도/g, "");
    return list(P.urgentWords).some((g) => list(g).every((w) => s.includes(w)));
  };

  const box = document.createElement("div");
  box.id = "chat"; box.className = "chat"; box.hidden = true;
  box.setAttribute("role", "dialog"); box.setAttribute("aria-label", C.name);
  box.innerHTML = `
    <div class="ch-head">
      <img src="${esc(C.avatar)}" alt="">
      <div><b>${esc(C.name)}</b><small>${P ? "어린이집 안내와 양육 고민에 대답해요" : "홈페이지 안내 내용으로 대답해요"}</small></div>
      <button type="button" class="ch-close" aria-label="닫기">✕</button>
    </div>
    <div class="ch-body" aria-live="polite"></div>
    <div class="ch-chips">${P ? `<button type="button" class="ch-p" data-p="menu">${esc(P.label || "양육 고민")}</button>` : ""}${topics.map((t, i) => `<button type="button" data-i="${i}">${esc(t.label)}</button>`).join("")}</div>
    <form class="ch-form"><input class="ch-input" type="text" placeholder="궁금한 점을 적어 주세요 (예: 보육 시간)" aria-label="질문 적기" maxlength="80"><button type="submit" aria-label="보내기">➤</button></form>`;
  document.body.appendChild(box);
  const body = box.querySelector(".ch-body");
  const say = (who, text, link, subs) => {
    const m = document.createElement("div");
    m.className = `ch-msg ${who}`;
    m.innerHTML = `${esc(text)}${link ? `<a href="${esc(link.href)}" target="_blank" rel="noopener">${esc(link.text)} ↗</a>` : ""}${subs ? `<span class="ch-subs">${subs.map((t, i) => `<button type="button" class="ch-sub" data-s="${i}">${esc(t.label)}</button>`).join("")}</span>` : ""}`;
    body.appendChild(m);
    // 새싹이의 긴 대답은 첫 줄부터 보이게
    if (who === "bot") body.scrollTop += m.getBoundingClientRect().top - body.getBoundingClientRect().top - 10;
    else body.scrollTop = body.scrollHeight;
  };
  const reply = (t) => {
    const typing = document.createElement("div");
    typing.className = "ch-msg bot typing"; typing.textContent = "···";
    body.appendChild(typing); body.scrollTop = body.scrollHeight;
    setTimeout(() => {
      typing.remove();
      if (t === "urgent") say("bot", P.urgent);
      else if (t === "pmenu") say("bot", P.intro, null, pTopics);
      else if (t) say("bot", t.answer() || C.unknown, t.link);
      else say("bot", `${C.unknown}\n\n${phoneLine}`);
    }, 450);
  };
  const find = (q) => {
    const s = q.replace(/\s+/g, " ").trim();
    let best = null, score = 0;
    if (isUrgent(s)) return "urgent";
    topics.concat(pTopics).forEach((t) => { const n = t.words.filter((w) => s.includes(w)).length; if (n > score) { score = n; best = t; } });
    if (P && !pTopics.includes(best) && /양육|육아|키우|고민/.test(s)) return "pmenu";
    return best;
  };
  say("bot", C.hello);
  box.querySelectorAll(".ch-chips button").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.p) { say("me", P.label || "양육 고민"); reply("pmenu"); return; }
    const t = topics[+b.dataset.i]; say("me", t.label); reply(t);
  }));
  body.addEventListener("click", (e) => {
    const b = e.target.closest(".ch-sub");
    if (!b) return;
    const t = pTopics[+b.dataset.s]; say("me", t.label); reply(t);
  });
  box.querySelector(".ch-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const inp = box.querySelector(".ch-input"); const q = inp.value.trim();
    if (!q) return;
    say("me", q); inp.value = ""; reply(find(q));
  });
  box.querySelector(".ch-close").addEventListener("click", closeChat);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !box.hidden) closeChat(); });
  return box;
}

/* 마우스를 따라다니는 캐릭터 (마우스가 있는 컴퓨터에서만) */
if (S.cursor && window.matchMedia("(hover: hover) and (pointer: fine)").matches
    && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const buddy = document.createElement("img");
  buddy.src = S.cursor; buddy.alt = ""; buddy.className = "cursor-buddy" + (S.cursorRound ? " round" : "");
  document.body.appendChild(buddy);
  let tx = -100, ty = -100, x = -100, y = -100;
  window.addEventListener("mousemove", (e) => { tx = e.clientX + 18; ty = e.clientY + 18; buddy.classList.add("show"); }, { passive: true });
  document.addEventListener("mouseleave", () => buddy.classList.remove("show"));
  const follow = () => {
    x += (tx - x) * 0.18; y += (ty - y) * 0.18;
    buddy.style.transform = `translate(${x}px, ${y}px)`;
    requestAnimationFrame(follow);
  };
  follow();
}

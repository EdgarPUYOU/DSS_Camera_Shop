(function () {
  const STORAGE_KEY = "focus-camera-gdss-v1";
  const CORE_SHARE_KEY = "focus-team-core-share-v1";
  const $ = selector => document.querySelector(selector);
  const t = (key, replacements) => window.I18n.t(key, replacements);
  const escapeHtml = value => String(value == null ? "" : value).replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]));
  const makeId = () => "member-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  let state;
  let groupResults = null;
  let requestSequence = 0;
  let analysisTimer;
  const savedCoreShare = localStorage.getItem(CORE_SHARE_KEY);
  let coreShare = savedCoreShare === null ? 0.6 : Number(savedCoreShare);
  if (!Number.isFinite(coreShare) || coreShare < 0 || coreShare > 1) coreShare = 0.6;

  function initialState() {
    return {
      aggregation: "arithmetic",
      method: "saw",
      coreShare,
      selectedMemberId: "",
      members: [
        { id: makeId(), name: t("memberDefault", { number: 1 }), ratings: {} },
        { id: makeId(), name: t("memberDefault", { number: 2 }), ratings: {} }
      ]
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Could not save Focus team data.", error);
      window.FocusApp.notify(t("saveError"));
    }
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return initialState();
      const parsed = JSON.parse(saved);
      if (!parsed || !Array.isArray(parsed.members) ||
          !parsed.members.every(member => member && typeof member.id === "string" && member.id &&
            typeof member.name === "string" && member.name.trim() &&
            member.ratings && typeof member.ratings === "object" && !Array.isArray(member.ratings))) {
        throw new Error("Unrecognized saved team-data format.");
      }
      const ids = parsed.members.map(member => member.id);
      if (new Set(ids).size !== ids.length) throw new Error("Saved team member ids are not unique.");
      return {
        aggregation: ["arithmetic", "geometric"].includes(parsed.aggregation) ? parsed.aggregation : "arithmetic",
        method: ["saw", "topsis", "profile"].includes(parsed.method) ? parsed.method : "saw",
        coreShare: Number.isFinite(Number(parsed.coreShare)) && Number(parsed.coreShare) >= 0 && Number(parsed.coreShare) <= 1
          ? Number(parsed.coreShare) : coreShare,
        selectedMemberId: typeof parsed.selectedMemberId === "string" ? parsed.selectedMemberId : "",
        members: parsed.members
      };
    } catch (error) {
      console.error("Could not load Focus team data.", error);
      window.setTimeout(() => window.FocusApp.notify(t("teamDataInvalid")), 0);
      return initialState();
    }
  }

  function reconcileRatings() {
    const criteria = window.FocusApp.getCatalog().criteria;
    let changed = false;
    state.members.forEach(member => {
      criteria.forEach(criterion => {
        const rating = Number(member.ratings[criterion.id]);
        if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
          member.ratings[criterion.id] = 3;
          changed = true;
        }
      });
      $("#team-core-share").addEventListener("change", event => {
        state.coreShare = Number(event.target.value);
        coreShare = state.coreShare;
        saveState();
        try {
          localStorage.setItem(CORE_SHARE_KEY, String(coreShare));
        } catch (error) {
          console.error("Could not save group Profile Matching factor weights.", error);
          window.FocusApp.notify(t("saveError"));
        }
        runAnalysis();
      });
      Object.keys(member.ratings).forEach(criterionId => {
        if (!criteria.some(criterion => criterion.id === criterionId)) {
          delete member.ratings[criterionId];
          changed = true;
        }
      });
    });
    if (!state.members.some(member => member.id === state.selectedMemberId)) {
      state.selectedMemberId = state.members[0] ? state.members[0].id : "";
      changed = true;
    }
    if (changed) saveState();
  }

  function renderMembers() {
    const selected = state.selectedMemberId;
    $("#team-member-list").innerHTML = state.members.map((member, index) => {
      const active = member.id === selected;
      return `<div class="team-member-card${active ? " selected" : ""}">
        <button type="button" class="team-member-tab" aria-pressed="${active}" aria-controls="team-member-editor" data-member-select="${escapeHtml(member.id)}">
          <span class="team-member-index">${String(index + 1).padStart(2, "0")}</span><span class="team-member-tab-name">${escapeHtml(member.name)}</span>
        </button>
        <label class="team-member-name"><span class="sr-only">${escapeHtml(t("renameMember", { number: index + 1 }))}</span><input type="text" maxlength="40" value="${escapeHtml(member.name)}" data-member-name="${escapeHtml(member.id)}" aria-label="${escapeHtml(t("renameMember", { number: index + 1 }))}"></label>
        <button type="button" class="team-member-remove" data-member-remove="${escapeHtml(member.id)}" aria-label="${escapeHtml(t("removeMember", { name: member.name }))}">×</button>
      </div>`;
    }).join("");

    $("#team-member-list").querySelectorAll("[data-member-select]").forEach(button => button.addEventListener("click", () => {
      state.selectedMemberId = button.dataset.memberSelect;
      saveState();
      renderMembers();
      renderMemberEditor();
    }));
    $("#team-member-list").querySelectorAll("[data-member-name]").forEach(input => input.addEventListener("change", () => {
      const member = state.members.find(item => item.id === input.dataset.memberName);
      const name = input.value.trim();
      if (!member) return;
      if (!name) {
        input.value = member.name;
        window.FocusApp.notify(t("memberNameRequired"));
        return;
      }
      member.name = name;
      saveState();
      renderMembers();
      renderMemberEditor();
      if (groupResults) scheduleAnalysis();
    }));
    $("#team-member-list").querySelectorAll("[data-member-remove]").forEach(button => button.addEventListener("click", () => {
      const member = state.members.find(item => item.id === button.dataset.memberRemove);
      if (!member) return;
      if (state.members.length <= 2) {
        window.FocusApp.notify(t("minimumMembers"));
        return;
      }
      if (!window.confirm(t("removeMemberConfirm", { name: member.name }))) return;
      state.members = state.members.filter(item => item.id !== member.id);
      if (state.selectedMemberId === member.id) state.selectedMemberId = state.members[0].id;
      saveState();
      renderGroup();
      if (groupResults) runAnalysis();
    }));
  }

  function renderMemberEditor() {
    const member = state.members.find(item => item.id === state.selectedMemberId);
    if (!member) {
      $("#team-member-editor").innerHTML = `<p class="empty-state">${escapeHtml(t("noTeamMembers"))}</p>`;
      return;
    }
    const criteria = window.FocusApp.getCatalog().criteria;
    if (!criteria.length) {
      $("#team-member-editor").innerHTML = `<p class="empty-state">${escapeHtml(t("noTeamCriteria"))}</p>`;
      return;
    }
    $("#team-member-editor").innerHTML = `<div class="team-editor-heading"><div><span class="team-editor-kicker">${escapeHtml(t("memberPriorities"))}</span><h3>${escapeHtml(member.name)}</h3></div><span class="team-scale-hint">${escapeHtml(t("scaleHint"))}</span></div>
      <div class="team-rating-grid">${criteria.map(criterion => {
        const value = member.ratings[criterion.id];
        const name = window.FocusApp.criterionName(criterion);
        const unit = criterion.unit === "shots" ? t("unitShots") : criterion.unit || "";
        return `<label class="team-rating" for="team-rating-${escapeHtml(criterion.id)}">
          <span class="team-rating-head"><span>${escapeHtml(name)}${unit ? `<small>${escapeHtml(unit)}</small>` : ""}</span><strong id="team-rating-value-${escapeHtml(criterion.id)}">${value}/5</strong></span>
          <span class="team-rating-input"><span>1</span><input id="team-rating-${escapeHtml(criterion.id)}" type="range" min="1" max="5" step="1" value="${value}" data-team-criterion="${escapeHtml(criterion.id)}" aria-label="${escapeHtml(t("memberRatingAria", { member: member.name, criterion: name }))}" style="--range-fill:${(value - 1) * 25}%"><span>5</span></span>
        </label>`;
      }).join("")}</div>`;
    $("#team-member-editor").querySelectorAll("[data-team-criterion]").forEach(input => input.addEventListener("input", () => {
      member.ratings[input.dataset.teamCriterion] = Number(input.value);
      input.style.setProperty("--range-fill", (Number(input.value) - 1) * 25 + "%");
      $("#team-rating-value-" + CSS.escape(input.dataset.teamCriterion)).textContent = input.value + "/5";
      saveState();
      if (groupResults) scheduleAnalysis();
    }));
  }

  function sortedRankings(rankings, method) {
    return [...rankings].sort((a, b) => method === "profile"
      ? Number(b.profile_score != null ? b.profile_score : b.score) - Number(a.profile_score != null ? a.profile_score : a.score)
      : b[method] - a[method]);
  }

  function renderResults() {
    const result = groupResults;
    const container = $("#team-results");
    if (!result) {
      container.hidden = true;
      return;
    }
    container.hidden = false;
    const method = state.method;
    const collectiveProfile = new Map(result.collective.profile_rankings.map(item => [item.camera.id, item]));
    const rankings = sortedRankings(result.collective.rankings.map(item => ({
      ...item,
      profile_score: collectiveProfile.get(item.camera.id).score,
      profile_detail: collectiveProfile.get(item.camera.id)
    })), method);
    const memberRankings = result.members.map(member => {
      const profile = new Map(member.profile_rankings.map(item => [item.camera.id, item]));
      return {
        ...member,
        ordered: sortedRankings(member.rankings.map(item => ({
          ...item,
          profile_score: profile.get(item.camera.id).score,
          profile_detail: profile.get(item.camera.id)
        })), method)
      };
    });
    const rankByMember = memberRankings.map(member => new Map(member.ordered.map((item, index) => [item.camera.id, index + 1])));
    const scoreByMember = memberRankings.map(member => new Map(member.ordered.map(item => [
      item.camera.id, method === "profile" ? item.profile_score : item[method]
    ])));
    const dispersionByCamera = new Map(result.camera_dispersion.map(item => [item.camera_id, item[method]]));
    const selectedLabel = t(method === "profile" ? "methodProfile" : method === "saw" ? "methodAhpButton" : "methodTopsisButton");
    $("#team-results-meta").textContent = t("teamResultsMeta", {
      members: result.members.length,
      aggregation: t(result.aggregation === "arithmetic" ? "arithmeticMean" : "geometricMean"),
      method: selectedLabel
    });

    if (!rankings.length) {
      $("#team-winner").innerHTML = `<p class="empty-state">${escapeHtml(t("noCamerasResults"))}</p>`;
      $("#team-chart").innerHTML = "";
      $("#team-consensus").innerHTML = "";
      $("#team-ranking-head").innerHTML = "";
      $("#team-ranking-body").innerHTML = "";
      $("#team-method-winner-comparison").innerHTML = "";
      return;
    }

    const winner = rankings[0];
    const scoreFor = item => method === "profile" ? item.profile_score : item[method];
    const chartWidth = value => method === "profile"
      ? Math.max(0, Math.min(100, (value - 1) / 4 * 100))
      : Math.max(0, Math.min(100, value * 100));
    $("#team-winner").innerHTML = `<article class="team-winner">
      <div><span class="team-winner-badge">✦ ${escapeHtml(t("groupChoice"))}</span><h3>${escapeHtml(winner.camera.name)}</h3><p>${escapeHtml(winner.camera.brand)} · ${escapeHtml(t("collectiveScoreLabel"))}</p></div>
      <div class="team-winner-score"><strong>${method === "profile" ? winner.profile_score.toFixed(2) : Math.round(winner[method] * 100)}</strong><span>${method === "profile" ? "/5" : "/100"}</span></div>
    </article>`;
    const methodWinners = ["topsis", "saw", "profile"].map(currentMethod => ({
      method: currentMethod,
      result: sortedRankings(result.collective.rankings.map(item => ({
        ...item,
        score: collectiveProfile.get(item.camera.id).score
      })), currentMethod)[0]
    }));
    const distinctWinners = new Set(methodWinners.map(item => item.result.camera.id)).size > 1;
    $("#team-method-winner-comparison").innerHTML = `<div class="method-winner-heading"><strong>${escapeHtml(t("methodWinnersTitle"))}</strong><span>${escapeHtml(t(distinctWinners ? "methodWinnersDiffer" : "methodWinnersAgree"))}</span></div><div class="method-winner-grid">${methodWinners.map(item => `<article class="method-winner-tile${item.result.camera.id === winner.camera.id ? " selected" : ""}"><span>${escapeHtml(t(item.method === "profile" ? "methodProfile" : item.method === "saw" ? "methodAhpButton" : "methodTopsisButton"))}</span><strong>${escapeHtml(item.result.camera.name)}</strong><small>${item.method === "profile" ? item.result.score.toFixed(2) + "/5" : Math.round(item.result[item.method] * 100) + "/100"}</small></article>`).join("")}</div>`;

    $("#team-chart").innerHTML = rankings.slice(0, 5).map(cameraResult => {
      const cameraId = cameraResult.camera.id;
      const groupScore = scoreFor(cameraResult);
      const bars = `<div class="team-chart-series"><span class="team-chart-series-label">${escapeHtml(t("collective"))}</span><span class="team-chart-track"><span class="team-chart-bar collective" style="width:${chartWidth(groupScore)}%"></span></span><strong>${method === "profile" ? groupScore.toFixed(1) : Math.round(groupScore * 100)}</strong></div>` +
        memberRankings.map((member, index) => {
          const score = scoreByMember[index].get(cameraId) || 0;
          return `<div class="team-chart-series"><span class="team-chart-series-label">${escapeHtml(member.name)}</span><span class="team-chart-track"><span class="team-chart-bar member-${index % 5}" style="width:${chartWidth(score)}%"></span></span><strong>${method === "profile" ? score.toFixed(1) : Math.round(score * 100)}</strong></div>`;
        }).join("");
      return `<div class="team-chart-camera"><strong>${escapeHtml(cameraResult.camera.name)}</strong>${bars}</div>`;
    }).join("");

    $("#team-consensus").innerHTML = result.criterion_dispersion.map(item => {
      const criterion = window.FocusApp.getCatalog().criteria.find(candidate => candidate.id === item.id);
      if (!criterion) return "";
      const aligned = item.range <= 1;
      return `<div class="consensus-row"><span><strong>${escapeHtml(window.FocusApp.criterionName(criterion))}</strong><small>${escapeHtml(t("averageRating", { rating: window.FocusApp.formatNumber(item.mean) }))} · ${escapeHtml(t("ratingSpread", { range: window.FocusApp.formatNumber(item.range), stddev: window.FocusApp.formatNumber(item.stddev) }))}</small></span><span class="consensus-badge${aligned ? " aligned" : ""}">${escapeHtml(t(aligned ? "agreement" : "disagreement"))}</span></div>`;
    }).join("");

    $("#team-ranking-head").innerHTML = `<tr><th>${escapeHtml(t("model"))}</th><th>${escapeHtml(t("collectiveScore"))}</th>${memberRankings.map(member => `<th>${escapeHtml(member.name)}</th>`).join("")}<th>${escapeHtml(t("memberScoreSpread"))}</th></tr>`;
    $("#team-ranking-body").innerHTML = rankings.map((item, index) => {
      const cameraId = item.camera.id;
      const dispersion = dispersionByCamera.get(cameraId);
      const range = method === "profile" ? dispersion.range : dispersion.range * 100;
      return `<tr><td><span class="team-rank-number">${String(index + 1).padStart(2, "0")}</span><strong>${escapeHtml(item.camera.name)}</strong></td><td><strong>${method === "profile" ? item.profile_score.toFixed(2) + "/5" : Math.round(item[method] * 100) + "/100"}</strong></td>${memberRankings.map((member, memberIndex) => `<td>${t("rankNumber", { rank: rankByMember[memberIndex].get(cameraId) })}</td>`).join("")}<td>${window.FocusApp.formatNumber(range)}</td></tr>`;
    }).join("");
    if (window.FocusMathUI) window.FocusMathUI.renderGroup(result);
    if (window.FocusAssistant) window.FocusAssistant.setExplanation("team", result, { criteria: window.FocusApp.getCatalog().criteria, cameras: window.FocusApp.getCatalog().cameras }, method, true);
  }

  async function runAnalysis() {
    if (state.members.length < 2) {
      groupResults = null;
      $("#team-status").textContent = t("minimumMembers");
      renderResults();
      return;
    }
    const catalog = window.FocusApp.getCatalog();
    if (!catalog.criteria.length) {
      groupResults = null;
      $("#team-status").textContent = t("noTeamCriteria");
      renderResults();
      return;
    }
    const sequence = ++requestSequence;
    $("#team-status").textContent = t("teamCalculating");
    try {
      const response = await fetch("/api/group-calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cameras: catalog.cameras,
          criteria: catalog.criteria.map(({ id, direction, name, unit }) => ({ id, direction, name, unit })),
          members: state.members.map(member => ({ id: member.id, name: member.name, ratings: member.ratings })),
          aggregation: state.aggregation,
          core_share: state.coreShare,
          pairwise: window.FocusApp.getPairwise()
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "HTTP " + response.status);
      if (sequence !== requestSequence) return;
      groupResults = data;
      $("#team-status").textContent = t("teamCalculationComplete");
      renderResults();
    } catch (error) {
      if (sequence !== requestSequence) return;
      console.error("Team recommendation calculation failed.", error);
      groupResults = null;
      $("#team-status").textContent = t("teamCalculationFailed", { error: error.message });
      renderResults();
    }
  }

  function scheduleAnalysis() {
    window.clearTimeout(analysisTimer);
    analysisTimer = window.setTimeout(runAnalysis, 250);
  }

  function renderGroup() {
    reconcileRatings();
    $("#team-aggregation").value = state.aggregation;
    $("#team-method").value = state.method;
    $("#team-core-share").value = String(state.coreShare);
    renderMembers();
    renderMemberEditor();
    renderResults();
    if (state.members.length < 2) $("#team-status").textContent = t("minimumMembers");
    else $("#team-status").textContent = t("teamReady");
  }

  state = loadState();
  renderGroup();

  $("#add-team-member").addEventListener("click", () => {
    const member = {
      id: makeId(),
      name: t("memberDefault", { number: state.members.length + 1 }),
      ratings: {}
    };
    state.members.push(member);
    state.selectedMemberId = member.id;
    saveState();
    renderGroup();
    if (groupResults) runAnalysis();
  });
  $("#team-aggregation").addEventListener("change", event => {
    state.aggregation = event.target.value;
    saveState();
    runAnalysis();
  });
  $("#team-method").addEventListener("change", event => {
    state.method = event.target.value;
    saveState();
    renderResults();
  });
  $("#calculate-team").addEventListener("click", runAnalysis);
  window.addEventListener("focus-catalogue-change", () => {
    const hadResults = Boolean(groupResults);
    renderGroup();
    if (hadResults) runAnalysis();
  });
  window.addEventListener("focus-language-change", () => {
    renderGroup();
  });
  document.querySelectorAll("[data-nav]").forEach(link => link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item => item.classList.toggle("active", item === link));
  }));
})();

(function () {
  const STORAGE_KEY = "focus-camera-dss-v1";
  const criteriaDefaults = [
    { id: "price", name: "Body price", nameKey: "criterionPrice", unit: "$", direction: "min", rating: 3 },
    { id: "weight", name: "Weight with battery", nameKey: "criterionWeight", unit: "g", direction: "min", rating: 3 },
    { id: "resolution", name: "Sensor resolution", nameKey: "criterionResolution", unit: "Mpx", direction: "max", rating: 3 },
    { id: "battery", name: "CIPA battery life", nameKey: "criterionBattery", unit: "shots", direction: "max", rating: 3 },
    { id: "video", name: "Video capabilities", nameKey: "criterionVideo", unit: "/10", direction: "max", rating: 3 },
    { id: "handling", name: "Autofocus & handling", nameKey: "criterionHandling", unit: "/10", direction: "max", rating: 3 }
  ];
  const camerasDefaults = [
    { id: "sony-a7-iv", name: "Sony Alpha a7 IV", brand: "Sony", tags: ["Full Frame", "Hybrid"], descriptionKey: "cameraDescSonyA7", description: "A versatile full-frame hybrid for both photo and video.", values: { price: 2498, weight: 658, resolution: 33, battery: 580, video: 9, handling: 9 } },
    { id: "nikon-z6-iii", name: "Nikon Z6 III", brand: "Nikon", tags: ["Full Frame", "Hybrid"], descriptionKey: "cameraDescNikonZ6", description: "A responsive hybrid built to follow action and create video.", values: { price: 2497, weight: 760, resolution: 24.5, battery: 410, video: 10, handling: 9 } },
    { id: "fujifilm-xt5", name: "Fujifilm X-T5", brand: "Fujifilm", tags: ["APS-C", "Photo"], descriptionKey: "cameraDescFujiXT5", description: "Compact and detailed, with a high-resolution sensor and retro design.", values: { price: 1699, weight: 557, resolution: 40, battery: 580, video: 8, handling: 8 } },
    { id: "canon-r50", name: "Canon EOS R50", brand: "Canon", tags: ["APS-C", "Beginner"], descriptionKey: "cameraDescCanonR50", description: "Lightweight, approachable, and easy to learn with.", values: { price: 679, weight: 375, resolution: 24.2, battery: 370, video: 7, handling: 8 } },
    { id: "canon-r6-ii", name: "Canon EOS R6 Mark II", brand: "Canon", tags: ["Full Frame", "Photo"], descriptionKey: "cameraDescCanonR6", description: "Impressive autofocus and excellent all-round photo performance.", values: { price: 2299, weight: 670, resolution: 24.2, battery: 760, video: 9, handling: 9 } },
    { id: "sony-fx30", name: "Sony FX30", brand: "Sony", tags: ["APS-C", "Video"], descriptionKey: "cameraDescSonyFX30", description: "A compact cinema camera with creator-focused video tools.", values: { price: 1799, weight: 646, resolution: 26, battery: 570, video: 10, handling: 7 } },
    { id: "fujifilm-xs20", name: "Fujifilm X-S20", brand: "Fujifilm", tags: ["APS-C", "Travel"], descriptionKey: "cameraDescFujiXS20", description: "A travel-friendly camera with stabilization and long battery life.", values: { price: 1299, weight: 491, resolution: 26.1, battery: 750, video: 9, handling: 8 } },
    { id: "panasonic-s5-ii", name: "Panasonic Lumix S5 II", brand: "Panasonic", tags: ["Full Frame", "Video"], descriptionKey: "cameraDescPanasonicS5", description: "Effective stabilization and advanced video tools in a robust body.", values: { price: 1997, weight: 740, resolution: 24.2, battery: 370, video: 10, handling: 8 } },
    { id: "nikon-z50-ii", name: "Nikon Z50 II", brand: "Nikon", tags: ["APS-C", "Versatile"], descriptionKey: "cameraDescNikonZ50", description: "An approachable APS-C hybrid with next-generation autofocus.", values: { price: 909, weight: 550, resolution: 20.9, battery: 250, video: 8, handling: 8 } },
    { id: "sony-a6700", name: "Sony a6700", brand: "Sony", tags: ["APS-C", "Travel"], descriptionKey: "cameraDescSonya6700", description: "Small and powerful, pairing intelligent autofocus with 4K video.", values: { price: 1399, weight: 493, resolution: 26, battery: 570, video: 9, handling: 9 } }
  ];
  const profileRatings = {
    travel: { price: 3, weight: 5, resolution: 3, battery: 5, video: 4, handling: 4 },
    video: { price: 3, weight: 2, resolution: 3, battery: 3, video: 5, handling: 4 },
    resolution: { price: 2, weight: 2, resolution: 5, battery: 3, video: 3, handling: 4 },
    budget: { price: 5, weight: 3, resolution: 3, battery: 3, video: 2, handling: 3 }
  };
  const tagMessages = {
    "Full Frame": "tagFullFrame", Photo: "tagPhoto", Beginner: "tagBeginner",
    Video: "tagVideo", Travel: "tagTravel", Versatile: "tagVersatile",
    Hybrid: "tagHybrid", "APS-C": "tagApsc", Wildlife: "tagWildlife",
    "Micro Four Thirds": "tagMicroFourThirds"
  };
  const clone = value => JSON.parse(JSON.stringify(value));
  const $ = selector => document.querySelector(selector);
  const t = (key, replacements) => window.I18n.t(key, replacements);
  const escapeHtml = value => String(value == null ? "" : value).replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]));
  const makeId = prefix => prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  let state;
  let resultsData = null;
  let isCalculating = false;
  let requestSequence = 0;
  let selectedMethod = "topsis";
  let toastTimer;
  let cameraEntryMode = "library";
  const coreShareStorageKey = "focus-profile-core-share-v1";
  const savedIndividualCoreShare = localStorage.getItem(coreShareStorageKey);
  let individualCoreShare = savedIndividualCoreShare === null ? 0.6 : Number(savedIndividualCoreShare);
  if (!Number.isFinite(individualCoreShare) || individualCoreShare < 0 || individualCoreShare > 1) individualCoreShare = 0.6;

  function initialState() {
    const criteria = clone(criteriaDefaults);
    return { criteria, cameras: clone(camerasDefaults), pairwise: criteria.map(() => criteria.map(() => 1)) };
  }
  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return initialState();
      const parsed = JSON.parse(saved);
      if (!parsed || !Array.isArray(parsed.criteria) || !Array.isArray(parsed.cameras) ||
          !parsed.criteria.every(item => item && typeof item.id === "string" && typeof item.name === "string") ||
          !parsed.cameras.every(item => item && typeof item.id === "string" && item.values && typeof item.values === "object")) {
        throw new Error("Unrecognized saved-data format.");
      }
      if (!Array.isArray(parsed.pairwise) || parsed.pairwise.length !== parsed.criteria.length ||
          parsed.pairwise.some(row => !Array.isArray(row) || row.length !== parsed.criteria.length)) {
        parsed.pairwise = parsed.criteria.map(() => parsed.criteria.map(() => 1));
      }
      parsed.criteria.forEach(criterion => {
        if (!["min", "max"].includes(criterion.direction)) criterion.direction = "max";
        if (!Number.isFinite(Number(criterion.rating))) criterion.rating = 3;
      });
      parsed.cameras.forEach(camera => {
        parsed.criteria.forEach(criterion => {
          if (!Number.isFinite(Number(camera.values[criterion.id]))) camera.values[criterion.id] = 0;
        });
        if (!Array.isArray(camera.tags)) camera.tags = [];
        if (typeof camera.description !== "string") camera.description = "";
      });
      return parsed;
    } catch (error) {
      console.error("Could not load Focus data.", error);
      window.setTimeout(() => notify(t("dataInvalid")), 0);
      return initialState();
    }
  }
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Could not save Focus data.", error);
      notify(t("saveError"));
    }
    window.dispatchEvent(new CustomEvent("focus-catalogue-change"));
  }
  function notify(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 3000);
  }
  function formatNumber(value, maximumFractionDigits = 1) {
    return new Intl.NumberFormat(window.I18n.getLanguage() === "id" ? "id-ID" : "en-US", { maximumFractionDigits }).format(Number(value) || 0);
  }
  function formatValue(criterion, value, maximumFractionDigits) {
    const formatted = formatNumber(value, maximumFractionDigits);
    const unit = criterion.unit === "shots" ? t("unitShots") : criterion.unit;
    return criterion.unit === "$" ? "$" + formatted : formatted + (unit ? " " + unit : "");
  }
  function criterionBounds(criterion) {
    const values = state.cameras
      .map(camera => Number(camera.values[criterion.id]))
      .filter(Number.isFinite);
    if (!values.length) return { min: 1, max: 5, hasValues: false };
    return { min: Math.min(...values), max: Math.max(...values), hasValues: true };
  }
  function criterionPrecision(criterion) {
    return Math.min(4, Math.max(0, ...state.cameras.map(camera => {
      const value = Number(camera.values[criterion.id]);
      if (!Number.isFinite(value)) return 0;
      const decimalPart = String(value).split(".")[1];
      return decimalPart ? decimalPart.length : 0;
    })));
  }
  function targetToRating(target, criterion, bounds) {
    if (bounds.max === bounds.min) return Math.max(1, Math.min(5, Number(criterion.rating) || 3));
    const position = (target - bounds.min) / (bounds.max - bounds.min);
    const priority = criterion.direction === "min" ? 1 - position : position;
    return Math.max(1, Math.min(5, 1 + priority * 4));
  }
  function ratingToTarget(rating, criterion, bounds) {
    if (bounds.max === bounds.min) return bounds.min;
    const priority = (Math.max(1, Math.min(5, Number(rating) || 3)) - 1) / 4;
    const position = criterion.direction === "min" ? 1 - priority : priority;
    return bounds.min + position * (bounds.max - bounds.min);
  }
  function criterionName(criterion) {
    return criterion.nameKey ? t(criterion.nameKey) : criterion.name;
  }
  function cameraDescription(camera) {
    return camera.descriptionKey ? t(camera.descriptionKey) : camera.description || camera.brand;
  }
  function cameraTags(camera) {
    return camera.tags.map(tag => tagMessages[tag] ? t(tagMessages[tag]) : tag);
  }
  function canonicalTag(tag) {
    const message = Object.keys(tagMessages).find(key => t(tagMessages[key]) === tag);
    return message || tag;
  }
  function renderCameraValueFields(values) {
    $("#camera-value-fields").innerHTML = `<h3>${escapeHtml(t("valuesByCriterion"))}</h3>${state.criteria.map(criterion => `<label>${escapeHtml(criterionName(criterion))} (${escapeHtml(criterion.unit === "shots" ? t("unitShots") : criterion.unit || "")})<input name="value-${escapeHtml(criterion.id)}" type="number" step="any" required value="${values && values[criterion.id] != null ? escapeHtml(values[criterion.id]) : 0}"></label>`).join("")}`;
  }
  function renderCameraLibrary() {
    const search = $("#camera-library-search");
    if (!search) return;
    const query = search.value.trim().toLocaleLowerCase();
    const existingIds = new Set(state.cameras.map(camera => camera.id));
    const available = window.CameraLibrary.filter(camera => !existingIds.has(camera.id));
    const matches = available.filter(camera => [camera.name, camera.brand, ...camera.tags.map(tag => tagMessages[tag] ? t(tagMessages[tag]) : tag)]
      .join(" ").toLocaleLowerCase().includes(query));
    $("#camera-library-count").textContent = t("libraryAvailable", { count: matches.length });
    $("#camera-library-empty").hidden = matches.length > 0;
    $("#camera-library-list").innerHTML = matches.map(camera => `<button type="button" class="library-camera-option" role="option" aria-label="${escapeHtml(camera.name + ", " + camera.brand)}" data-library-id="${escapeHtml(camera.id)}">
      <span class="library-camera-main"><strong>${escapeHtml(camera.name)}</strong><small>${escapeHtml(camera.brand)} · ${camera.tags.map(tag => escapeHtml(tagMessages[tag] ? t(tagMessages[tag]) : tag)).join(" · ")}</small></span>
      <span class="library-camera-specs"><span><small>${escapeHtml(t("libraryPrice"))}</small><strong>$${escapeHtml(formatNumber(camera.values.price))}</strong></span><span><small>${escapeHtml(t("libraryResolution"))}</small><strong>${escapeHtml(formatNumber(camera.values.resolution))} Mpx</strong></span></span>
      <span class="library-camera-add" aria-hidden="true">＋</span>
    </button>`).join("");
    $("#camera-library-list").querySelectorAll("[data-library-id]").forEach(button => {
      button.addEventListener("click", () => selectLibraryCamera(button.dataset.libraryId));
    });
  }
  function clearCameraDetails() {
    const form = $("#camera-form");
    form.elements.name.value = "";
    form.elements.brand.value = "";
    form.elements.tags.value = "";
    form.elements.description.value = "";
    form.elements.libraryId.value = "";
    renderCameraValueFields(null);
  }
  function showCameraEntryMode(mode) {
    cameraEntryMode = mode;
    $("#camera-entry-tabs").hidden = Boolean($("#camera-form").elements.cameraId.value);
    $("#camera-entry-tabs").querySelectorAll("[data-camera-entry]").forEach(button => {
      const active = button.dataset.cameraEntry === mode;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    $("#camera-library-browser").hidden = mode !== "library";
    $("#camera-selected-summary").hidden = true;
    $("#camera-details-panel").hidden = mode !== "manual" && !$("#camera-form").elements.cameraId.value;
    $("#camera-details-source").textContent = mode === "manual" ? t("manualCameraDetails") : t("cameraDetails");
    $("#camera-library-back").hidden = mode !== "library" || Boolean($("#camera-form").elements.cameraId.value);
    if (mode === "manual" && !$("#camera-form").elements.cameraId.value) {
      clearCameraDetails();
      $("#camera-form").elements.name.focus();
    }
    if (mode === "library") {
      clearCameraDetails();
      renderCameraLibrary();
    }
  }
  function selectLibraryCamera(cameraId) {
    const camera = window.CameraLibrary.find(item => item.id === cameraId);
    if (!camera || state.cameras.some(item => item.id === camera.id)) {
      notify(t("cameraAlreadyExists"));
      renderCameraLibrary();
      return;
    }
    const values = {};
    state.criteria.forEach(criterion => {
      if (camera.values[criterion.id] != null) values[criterion.id] = camera.values[criterion.id];
      else {
        const existingValues = state.cameras.map(item => Number(item.values[criterion.id])).filter(Number.isFinite);
        values[criterion.id] = existingValues.length
          ? existingValues.reduce((sum, value) => sum + value, 0) / existingValues.length
          : 0;
      }
    });
    const form = $("#camera-form");
    form.elements.libraryId.value = camera.id;
    form.elements.name.value = camera.name;
    form.elements.brand.value = camera.brand;
    form.elements.tags.value = cameraTags(camera).join(", ");
    form.elements.description.value = "";
    renderCameraValueFields(values);
    $("#camera-library-browser").hidden = true;
    $("#camera-library-back").hidden = false;
    renderSelectedCameraSummary(camera);
    $("#camera-details-source").textContent = t("libraryCameraDetails");
    $("#camera-details-panel").hidden = false;
    $("#camera-form").elements.name.focus();
  }
  function renderSelectedCameraSummary(camera) {
    $("#camera-selected-summary").hidden = false;
    $("#camera-selected-summary").innerHTML = `<strong>${escapeHtml(camera.name)}</strong><span>${escapeHtml(camera.brand)} · ${camera.tags.map(tag => escapeHtml(tagMessages[tag] ? t(tagMessages[tag]) : tag)).join(" · ")}</span><small>${escapeHtml(t("librarySelectedSummary", { price: formatValue({ unit: "$" }, camera.values.price), weight: formatValue({ unit: "g" }, camera.values.weight), resolution: formatValue({ unit: "Mpx" }, camera.values.resolution) }))}</small>`;
  }
  function countLabel(count, singularKey, pluralKey) {
    return count + " " + t(count === 1 ? singularKey : pluralKey);
  }
  function refreshCalculation() {
    const sequence = ++requestSequence;
    isCalculating = true;
    renderResults();
    fetch("/api/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cameras: state.cameras,
        criteria: state.criteria,
        pairwise: state.pairwise,
        core_share: individualCoreShare
      })
    }).then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "HTTP " + response.status);
      if (sequence !== requestSequence) return;
      resultsData = data;
      isCalculating = false;
      renderSliders();
      renderResults();
      renderMatrix();
    }).catch(error => {
      if (sequence !== requestSequence) return;
      console.error("Recommendation calculation failed.", error);
      isCalculating = false;
      resultsData = null;
      renderResults();
      const message = error instanceof TypeError ? t("serverError") : t("serverErrorDetail", { error: error.message });
      notify(message);
      renderMatrix();
    });
  }
  function renderSliders() {
    const weights = resultsData ? resultsData.weights : [];
    $("#criteria-sliders").innerHTML = state.criteria.map((criterion, index) => {
      const rating = Math.max(1, Math.min(5, Number(criterion.rating) || 3));
      const bounds = criterionBounds(criterion);
      const hasTargetRange = bounds.hasValues && bounds.max > bounds.min;
      const rawTarget = hasTargetRange ? ratingToTarget(rating, criterion, bounds) : rating;
      const prompt = t(criterion.direction === "min" ? "targetMinPrompt" : "targetMaxPrompt", {
        criterion: criterionName(criterion).toLowerCase()
      });
      const weightText = weights[index] == null ? "—" : Math.round(weights[index] * 100) + "%";
      const range = bounds.max - bounds.min;
      const decimals = criterionPrecision(criterion);
      const step = decimals ? Math.pow(10, -decimals) : 1;
      const target = hasTargetRange
        ? Number(Math.min(bounds.max, bounds.min + Math.round((rawTarget - bounds.min) / step) * step).toFixed(decimals))
        : rating;
      const targetText = formatValue(criterion, target, decimals);
      const fill = hasTargetRange ? ((target - bounds.min) / range) * 100 : ((rating - 1) / 4) * 100;
      const min = hasTargetRange ? bounds.min : 1;
      const max = hasTargetRange ? bounds.max : 5;
      const value = hasTargetRange ? target : rating;
      return `<label class="criterion-slider" for="rating-${escapeHtml(criterion.id)}">
        <span class="criterion-slider-head"><span>${escapeHtml(prompt)}<span class="criterion-slider-sub" id="priority-value-${escapeHtml(criterion.id)}"> · ${escapeHtml(t("priorityLabel", { rating: rating.toFixed(1) }))}${hasTargetRange ? "" : " · " + escapeHtml(t("noTargetRange"))}</span></span><span class="criterion-value" id="rating-value-${escapeHtml(criterion.id)}">${escapeHtml(hasTargetRange ? targetText : rating.toFixed(1) + "/5")} <span class="weight-value">· ${weightText}</span></span></span>
        <span class="slider-line"><span>${escapeHtml(hasTargetRange ? formatValue(criterion, bounds.min, decimals) : "1")}</span><input id="rating-${escapeHtml(criterion.id)}" data-criterion="${escapeHtml(criterion.id)}" type="range" min="${min}" max="${max}" step="${hasTargetRange ? step : 1}" value="${value}" aria-label="${escapeHtml(t(hasTargetRange ? "targetValueAria" : "ratingAria", { criterion: criterionName(criterion) }))}" style="--range-fill:${fill}%"><span>${escapeHtml(hasTargetRange ? formatValue(criterion, bounds.max, decimals) : "5")}</span></span>
      </label>`;
    }).join("");
    $("#criteria-sliders").querySelectorAll('input[type="range"]').forEach(input => input.addEventListener("input", () => {
      const criterion = state.criteria.find(item => item.id === input.dataset.criterion);
      if (!criterion) return;
      const bounds = criterionBounds(criterion);
      const hasTargetRange = bounds.hasValues && bounds.max > bounds.min;
      criterion.rating = hasTargetRange
        ? targetToRating(Number(input.value), criterion, bounds)
        : Number(input.value);
      const index = state.criteria.indexOf(criterion);
      const weightText = resultsData && resultsData.weights[index] != null
        ? Math.round(resultsData.weights[index] * 100) + "%"
        : "—";
      const ratingValue = document.getElementById(`rating-value-${criterion.id}`);
      const priorityValue = document.getElementById(`priority-value-${criterion.id}`);
      const decimals = hasTargetRange ? criterionPrecision(criterion) : 1;
      if (ratingValue) ratingValue.innerHTML = `${escapeHtml(hasTargetRange ? formatValue(criterion, input.value, decimals) : criterion.rating.toFixed(1) + "/5")} <span class="weight-value">· ${escapeHtml(weightText)}</span>`;
      if (priorityValue) priorityValue.textContent = ` · ${t("priorityLabel", { rating: criterion.rating.toFixed(1) })}${hasTargetRange ? "" : " · " + t("noTargetRange")}`;
      input.style.setProperty("--range-fill", `${hasTargetRange ? ((Number(input.value) - bounds.min) / (bounds.max - bounds.min)) * 100 : ((criterion.rating - 1) / 4) * 100}%`);
      document.querySelectorAll(".profile-chip").forEach(button => button.classList.remove("selected"));
      refreshCalculation();
    }));
  }
  function strengthsFor(camera) {
    if (!state.criteria.length || !resultsData) return t("noCriteria");
    const weights = resultsData.weights;
    const important = state.criteria.map((criterion, index) => ({ criterion, weight: weights[index] }))
      .sort((a, b) => b.weight - a.weight).slice(0, 3);
    const strengths = [];
    const considerations = [];
    important.forEach(({ criterion }) => {
      const values = state.cameras.map(item => Number(item.values[criterion.id]) || 0);
      const current = Number(camera.values[criterion.id]) || 0;
      const best = criterion.direction === "min" ? Math.min(...values) : Math.max(...values);
      const worst = criterion.direction === "min" ? Math.max(...values) : Math.min(...values);
      if (current === best || (best !== worst && Math.abs(current - best) / Math.abs(best - worst) <= 0.25)) strengths.push(criterionName(criterion).toLowerCase());
      if (current === worst || (best !== worst && Math.abs(current - worst) / Math.abs(best - worst) <= 0.25)) considerations.push(criterionName(criterion).toLowerCase());
    });
    const parts = [];
    if (strengths.length) parts.push("<strong>" + escapeHtml(t("strengths")) + "</strong> " + escapeHtml(strengths.join(", ")));
    if (considerations.length) parts.push("<strong>" + escapeHtml(t("consider")) + "</strong> " + escapeHtml(considerations.join(", ")));
    if (!parts.length) parts.push(escapeHtml(t("balanced")));
    return parts.join(" &nbsp;·&nbsp; ");
  }
  function renderResults() {
    const profileById = new Map((resultsData && resultsData.profile_rankings || []).map(result => [result.camera.id, result]));
    const all = resultsData ? resultsData.rankings.map(result => {
      const profile = profileById.get(result.camera.id);
      return { ...result, profile_score: profile ? profile.score : 0, profile_detail: profile };
    }) : [];
    const methodScore = result => selectedMethod === "profile" ? result.profile_score : result[selectedMethod];
    const barScore = result => selectedMethod === "profile"
      ? Math.max(0, Math.min(1, (result.profile_score - 1) / 4))
      : result[selectedMethod];
    const displayScore = result => selectedMethod === "profile"
      ? Number(result.profile_score).toFixed(2)
      : String(Math.round(result[selectedMethod] * 100));
    const results = [...all].sort((a, b) => methodScore(b) - methodScore(a));
    $("#results-count").textContent = countLabel(state.cameras.length, "analyzedCamera", "analyzedCameras");
    [["saw", "#method-saw"], ["topsis", "#method-topsis"], ["profile", "#method-profile"]].forEach(([method, selector]) => {
      $(selector).classList.toggle("active", selectedMethod === method);
      $(selector).setAttribute("aria-pressed", String(selectedMethod === method));
    });
    if (isCalculating) {
      $("#top-pick").innerHTML = `<div class="empty-state">${escapeHtml(t("calculating"))}</div>`;
      $("#ranking-list").innerHTML = "";
      $("#method-winner-comparison").innerHTML = "";
      return;
    }
    if (!resultsData) {
      $("#top-pick").innerHTML = `<div class="empty-state">${escapeHtml(t("serverError"))}</div>`;
      $("#ranking-list").innerHTML = "";
      $("#method-winner-comparison").innerHTML = "";
      $("#individual-math-details").innerHTML = "";
      $("#assistant-individual-content").innerHTML = `<p>${escapeHtml(t("assistantNoResults"))}</p>`;
      return;
    }
    if (!results.length) {
      $("#top-pick").innerHTML = `<div class="empty-state">${escapeHtml(t("noCamerasResults"))}</div>`;
      $("#ranking-list").innerHTML = "";
      $("#method-winner-comparison").innerHTML = "";
      return;
    }
    const winner = results[0];
    const profileSelected = selectedMethod === "profile";
    const score = profileSelected
      ? Math.max(0, Math.min(100, winner.profile_score * 20))
      : Math.round(winner[selectedMethod] * 100);
    const tags = winner.camera.tags.length ? cameraTags(winner.camera) : [winner.camera.brand];
    const currentMethodLabel = t(selectedMethod === "profile" ? "methodProfile" : selectedMethod === "saw" ? "methodAhpButton" : "methodTopsisButton");
    $("#top-pick").innerHTML = `<article class="top-pick">
      <div class="camera-art"><img class="featured-camera-image" src="assets/camera-detail.jpg" alt="" loading="lazy"><span class="pick-number">FOCUS / 01</span><span class="camera-image-credit" data-i18n="cameraImageLabel">${escapeHtml(t("cameraImageLabel"))}</span></div>
      <div class="pick-detail"><span class="pick-badge"><span>✦</span> ${escapeHtml(t("bestPick"))}</span><h3>${escapeHtml(winner.camera.name)}</h3><p>${escapeHtml(cameraDescription(winner.camera))}</p><div class="pick-tags">${tags.slice(0, 3).map(tag => `<span>${escapeHtml(tag)}</span>`).join("")}</div></div>
      <div class="pick-score"><div class="score-ring" style="--score-angle:${score * 3.6}deg"><strong>${profileSelected ? escapeHtml(winner.profile_score.toFixed(1)) : score}</strong><small>${profileSelected ? "/5" : "/100"}</small></div><span class="score-caption">${escapeHtml(t("scoreMatch"))}<br>${escapeHtml(currentMethodLabel)}</span></div>
    </article>`;
    const methods = ["topsis", "saw", "profile"];
    const methodWinners = methods.map(method => {
      const result = [...all].sort((a, b) => (method === "profile" ? b.profile_score - a.profile_score : b[method] - a[method]))[0];
      return { method, result };
    });
    const differentWinners = new Set(methodWinners.map(item => item.result.camera.id)).size > 1;
    $("#method-winner-comparison").innerHTML = `<div class="method-winner-heading"><strong>${escapeHtml(t("methodWinnersTitle"))}</strong><span>${escapeHtml(t(differentWinners ? "methodWinnersDiffer" : "methodWinnersAgree"))}</span></div><div class="method-winner-grid">${methodWinners.map(({ method, result }) => `<article class="method-winner-tile${result.camera.id === winner.camera.id ? " selected" : ""}"><span>${escapeHtml(t(method === "profile" ? "methodProfile" : method === "saw" ? "methodAhpButton" : "methodTopsisButton"))}</span><strong>${escapeHtml(result.camera.name)}</strong><small>${method === "profile" ? result.profile_score.toFixed(2) + "/5" : Math.round(result[method] * 100) + "/100"}</small></article>`).join("")}</div>`;
    $("#ranking-list").innerHTML = results.map((result, index) => {
      const tags = result.camera.tags.length ? cameraTags(result.camera) : [result.camera.brand];
      const bars = [
        ["AHP + SAW", result.saw, "saw"],
        ["TOPSIS", result.topsis, "topsis"],
        ["PROFILE", Math.max(0, Math.min(1, (result.profile_score - 1) / 4)), "profile"]
      ];
      return `<article class="ranking-row" tabindex="0" role="button" aria-expanded="false" aria-label="${escapeHtml(result.camera.name)}">
        <span class="rank-number">${String(index + 1).padStart(2, "0")}</span>
        <span class="rank-name"><strong>${escapeHtml(result.camera.name)}</strong><small>${escapeHtml(result.camera.brand)}</small></span>
        <span class="rank-bars">${bars.map(([label, value, className]) => `<span class="rank-bar-line"><span class="rank-bar-label">${label}</span><span class="rank-bar-track"><span class="rank-bar-fill ${className}" style="display:block;width:${Math.round(value * 100)}%"></span></span></span>`).join("")}</span>
        <span class="rank-score">${escapeHtml(displayScore(result))}<small>${escapeHtml(t("selectedMethod"))}</small></span>
        <span class="rank-tags">${tags.slice(0, 2).map(tag => `<span class="rank-tag">${escapeHtml(tag)}</span>`).join("")}</span><span class="rank-expand">⌄</span>
        <span class="rank-insight">${strengthsFor(result.camera)}</span>
      </article>`;
    }).join("");
    $("#ranking-list").querySelectorAll(".ranking-row").forEach(row => {
      const toggle = () => {
        row.classList.toggle("expanded");
        row.setAttribute("aria-expanded", String(row.classList.contains("expanded")));
      };
      row.addEventListener("click", toggle);
      row.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggle();
        }
      });
    });
    if (window.FocusMathUI) window.FocusMathUI.renderIndividual(resultsData.details);
    if (window.FocusAssistant) window.FocusAssistant.setExplanation("individual", resultsData, { criteria: state.criteria, cameras: state.cameras }, selectedMethod, false);
  }
  function renderCatalogue() {
    $("#nav-count").textContent = state.cameras.length;
    $("#catalogue-count").textContent = countLabel(state.cameras.length, "catalogLabel", "catalogLabelPlural");
    $("#criteria-count").textContent = countLabel(state.criteria.length, "criterionLabel", "criterionLabelPlural");
    $("#catalogue-head").innerHTML = `<tr><th>${escapeHtml(t("model"))}</th><th>${escapeHtml(t("tags"))}</th>${state.criteria.map(criterion => `<th>${escapeHtml(criterionName(criterion).toUpperCase())}<span class="table-direction">${criterion.direction === "min" ? "↓ " + escapeHtml(t("min")) : "↑ " + escapeHtml(t("max"))}</span><span class="table-actions"><button class="table-action" data-criterion-edit="${escapeHtml(criterion.id)}" aria-label="${escapeHtml(t("edit"))} ${escapeHtml(criterionName(criterion))}">✎</button><button class="table-action danger" data-criterion-delete="${escapeHtml(criterion.id)}" aria-label="${escapeHtml(t("delete"))} ${escapeHtml(criterionName(criterion))}">×</button></span></th>`).join("")}<th>${escapeHtml(t("actions"))}</th></tr>`;
    $("#catalogue-body").innerHTML = state.cameras.map(camera => `<tr><td class="model-cell"><strong>${escapeHtml(camera.name)}</strong><span>${escapeHtml(camera.brand)}${camera.description ? " · " + escapeHtml(cameraDescription(camera)) : ""}</span></td><td>${cameraTags(camera).slice(0, 2).map(tag => `<span class="table-tag">${escapeHtml(tag)}</span>`).join(" ")}</td>${state.criteria.map(criterion => `<td>${escapeHtml(formatValue(criterion, camera.values[criterion.id]))}</td>`).join("")}<td><span class="table-actions"><button class="table-action" data-action="edit-camera" data-id="${escapeHtml(camera.id)}">${escapeHtml(t("edit"))}</button><button class="table-action danger" data-action="delete-camera" data-id="${escapeHtml(camera.id)}" aria-label="${escapeHtml(t("delete"))} ${escapeHtml(camera.name)}">×</button></span></td></tr>`).join("");
    $("#empty-catalogue").hidden = state.cameras.length > 0;
    $("#catalogue-body").querySelectorAll("[data-action]").forEach(button => button.addEventListener("click", () => {
      const camera = state.cameras.find(item => item.id === button.dataset.id);
      if (!camera) return;
      if (button.dataset.action === "edit-camera") openCameraDialog(camera);
      else if (window.confirm(t("deleteCameraConfirm", { name: camera.name }))) {
        state.cameras = state.cameras.filter(item => item.id !== camera.id);
        saveState();
        renderCatalogue();
        refreshCalculation();
        notify(t("cameraDeleted"));
      }
    }));
    $("#catalogue-head").querySelectorAll("[data-criterion-edit]").forEach(button => button.addEventListener("click", () => {
      const criterion = state.criteria.find(item => item.id === button.dataset.criterionEdit);
      if (criterion) openCriterionDialog(criterion);
    }));
    $("#catalogue-head").querySelectorAll("[data-criterion-delete]").forEach(button => button.addEventListener("click", () => deleteCriterion(button.dataset.criterionDelete)));
  }
  function renderMatrix() {
    const criteria = state.criteria;
    const matrix = state.pairwise;
    if (!criteria.length) {
      $("#pairwise-matrix").innerHTML = `<p class="empty-state">${escapeHtml(t("noCriteriaMatrix"))}</p>`;
      $("#consistency-card").innerHTML = `<h3>${escapeHtml(t("consistency"))}</h3><p class="cr-caption">${escapeHtml(t("noCriteriaConsistency"))}</p>`;
      return;
    }
    const values = [1 / 9, 1 / 8, 1 / 7, 1 / 6, 1 / 5, 1 / 4, 1 / 3, 1 / 2, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const label = value => value < 1 ? "1/" + Math.round(1 / value) : String(value);
    $("#pairwise-matrix").innerHTML = `<table class="pairwise-table"><thead><tr><th>${escapeHtml(t("criterionName"))}</th>${criteria.map(criterion => `<th title="${escapeHtml(criterionName(criterion))}">${escapeHtml(criterionName(criterion).length > 13 ? criterionName(criterion).slice(0, 12) + "…" : criterionName(criterion))}</th>`).join("")}</tr></thead><tbody>${criteria.map((criterion, row) => `<tr><td>${escapeHtml(criterionName(criterion))}</td>${criteria.map((columnCriterion, column) => {
      if (row === column) return '<td class="pairwise-diagonal">1</td>';
      if (row > column) return `<td class="pairwise-reciprocal" aria-label="${escapeHtml(t("reciprocal"))}">${label(matrix[row][column])}</td>`;
      return `<td><select class="pairwise-input" data-row="${row}" data-column="${column}" aria-label="${escapeHtml(t("compare", { a: criterionName(criterion), b: criterionName(columnCriterion) }))}">${values.map(value => `<option value="${value}" ${Math.abs(matrix[row][column] - value) < 1e-8 ? "selected" : ""}>${label(value)}</option>`).join("")}</select></td>`;
    }).join("")}</tr>`).join("")}</tbody></table>`;
    $("#pairwise-matrix").querySelectorAll(".pairwise-input").forEach(input => input.addEventListener("change", () => {
      const row = Number(input.dataset.row);
      const column = Number(input.dataset.column);
      const value = Number(input.value);
      state.pairwise[row][column] = value;
      state.pairwise[column][row] = 1 / value;
      saveState();
      refreshCalculation();
    }));
    if (!resultsData) {
      $("#consistency-card").innerHTML = `<h3>${escapeHtml(t("consistency"))}</h3><p class="cr-caption">${escapeHtml(t("calculating"))}</p>`;
      return;
    }
    const ratio = resultsData.consistency_ratio;
    const warning = ratio >= 0.1;
    $("#consistency-card").classList.toggle("warning", warning);
    $("#consistency-card").innerHTML = `<h3>${escapeHtml(t("consistency"))}</h3><div class="cr-value" style="color:${warning ? "#a17032" : "#477a53"}">${ratio.toFixed(3)}</div><p class="cr-caption">${escapeHtml(t("consistencyCaption"))}</p><div class="cr-status"><span>${warning ? "⚠" : "✓"}</span><span>${escapeHtml(t(warning ? "inconsistent" : "consistent"))}</span></div><div class="cr-weights">${criteria.map((criterion, index) => `<div class="cr-weight"><span>${escapeHtml(criterionName(criterion))}</span><strong>${Math.round(resultsData.pairwise_weights[index] * 100)}%</strong></div>`).join("")}</div>`;
  }
  function renderAll() {
    renderSliders();
    renderCatalogue();
    renderResults();
    renderMatrix();
  }
  function openCameraDialog(camera) {
    const form = $("#camera-form");
    form.reset();
    form.elements.cameraId.value = camera ? camera.id : "";
    form.elements.libraryId.value = "";
    $("#camera-dialog-title").textContent = t(camera ? "editCameraTitle" : "addCameraTitle");
    $("#camera-submit-label").dataset.i18n = camera ? "saveChanges" : "addToCatalog";
    $("#camera-submit-label").textContent = t(camera ? "saveChanges" : "addToCatalog");
    form.elements.name.value = camera ? camera.name : "";
    form.elements.brand.value = camera ? camera.brand : "";
    form.elements.tags.value = camera ? cameraTags(camera).join(", ") : "";
    form.elements.description.value = camera ? cameraDescription(camera) : "";
    renderCameraValueFields(camera ? camera.values : null);
    $("#camera-entry-tabs").hidden = Boolean(camera);
    $("#camera-library-back").hidden = true;
    $("#camera-details-source").textContent = t("manualCameraDetails");
    $("#camera-details-panel").hidden = !camera;
    $("#camera-selected-summary").hidden = true;
    $("#camera-library-browser").hidden = Boolean(camera);
    if (!camera) {
      $("#camera-library-search").value = "";
      cameraEntryMode = "library";
      $("#camera-entry-tabs").querySelectorAll("[data-camera-entry]").forEach(button => {
        const active = button.dataset.cameraEntry === "library";
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
      });
      renderCameraLibrary();
    }
    $("#camera-dialog").showModal();
  }
  function openCriterionDialog(criterion) {
    const form = $("#criterion-form");
    form.reset();
    form.elements.criterionId.value = criterion ? criterion.id : "";
    $("#criterion-dialog-title").textContent = t(criterion ? "editCriterionTitle" : "addCriterionTitle");
    form.elements.name.value = criterion ? criterion.name : "";
    form.elements.unit.value = criterion ? criterion.unit || "" : "";
    form.elements.direction.value = criterion ? criterion.direction : "max";
    form.elements.defaultValue.value = criterion && state.cameras[0] ? state.cameras[0].values[criterion.id] || 0 : 0;
    $("#criterion-dialog").showModal();
  }
  function deleteCriterion(criterionId) {
    const criterion = state.criteria.find(item => item.id === criterionId);
    if (!criterion) return;
    if (state.criteria.length <= 1) {
      notify(t("keepCriterion"));
      return;
    }
    if (!window.confirm(t("deleteCriterionConfirm", { name: criterionName(criterion) }))) return;
    const index = state.criteria.findIndex(item => item.id === criterionId);
    state.criteria.splice(index, 1);
    state.cameras.forEach(camera => { delete camera.values[criterionId]; });
    state.pairwise.splice(index, 1);
    state.pairwise.forEach(row => row.splice(index, 1));
    saveState();
    renderAll();
    refreshCalculation();
    notify(t("criterionDeleted"));
  }

  state = loadState();
  function applyProfile(button) {
    const ratings = profileRatings[button.dataset.profile] || {};
    state.criteria.forEach(criterion => { criterion.rating = ratings[criterion.id] || 3; });
    document.querySelectorAll(".profile-chip").forEach(chip => chip.classList.toggle("selected", chip.dataset.profile === button.dataset.profile));
    document.querySelectorAll(".inspiration-card").forEach(card => card.classList.toggle("selected", card.dataset.profile === button.dataset.profile));
    renderSliders();
    refreshCalculation();
  }
  document.querySelectorAll(".profile-chip,.inspiration-card").forEach(button => button.addEventListener("click", () => applyProfile(button)));
  document.querySelectorAll(".method-option").forEach(button => button.addEventListener("click", () => {
    selectedMethod = button.dataset.method;
    renderResults();
  }));
  $("#individual-core-share").value = String(individualCoreShare);
  $("#individual-core-share").addEventListener("change", event => {
    individualCoreShare = Number(event.target.value);
    try {
      localStorage.setItem(coreShareStorageKey, String(individualCoreShare));
    } catch (error) {
      console.error("Could not save Profile Matching factor weights.", error);
      notify(t("saveError"));
    }
    refreshCalculation();
  });
  $("#calculate-button").addEventListener("click", () => {
    refreshCalculation();
    $("#results").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#expert-toggle").addEventListener("click", () => {
    const panel = $("#expert-panel");
    const isOpen = panel.hidden;
    panel.hidden = !isOpen;
    $("#expert-toggle").setAttribute("aria-expanded", String(isOpen));
    if (isOpen) panel.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#language-select").addEventListener("change", event => window.I18n.setLanguage(event.target.value));
  $("#camera-entry-tabs").querySelectorAll("[data-camera-entry]").forEach(button => button.addEventListener("click", () => {
    showCameraEntryMode(button.dataset.cameraEntry);
  }));
  $("#camera-library-search").addEventListener("input", renderCameraLibrary);
  $("#camera-library-back").addEventListener("click", () => showCameraEntryMode("library"));
  $("#add-camera-open").addEventListener("click", () => openCameraDialog(null));
  $("#add-criterion-open").addEventListener("click", () => openCriterionDialog(null));
  $("#reset-data").addEventListener("click", () => {
    if (!window.confirm(t("confirmReset"))) return;
    state = initialState();
    resultsData = null;
    saveState();
    document.querySelectorAll(".profile-chip").forEach(button => button.classList.remove("selected"));
    renderAll();
    refreshCalculation();
    notify(t("dataReset"));
  });
  document.querySelectorAll(".close-dialog,.cancel-dialog").forEach(button => button.addEventListener("click", () => button.closest("dialog").close()));
  $("#camera-form").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    const cameraId = form.elements.cameraId.value;
    const values = {};
    state.criteria.forEach(criterion => { values[criterion.id] = Number(form.elements["value-" + criterion.id].value); });
    const libraryId = form.elements.libraryId.value;
    const existingCamera = state.cameras.find(item => item.id === cameraId);
    const camera = {
      id: cameraId || libraryId || makeId("camera"),
      name: form.elements.name.value.trim(),
      brand: form.elements.brand.value.trim(),
      tags: form.elements.tags.value.split(",").map(tag => canonicalTag(tag.trim())).filter(Boolean),
      description: form.elements.description.value.trim(),
      values
    };
    if (existingCamera && existingCamera.descriptionKey && camera.description === cameraDescription(existingCamera)) camera.descriptionKey = existingCamera.descriptionKey;
    if (existingCamera && existingCamera.nameKey) camera.nameKey = existingCamera.nameKey;
    if (libraryId && state.cameras.some(item => item.id === libraryId)) {
      notify(t("cameraAlreadyAdded"));
      return;
    }
    const existingIndex = state.cameras.findIndex(item => item.id === cameraId);
    if (existingIndex >= 0) state.cameras[existingIndex] = camera;
    else state.cameras.push(camera);
    saveState();
    $("#camera-dialog").close();
    renderCatalogue();
    refreshCalculation();
    notify(t(existingIndex >= 0 ? "cameraUpdated" : libraryId ? "cameraAddedFromLibrary" : "cameraAdded"));
  });
  $("#criterion-form").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    const criterionId = form.elements.criterionId.value;
    const existing = state.criteria.find(item => item.id === criterionId);
    const criterion = {
      id: criterionId || makeId("criterion"),
      name: form.elements.name.value.trim(),
      unit: form.elements.unit.value.trim(),
      direction: form.elements.direction.value,
      rating: existing ? existing.rating : 3
    };
    const defaultValue = Number(form.elements.defaultValue.value);
    if (existing) {
      Object.assign(existing, criterion);
      delete existing.nameKey;
      state.cameras.forEach(camera => {
        if (!Number.isFinite(Number(camera.values[criterion.id]))) camera.values[criterion.id] = defaultValue;
      });
    } else {
      state.criteria.push(criterion);
      state.cameras.forEach(camera => { camera.values[criterion.id] = defaultValue; });
      state.pairwise.forEach(row => row.push(1));
      state.pairwise.push(state.criteria.map(() => 1));
    }
    saveState();
    $("#criterion-dialog").close();
    renderAll();
    refreshCalculation();
    notify(t(existing ? "criterionUpdated" : "criterionAdded"));
  });
  document.querySelectorAll("[data-nav]").forEach(link => link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item => item.classList.toggle("active", item === link));
  }));
  window.addEventListener("focus-language-change", () => {
    renderAll();
    if (!$("#camera-dialog").open) return;
    renderCameraLibrary();
    const selectedCamera = window.CameraLibrary.find(camera => camera.id === $("#camera-form").elements.libraryId.value);
    if (selectedCamera && !$("#camera-selected-summary").hidden) renderSelectedCameraSummary(selectedCamera);
    if ($("#camera-details-panel").hidden === false && !$("#camera-form").elements.cameraId.value) {
      $("#camera-details-source").textContent = t(cameraEntryMode === "manual" ? "manualCameraDetails" : "libraryCameraDetails");
    }
    $("#camera-dialog-title").textContent = t($("#camera-form").elements.cameraId.value ? "editCameraTitle" : "addCameraTitle");
    const isEditing = Boolean($("#camera-form").elements.cameraId.value);
    $("#camera-submit-label").dataset.i18n = isEditing ? "saveChanges" : "addToCatalog";
    $("#camera-submit-label").textContent = t(isEditing ? "saveChanges" : "addToCatalog");
  });
  window.addEventListener("DOMContentLoaded", () => {
    const selected = $("#language-select");
    selected.value = window.I18n.getLanguage();
  });

  window.FocusApp = {
    getCatalog: () => ({ criteria: clone(state.criteria), cameras: clone(state.cameras) }),
    getPairwise: () => clone(state.pairwise),
    criterionName,
    formatValue,
    formatNumber,
    notify
  };
  renderAll();
  refreshCalculation();
})();

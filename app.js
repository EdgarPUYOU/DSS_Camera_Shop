(function () {
  const STORAGE_KEY = "focus-camera-dss-v1";
  const criteriaDefaults = [
    { id: "price", name: "Prix du boîtier", unit: "$", direction: "min", rating: 3, profile: "budget" },
    { id: "weight", name: "Poids avec batterie", unit: "g", direction: "min", rating: 3, profile: "travel" },
    { id: "resolution", name: "Résolution du capteur", unit: "Mpx", direction: "max", rating: 3, profile: "resolution" },
    { id: "battery", name: "Autonomie batterie CIPA", unit: "tirs", direction: "max", rating: 3, profile: "travel" },
    { id: "video", name: "Capacités vidéo", unit: "/10", direction: "max", rating: 3, profile: "video" },
    { id: "handling", name: "Autofocus & Ergonomie", unit: "/10", direction: "max", rating: 3, profile: "handling" }
  ];

  const camerasDefaults = [
    { id: "sony-a7-iv", name: "Sony Alpha a7 IV", brand: "Sony", tags: ["Plein Format", "Hybride"], description: "Le polyvalent plein format, aussi à l'aise en photo qu'en vidéo.", values: { price: 2498, weight: 658, resolution: 33, battery: 580, video: 9, handling: 9 } },
    { id: "nikon-z6-iii", name: "Nikon Z6 III", brand: "Nikon", tags: ["Plein Format", "Hybride"], description: "Un hybride réactif pensé pour suivre l'action et créer en vidéo.", values: { price: 2497, weight: 760, resolution: 24.5, battery: 410, video: 10, handling: 9 } },
    { id: "fujifilm-xt5", name: "Fujifilm X-T5", brand: "Fujifilm", tags: ["APS-C", "Photo"], description: "Compact et détaillé, avec un capteur haute résolution et un style rétro.", values: { price: 1699, weight: 557, resolution: 40, battery: 580, video: 8, handling: 8 } },
    { id: "canon-r50", name: "Canon EOS R50", brand: "Canon", tags: ["APS-C", "Débutant"], description: "Léger, accessible et simple à prendre en main pour progresser.", values: { price: 679, weight: 375, resolution: 24.2, battery: 370, video: 7, handling: 8 } },
    { id: "canon-r6-ii", name: "Canon EOS R6 Mark II", brand: "Canon", tags: ["Plein Format", "Photo"], description: "Un autofocus impressionnant et une excellente polyvalence photo.", values: { price: 2299, weight: 670, resolution: 24.2, battery: 760, video: 9, handling: 9 } },
    { id: "sony-fx30", name: "Sony FX30", brand: "Sony", tags: ["APS-C", "Vidéo"], description: "Un outil cinéma compact et complet pour les créateurs vidéo.", values: { price: 1799, weight: 646, resolution: 26, battery: 570, video: 10, handling: 7 } },
    { id: "fujifilm-xs20", name: "Fujifilm X-S20", brand: "Fujifilm", tags: ["APS-C", "Voyage"], description: "Un compagnon de voyage avec stabilisation et grande autonomie.", values: { price: 1299, weight: 491, resolution: 26.1, battery: 750, video: 9, handling: 8 } },
    { id: "panasonic-s5-ii", name: "Panasonic Lumix S5 II", brand: "Panasonic", tags: ["Plein Format", "Vidéo"], description: "Stabilisation efficace et outils vidéo avancés dans un boîtier robuste.", values: { price: 1997, weight: 740, resolution: 24.2, battery: 370, video: 10, handling: 8 } },
    { id: "nikon-z50-ii", name: "Nikon Z50 II", brand: "Nikon", tags: ["APS-C", "Polyvalent"], description: "Un hybride APS-C accessible avec un autofocus de nouvelle génération.", values: { price: 909, weight: 550, resolution: 20.9, battery: 250, video: 8, handling: 8 } },
    { id: "sony-a6700", name: "Sony a6700", brand: "Sony", tags: ["APS-C", "Voyage"], description: "Petit et puissant, il associe autofocus intelligent et vidéo 4K.", values: { price: 1399, weight: 493, resolution: 26, battery: 570, video: 9, handling: 9 } }
  ];

  const profileRatings = {
    travel: { price: 3, weight: 5, resolution: 3, battery: 5, video: 4, handling: 4 },
    video: { price: 3, weight: 2, resolution: 3, battery: 3, video: 5, handling: 4 },
    resolution: { price: 2, weight: 2, resolution: 5, battery: 3, video: 3, handling: 4 },
    budget: { price: 5, weight: 3, resolution: 3, battery: 3, video: 2, handling: 3 }
  };
  const profileTitles = { travel: "Voyage & vlog", video: "Créateur vidéo", resolution: "Photo haute résolution", budget: "Budget serré" };
  const criterionPrompts = {
    price: "Quelle importance accordez-vous à un prix bas ?",
    weight: "Quelle importance accordez-vous à un boîtier léger ?",
    resolution: "Quelle importance accordez-vous à la résolution photo ?",
    battery: "Quelle importance accordez-vous à l’autonomie ?",
    video: "Quelle importance accordez-vous à la vidéo ?",
    handling: "Quelle importance accordez-vous à l’autofocus & à l’ergonomie ?"
  };

  const clone = value => JSON.parse(JSON.stringify(value));
  function initialState() {
    const criteria = clone(criteriaDefaults);
    return {
      criteria,
      cameras: clone(camerasDefaults),
      pairwise: criteria.map(() => criteria.map(() => 1))
    };
  }
  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return initialState();
      const parsed = JSON.parse(saved);
      if (!parsed || !Array.isArray(parsed.criteria) || !Array.isArray(parsed.cameras) || !parsed.criteria.every(item => item && typeof item.id === "string" && typeof item.name === "string") || !parsed.cameras.every(item => item && typeof item.id === "string" && item.values && typeof item.values === "object")) {
        throw new Error("Les données sauvegardées ne sont pas dans un format reconnu.");
      }
      if (!Array.isArray(parsed.pairwise) || parsed.pairwise.length !== parsed.criteria.length || parsed.pairwise.some(row => !Array.isArray(row) || row.length !== parsed.criteria.length)) {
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
      });
      return parsed;
    } catch (error) {
      console.error("Impossible de charger les données Focus.", error);
      window.setTimeout(() => notify("Données sauvegardées illisibles. Les valeurs par défaut sont affichées."), 0);
      return initialState();
    }
  }

  let state = loadState();
  let selectedProfile = "";
  let toastTimer;
  const $ = selector => document.querySelector(selector);
  const escapeHtml = value => String(value == null ? "" : value).replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]));
  const id = prefix => prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Impossible d’enregistrer les données Focus.", error);
      notify("Enregistrement impossible : vérifiez l’espace disponible dans le navigateur.");
    }
  }
  function notify(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2800);
  }
  function formatNumber(value) {
    return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(Number(value) || 0);
  }
  function formatValue(criterion, value) {
    const formatted = formatNumber(value);
    return criterion.unit === "$" ? formatted + " $" : formatted + (criterion.unit ? " " + criterion.unit : "");
  }
  function weightsForRatings() {
    return window.AHP.weightsFromRatings(state.criteria.map(criterion => Math.max(1, Math.min(5, Number(criterion.rating) || 3))));
  }
  function recommendations() {
    return window.TOPSIS.rank(state.cameras, state.criteria, weightsForRatings());
  }
  function renderSliders() {
    const weights = weightsForRatings();
    $("#criteria-sliders").innerHTML = state.criteria.map((criterion, index) => {
      const rating = Math.max(1, Math.min(5, Number(criterion.rating) || 3));
      const fallbackPrompt = "Quelle importance accordez-vous à « " + criterion.name.toLowerCase() + " » ?";
      return `<label class="criterion-slider" for="rating-${escapeHtml(criterion.id)}">
        <span class="criterion-slider-head"><span>${escapeHtml(criterionPrompts[criterion.id] || fallbackPrompt)}<span class="criterion-slider-sub"> · ${escapeHtml(criterion.unit || "sans unité")}</span></span><span class="criterion-value" id="rating-value-${escapeHtml(criterion.id)}">${rating}/5 <span class="weight-value">· ${Math.round(weights[index] * 100)}%</span></span></span>
        <span class="slider-line"><span>1</span><input id="rating-${escapeHtml(criterion.id)}" data-criterion="${escapeHtml(criterion.id)}" type="range" min="1" max="5" step="1" value="${rating}" aria-label="${escapeHtml(criterion.name)}, importance de 1 à 5" style="--range-fill:${(rating - 1) * 25}%"><span>5</span></span>
      </label>`;
    }).join("");
    $("#criteria-sliders").querySelectorAll('input[type="range"]').forEach(input => {
      input.addEventListener("input", () => {
        const criterion = state.criteria.find(item => item.id === input.dataset.criterion);
        criterion.rating = Number(input.value);
        input.style.setProperty("--range-fill", ((Number(input.value) - 1) * 25) + "%");
        selectedProfile = "";
        document.querySelectorAll(".profile-chip").forEach(button => button.classList.remove("selected"));
        renderSliders();
        renderResults();
      });
    });
  }
  function strengthsFor(camera, weights) {
    if (!state.criteria.length) return "Aucun critère actif.";
    const rankedCriteria = state.criteria.map((criterion, index) => ({ criterion, index, weight: weights[index] }))
      .sort((a, b) => b.weight - a.weight).slice(0, 3);
    const highs = [];
    const lows = [];
    rankedCriteria.forEach(({ criterion }) => {
      const values = state.cameras.map(item => Number(item.values[criterion.id]) || 0);
      const current = Number(camera.values[criterion.id]) || 0;
      const best = criterion.direction === "min" ? Math.min(...values) : Math.max(...values);
      const worst = criterion.direction === "min" ? Math.max(...values) : Math.min(...values);
      if (current === best || (best !== worst && Math.abs(current - best) / Math.abs(best - worst) <= 0.25)) highs.push(criterion.name.toLowerCase());
      if (current === worst || (best !== worst && Math.abs(current - worst) / Math.abs(best - worst) <= 0.25)) lows.push(criterion.name.toLowerCase());
    });
    const parts = [];
    if (highs.length) parts.push("<strong>Atouts :</strong> " + escapeHtml(highs.join(", ")));
    if (lows.length) parts.push("<strong>À considérer :</strong> " + escapeHtml(lows.join(", ")));
    if (!parts.length) parts.push("Un profil équilibré sur vos critères prioritaires.");
    return parts.join(" &nbsp;·&nbsp; ");
  }
  function renderResults() {
    const results = recommendations();
    const weights = weightsForRatings();
    $("#results-count").textContent = results.length + (results.length === 1 ? " appareil analysé" : " appareils analysés");
    if (!results.length) {
      $("#top-pick").innerHTML = `<div class="empty-state">Ajoutez une caméra au catalogue pour découvrir votre recommandation.</div>`;
      $("#ranking-list").innerHTML = "";
      return;
    }
    const winner = results[0];
    const score = Math.round(winner.topsis * 100);
    const tags = winner.camera.tags.length ? winner.camera.tags : [winner.camera.brand];
    $("#top-pick").innerHTML = `<article class="top-pick">
      <div class="camera-art" aria-hidden="true"><div class="camera-body"><span class="camera-viewfinder"></span></div><span class="pick-number">FOCUS / 01</span></div>
      <div class="pick-detail"><span class="pick-badge"><span>✦</span> MEILLEUR CHOIX POUR VOUS</span><h3>${escapeHtml(winner.camera.name)}</h3><p>${escapeHtml(winner.camera.description || winner.camera.brand + " · sélectionné selon vos priorités")}</p><div class="pick-tags">${tags.slice(0, 3).map(tag => `<span>${escapeHtml(tag)}</span>`).join("")}</div></div>
      <div class="pick-score"><div class="score-ring" style="--score-angle:${score * 3.6}deg"><strong>${score}</strong><small>/100</small></div><span class="score-caption">Score de correspondance<br>TOPSIS</span></div>
    </article>`;
    $("#ranking-list").innerHTML = results.map((result, index) => {
      const cameraTags = result.camera.tags.length ? result.camera.tags : [result.camera.brand];
      return `<article class="ranking-row" tabindex="0" role="button" aria-expanded="false" aria-label="Détails de ${escapeHtml(result.camera.name)}">
        <span class="rank-number">${String(index + 1).padStart(2, "0")}</span>
        <span class="rank-name"><strong>${escapeHtml(result.camera.name)}</strong><small>${escapeHtml(result.camera.brand)}</small></span>
        <span class="rank-bars"><span class="rank-bar-line"><span class="rank-bar-label">TOPSIS</span><span class="rank-bar-track"><span class="rank-bar-fill" style="display:block;width:${Math.round(result.topsis * 100)}%"></span></span></span><span class="rank-bar-line"><span class="rank-bar-label">SAW</span><span class="rank-bar-track"><span class="rank-bar-fill saw" style="display:block;width:${Math.round(result.saw * 100)}%"></span></span></span></span>
        <span class="rank-score">${Math.round(result.topsis * 100)}<small>SAW ${Math.round(result.saw * 100)}</small></span>
        <span class="rank-tags">${cameraTags.slice(0, 2).map(tag => `<span class="rank-tag">${escapeHtml(tag)}</span>`).join("")}</span><span class="rank-expand">⌄</span>
        <span class="rank-insight">${strengthsFor(result.camera, weights)}</span>
      </article>`;
    }).join("");
    $("#ranking-list").querySelectorAll(".ranking-row").forEach(row => {
      const toggle = () => {
        row.classList.toggle("expanded");
        row.setAttribute("aria-expanded", row.classList.contains("expanded") ? "true" : "false");
      };
      row.addEventListener("click", toggle);
      row.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggle();
        }
      });
    });
  }
  function renderCatalogue() {
    $("#nav-count").textContent = state.cameras.length;
    $("#catalogue-count").textContent = state.cameras.length + (state.cameras.length === 1 ? " appareil" : " appareils");
    $("#criteria-count").textContent = state.criteria.length + (state.criteria.length === 1 ? " critère actif" : " critères actifs");
    $("#catalogue-head").innerHTML = `<tr><th>MODÈLE</th><th>TAGS</th>${state.criteria.map(criterion => `<th>${escapeHtml(criterion.name.toUpperCase())}<span class="table-direction">${criterion.direction === "min" ? "↓ MIN" : "↑ MAX"}</span></th>`).join("")}<th>ACTIONS</th></tr>`;
    $("#catalogue-body").innerHTML = state.cameras.map(camera => `<tr><td class="model-cell"><strong>${escapeHtml(camera.name)}</strong><span>${escapeHtml(camera.brand)}${camera.description ? " · " + escapeHtml(camera.description) : ""}</span></td><td>${camera.tags.slice(0, 2).map(tag => `<span class="table-tag">${escapeHtml(tag)}</span>`).join(" ")}</td>${state.criteria.map(criterion => `<td>${escapeHtml(formatValue(criterion, camera.values[criterion.id]))}</td>`).join("")}<td><span class="table-actions"><button class="table-action" data-action="edit-camera" data-id="${escapeHtml(camera.id)}">Modifier</button><button class="table-action danger" data-action="delete-camera" data-id="${escapeHtml(camera.id)}" aria-label="Supprimer ${escapeHtml(camera.name)}">×</button></span></td></tr>`).join("");
    $("#empty-catalogue").hidden = state.cameras.length > 0;
    $("#catalogue-body").querySelectorAll("[data-action]").forEach(button => button.addEventListener("click", () => {
      const camera = state.cameras.find(item => item.id === button.dataset.id);
      if (!camera) return;
      if (button.dataset.action === "edit-camera") openCameraDialog(camera);
      else if (window.confirm("Supprimer " + camera.name + " du catalogue ?")) {
        state.cameras = state.cameras.filter(item => item.id !== camera.id);
        saveState();
        renderAll();
        notify("Caméra supprimée du catalogue.");
      }
    }));
    $("#catalogue-head").querySelectorAll("th").forEach((header, index) => {
      if (index >= 2 && index < 2 + state.criteria.length) {
        const criterion = state.criteria[index - 2];
        const actions = document.createElement("span");
        actions.className = "table-actions";
        actions.innerHTML = `<button class="table-action" data-criterion-edit="${escapeHtml(criterion.id)}" aria-label="Modifier ${escapeHtml(criterion.name)}">✎</button><button class="table-action danger" data-criterion-delete="${escapeHtml(criterion.id)}" aria-label="Supprimer ${escapeHtml(criterion.name)}">×</button>`;
        header.appendChild(actions);
      }
    });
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
      $("#pairwise-matrix").innerHTML = '<p class="empty-state">Ajoutez un critère pour construire la matrice.</p>';
      $("#consistency-card").innerHTML = '<h3>Cohérence AHP</h3><p class="cr-caption">Aucun critère actif à comparer.</p>';
      return;
    }
    const values = [1 / 9, 1 / 8, 1 / 7, 1 / 6, 1 / 5, 1 / 4, 1 / 3, 1 / 2, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const label = value => value < 1 ? "1/" + Math.round(1 / value) : String(value);
    $("#pairwise-matrix").innerHTML = `<table class="pairwise-table"><thead><tr><th>CRITÈRE</th>${criteria.map(criterion => `<th title="${escapeHtml(criterion.name)}">${escapeHtml(criterion.name.length > 13 ? criterion.name.slice(0, 12) + "…" : criterion.name)}</th>`).join("")}</tr></thead><tbody>${criteria.map((criterion, row) => `<tr><td>${escapeHtml(criterion.name)}</td>${criteria.map((columnCriterion, column) => {
      if (row === column) return '<td class="pairwise-diagonal">1</td>';
      if (row > column) return `<td class="pairwise-reciprocal" aria-label="Réciproque">${label(matrix[row][column])}</td>`;
      return `<td><select class="pairwise-input" data-row="${row}" data-column="${column}" aria-label="Comparer ${escapeHtml(criterion.name)} à ${escapeHtml(columnCriterion.name)}">${values.map(value => `<option value="${value}" ${Math.abs(matrix[row][column] - value) < 1e-8 ? "selected" : ""}>${label(value)}</option>`).join("")}</select></td>`;
    }).join("")}</tr>`).join("")}</tbody></table>`;
    $("#pairwise-matrix").querySelectorAll(".pairwise-input").forEach(input => input.addEventListener("change", () => {
      const row = Number(input.dataset.row);
      const column = Number(input.dataset.column);
      const value = Number(input.value);
      state.pairwise[row][column] = value;
      state.pairwise[column][row] = 1 / value;
      saveState();
      renderMatrix();
    }));
    const result = window.AHP.pairwiseWeights(matrix);
    const warning = result.consistencyRatio >= 0.1;
    $("#consistency-card").classList.toggle("warning", warning);
    $("#consistency-card").innerHTML = `<h3>Indice de cohérence</h3><div class="cr-value" style="color:${warning ? "#a17032" : "#477a53"}">${result.consistencyRatio.toFixed(3)}</div><p class="cr-caption">Consistency Ratio (CR) · seuil recommandé 0,10</p><div class="cr-status"><span>${warning ? "⚠" : "✓"}</span><span>${warning ? "Les jugements sont incohérents (CR ≥ 0,10). Révisez certaines comparaisons." : "Les comparaisons sont cohérentes (CR < 0,10)."}</span></div><div class="cr-weights">${criteria.map((criterion, index) => `<div class="cr-weight"><span>${escapeHtml(criterion.name)}</span><strong>${Math.round(result.weights[index] * 100)}%</strong></div>`).join("")}</div>`;
  }
  function renderAll() {
    renderSliders();
    renderResults();
    renderCatalogue();
    renderMatrix();
  }
  function openCameraDialog(camera) {
    const form = $("#camera-form");
    form.reset();
    form.elements.cameraId.value = camera ? camera.id : "";
    $("#camera-dialog-title").textContent = camera ? "Modifier la caméra" : "Ajouter une caméra";
    form.elements.name.value = camera ? camera.name : "";
    form.elements.brand.value = camera ? camera.brand : "";
    form.elements.tags.value = camera ? camera.tags.join(", ") : "";
    form.elements.description.value = camera ? camera.description || "" : "";
    $("#camera-value-fields").innerHTML = `<h3>Valeurs pour chaque critère</h3>${state.criteria.map(criterion => `<label>${escapeHtml(criterion.name)} (${escapeHtml(criterion.unit || "sans unité")})<input name="value-${escapeHtml(criterion.id)}" type="number" step="any" required value="${camera ? escapeHtml(camera.values[criterion.id]) : 0}"></label>`).join("")}`;
    $("#camera-dialog").showModal();
  }
  function openCriterionDialog(criterion) {
    const form = $("#criterion-form");
    form.reset();
    form.elements.criterionId.value = criterion ? criterion.id : "";
    $("#criterion-dialog-title").textContent = criterion ? "Modifier le critère" : "Ajouter un critère";
    form.elements.name.value = criterion ? criterion.name : "";
    form.elements.unit.value = criterion ? criterion.unit || "" : "";
    form.elements.direction.value = criterion ? criterion.direction : "max";
    form.elements.defaultValue.value = criterion ? state.cameras[0] && state.cameras[0].values[criterion.id] != null ? state.cameras[0].values[criterion.id] : 0 : 0;
    $("#criterion-dialog").showModal();
  }
  function deleteCriterion(criterionId) {
    const criterion = state.criteria.find(item => item.id === criterionId);
    if (!criterion) return;
    if (state.criteria.length <= 1) {
      notify("Le catalogue doit conserver au moins un critère.");
      return;
    }
    if (!window.confirm("Supprimer le critère « " + criterion.name + " » et ses valeurs pour toutes les caméras ?")) return;
    const index = state.criteria.findIndex(item => item.id === criterionId);
    state.criteria.splice(index, 1);
    state.cameras.forEach(camera => { delete camera.values[criterionId]; });
    state.pairwise.splice(index, 1);
    state.pairwise.forEach(row => row.splice(index, 1));
    saveState();
    renderAll();
    notify("Critère supprimé.");
  }

  document.querySelectorAll(".profile-chip").forEach(button => button.addEventListener("click", () => {
    selectedProfile = button.dataset.profile;
    const ratings = profileRatings[selectedProfile] || {};
    state.criteria.forEach(criterion => { criterion.rating = ratings[criterion.id] || 3; });
    document.querySelectorAll(".profile-chip").forEach(chip => chip.classList.toggle("selected", chip === button));
    renderSliders();
    renderResults();
  }));
  $("#calculate-button").addEventListener("click", () => {
    renderResults();
    $("#results").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#expert-toggle").addEventListener("click", () => {
    const panel = $("#expert-panel");
    const isOpen = panel.hidden;
    panel.hidden = !isOpen;
    $("#expert-toggle").setAttribute("aria-expanded", String(isOpen));
    if (isOpen) panel.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#add-camera-open").addEventListener("click", () => openCameraDialog(null));
  $("#add-criterion-open").addEventListener("click", () => openCriterionDialog(null));
  $("#reset-data").addEventListener("click", () => {
    if (!window.confirm("Réinitialiser le catalogue, les critères et les comparaisons AHP aux valeurs par défaut ?")) return;
    state = initialState();
    selectedProfile = "";
    saveState();
    renderAll();
    document.querySelectorAll(".profile-chip").forEach(button => button.classList.remove("selected"));
    notify("Données par défaut restaurées.");
  });
  document.querySelectorAll(".close-dialog,.cancel-dialog").forEach(button => button.addEventListener("click", () => button.closest("dialog").close()));
  $("#camera-form").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    const cameraId = form.elements.cameraId.value;
    const values = {};
    state.criteria.forEach(criterion => { values[criterion.id] = Number(form.elements["value-" + criterion.id].value); });
    const camera = {
      id: cameraId || id("camera"),
      name: form.elements.name.value.trim(),
      brand: form.elements.brand.value.trim(),
      tags: form.elements.tags.value.split(",").map(tag => tag.trim()).filter(Boolean),
      description: form.elements.description.value.trim(),
      values
    };
    const existingIndex = state.cameras.findIndex(item => item.id === cameraId);
    if (existingIndex >= 0) state.cameras[existingIndex] = camera;
    else state.cameras.push(camera);
    saveState();
    $("#camera-dialog").close();
    renderAll();
    notify(existingIndex >= 0 ? "Caméra mise à jour." : "Caméra ajoutée au catalogue.");
  });
  $("#criterion-form").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    const criterionId = form.elements.criterionId.value;
    const existing = state.criteria.find(item => item.id === criterionId);
    const criterion = {
      id: criterionId || id("criterion"),
      name: form.elements.name.value.trim(),
      unit: form.elements.unit.value.trim(),
      direction: form.elements.direction.value,
      rating: existing ? existing.rating : 3
    };
    const defaultValue = Number(form.elements.defaultValue.value);
    if (existing) {
      Object.assign(existing, criterion);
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
    notify(existing ? "Critère mis à jour." : "Critère ajouté au catalogue.");
  });
  document.querySelectorAll('[data-nav]').forEach(link => link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item => item.classList.toggle("active", item === link));
  }));
  renderAll();
})();

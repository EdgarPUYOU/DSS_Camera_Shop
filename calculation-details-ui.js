(function () {
  const t = (key, replacements) => window.I18n.t(key, replacements);
  const escapeHtml = value => String(value == null ? "" : value).replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]));
  const number = value => value == null || !Number.isFinite(Number(value)) ? "—" : Number(value).toFixed(3);
  const score = value => value == null || !Number.isFinite(Number(value)) ? "—" : Number(value).toFixed(2);

  function getCriterion(id, criteria) {
    const active = window.FocusApp && window.FocusApp.getCatalog().criteria.find(item => item.id === id);
    if (active) return window.FocusApp.criterionName(active);
    const detail = criteria.find(item => item.id === id);
    return detail ? detail.name : id;
  }

  function region(content, label) {
    return `<div class="math-table-wrap" role="region" tabindex="0" aria-label="${escapeHtml(label)}"><table class="math-table">${content}</table></div>`;
  }

  function vectorTable(title, values, criteria, format = number) {
    const rows = criteria.map((criterion, index) =>
      `<tr><th scope="row">${escapeHtml(getCriterion(criterion.id, criteria))}</th><td>${escapeHtml(format(values[index]))}${format === score ? "/5" : ""}</td></tr>`
    ).join("");
    return `<h5>${escapeHtml(title)}</h5>${region(`<tbody>${rows}</tbody>`, title)}`;
  }

  function matrixTable(title, rows, criteria, options = {}) {
    const body = rows.map(row => `<tr><th scope="row">${escapeHtml(row.camera_name || row.label || "")}</th>${criteria.map(criterion => {
      const value = row.values ? row.values[criterion.id] : undefined;
      const className = options.gap
        ? Math.abs(value) < 0.0005 ? "gap-zero" : value < 0 ? "gap-negative" : "gap-positive"
        : "";
      const formatted = value == null ? "—" : options.gap ? number(value) : number(value);
      return `<td class="${className}">${escapeHtml(formatted)}</td>`;
    }).join("")}</tr>`).join("");
    const header = `<thead><tr><th>${escapeHtml(t("model"))}</th>${criteria.map(item => `<th>${escapeHtml(getCriterion(item.id, criteria))}</th>`).join("")}</tr></thead>`;
    return `<h5>${escapeHtml(title)}</h5>${region(`${header}<tbody>${body}</tbody>`, title)}`;
  }

  function pairwiseTable(title, matrix, criteria) {
    const header = `<thead><tr><th>${escapeHtml(t("criterionName"))}</th>${criteria.map(item => `<th>${escapeHtml(getCriterion(item.id, criteria))}</th>`).join("")}</tr></thead>`;
    const body = matrix.map((row, index) => `<tr><th scope="row">${escapeHtml(getCriterion(criteria[index].id, criteria))}</th>${row.map(value => `<td>${number(value)}</td>`).join("")}</tr>`).join("");
    return `<h5>${escapeHtml(title)}</h5>${region(`${header}<tbody>${body}</tbody>`, title)}`;
  }

  function scalarTable(title, headings, rows) {
    const header = `<thead><tr>${headings.map(heading => `<th>${escapeHtml(heading)}</th>`).join("")}</tr></thead>`;
    const body = rows.map(row => `<tr>${row.map(value => `<td>${escapeHtml(value)}</td>`).join("")}</tr>`).join("");
    return `<h5>${escapeHtml(title)}</h5>${region(`${header}<tbody>${body}</tbody>`, title)}`;
  }

  function renderAHP(details) {
    const ahp = details.ahp;
    const criteria = details.criteria;
    const warning = ahp.consistency_ratio >= 0.1;
    const metrics = `<div class="math-metrics">
      <span><small>λ<sub>max</sub></small><strong>${number(ahp.lambda_max)}</strong></span>
      <span><small>CI</small><strong>${number(ahp.consistency_index)}</strong></span>
      <span><small>RI</small><strong>${number(ahp.random_index)}</strong></span>
      <span class="${warning ? "math-warning" : "math-good"}"><small>CR = CI / RI</small><strong>${number(ahp.consistency_ratio)}</strong></span>
    </div>`;
    const weightRows = criteria.map((criterion, index) =>
      [getCriterion(criterion.id, criteria), `${number(ahp.ratings[index])}/5`, `${(ahp.weights[index] * 100).toFixed(2)}%`, `${(ahp.manual_weights[index] * 100).toFixed(2)}%`]
    );
    return `<p class="math-formula">${escapeHtml(t("mathAhpFormula"))}</p>
      <p class="math-explanation">${escapeHtml(t("mathAhpExplanation"))}</p>
      ${scalarTable(t("mathAhpWeightsTitle"), [t("criterionName"), t("rawRating"), t("derivedWeight"), t("manualWeight")], weightRows)}
      ${pairwiseTable(t("mathDerivedPairwiseTitle"), ahp.derived_pairwise, criteria)}
      ${pairwiseTable(t("mathManualPairwiseTitle"), ahp.manual_pairwise, criteria)}
      ${metrics}
      <p class="math-explanation">${escapeHtml(t("mathManualAHPNote"))}</p>`;
  }

  function renderTOPSIS(details) {
    const topsis = details.topsis;
    const criteria = details.criteria;
    const directionHeaders = criteria.map(item => `${getCriterion(item.id, criteria)} (${item.direction})`);
    const idealRows = [{
      label: "A+",
      values: Object.fromEntries(criteria.map((item, index) => [item.id, topsis.positive_ideal[index]]))
    }, {
      label: "A−",
      values: Object.fromEntries(criteria.map((item, index) => [item.id, topsis.negative_ideal[index]]))
    }];
    const idealHeader = `<thead><tr><th>${escapeHtml(t("idealSolution"))}</th>${directionHeaders.map(value => `<th>${escapeHtml(value)}</th>`).join("")}</tr></thead>`;
    const idealBody = idealRows.map(row => `<tr><th scope="row">${row.label}</th>${criteria.map(item => `<td>${number(row.values[item.id])}</td>`).join("")}</tr>`).join("");
    const distances = topsis.distances.map(row => [
      row.camera_name, number(row.positive), number(row.negative), number(row.score)
    ]);
    return `<p class="math-formula">${escapeHtml(t("mathTopsisFormula"))}</p>
      <p class="math-explanation">${escapeHtml(t("mathTopsisExplanation"))}</p>
      ${matrixTable(t("mathTopsisNormalizedTitle"), topsis.normalized, criteria)}
      ${matrixTable(t("mathWeightedMatrixTitle"), topsis.weighted, criteria)}
      <h5>${escapeHtml(t("mathIdealsTitle"))}</h5>${region(`${idealHeader}<tbody>${idealBody}</tbody>`, t("mathIdealsTitle"))}
      ${scalarTable(t("mathDistancesTitle"), [t("model"), "D+", "D−", "C*"], distances)}`;
  }

  function renderSAW(details) {
    const criteria = details.criteria;
    const rows = details.saw.scores.map(result => [
      result.camera_name,
      ...criteria.map(criterion => number(
        (details.saw.contributions.find(row => row.camera_id === result.camera_id) || { values: {} }).values[criterion.id]
      )),
      number(result.score)
    ]);
    return `<p class="math-formula">${escapeHtml(t("mathSawFormula"))}</p>
      <p class="math-explanation">${escapeHtml(t("mathSawExplanation"))}</p>
      ${matrixTable(t("mathSawNormalizedTitle"), details.saw.normalized, criteria)}
      ${scalarTable(t("mathSawContributionTitle"), [t("model"), ...criteria.map(item => getCriterion(item.id, criteria)), "Sᵢ"], rows)}`;
  }

  function renderProfileMatching(details) {
    const profile = details.profile_matching;
    const criteria = details.criteria;
    const contributionRows = profile.contributions.map(row => [
      row.camera_name,
      ...criteria.map(criterion => number(row.values[criterion.id])),
      number(row.core_score),
      number(row.secondary_score),
      `${number(row.score)}/5`
    ]);
    return `<p class="math-formula">${escapeHtml(t("mathProfileFormula"))}</p>
      <p class="math-explanation">${escapeHtml(t("mathProfileExplanation", { share: Math.round(profile.core_share * 100), secondary: Math.round((1 - profile.core_share) * 100) }))}</p>
      ${vectorTable(t("mathTargetVectorTitle"), profile.targets, criteria, score)}
      ${matrixTable(t("mathNormalizedProfileTitle"), profile.normalized, criteria)}
      ${matrixTable(t("mathGapMatrixTitle"), profile.gaps, criteria, { gap: true })}
      ${matrixTable(t("mathFitMatrixTitle"), profile.fit_scores, criteria)}
      ${scalarTable(t("mathProfileContributionTitle"), [t("model"), ...criteria.map(item => getCriterion(item.id, criteria)), t("coreFactor"), t("secondaryFactor"), t("profileScore")], contributionRows)}`;
  }

  function renderAggregation(group) {
    const criteria = group.collective.details.criteria;
    const rows = group.aggregation_details.map((entry, index) => {
      return [
        getCriterion(entry.criterion_id, criteria),
        ...group.members.map(member => number(member.ratings[entry.criterion_id])),
        number(entry.aggregate),
        number(entry.range),
        number(entry.stddev),
        t(entry.factor === "core" ? "coreFactor" : "secondaryFactor")
      ];
    });
    const headings = [t("criterionName"), ...group.members.map(member => member.name), t("aggregatedRating"), t("range"), "SD", t("factorClass")];
    const cameraRows = group.camera_dispersion.map(item => {
      const camera = group.collective.rankings.find(row => row.camera.id === item.camera_id);
      return [camera ? camera.camera.name : item.camera_id, number(item.saw.range), number(item.topsis.range), number(item.profile.range)];
    });
    return `<p class="math-formula">${escapeHtml(t("mathAggregationFormula", {
      method: t(group.aggregation === "arithmetic" ? "arithmeticMean" : "geometricMean")
    }))}</p>
      <p class="math-explanation">${escapeHtml(t("mathAggregationExplanation", {
        coreShare: Math.round(group.core_share * 100),
        secondaryShare: Math.round((1 - group.core_share) * 100)
      }))}</p>
      ${scalarTable(t("mathMemberRatingsTitle"), headings, rows)}
      ${scalarTable(t("mathCameraDispersionTitle"), [t("model"), "SAW Δ", "TOPSIS Δ", "Profile Δ"], cameraRows)}`;
  }

  function renderPanels(targetId, details, group) {
    const container = document.getElementById(targetId);
    if (!container || !details) return;
    const opened = new Set([...container.querySelectorAll("details[open]")].map(panel => panel.id));
    const methods = [
      ["ahp", "mathAHPTitle", renderAHP(details)],
      ["topsis", "mathTOPSISTitle", renderTOPSIS(details)],
      ["saw", "mathSAWTitle", renderSAW(details)],
      ["profile", "mathProfileTitle", renderProfileMatching(details)]
    ];
    const panels = group ? [
      `<details class="math-disclosure" id="${targetId}-aggregation"><summary>${escapeHtml(t("mathAggregationTitle"))}<span aria-hidden="true">⌄</span></summary>${renderAggregation(group)}</details>`
    ] : [];
    methods.forEach(([id, title, content]) => {
      panels.push(`<details class="math-disclosure" id="${targetId}-${id}"><summary>${escapeHtml(t(title))}<span aria-hidden="true">⌄</span></summary>${content}</details>`);
    });
    container.innerHTML = panels.join("");
    opened.forEach(id => {
      const panel = document.getElementById(id);
      if (panel && container.contains(panel)) panel.open = true;
    });
  }

  window.FocusMathUI = {
    renderIndividual(details) {
      renderPanels("individual-math-details", details, null);
    },
    renderGroup(group) {
      renderPanels("team-math-details", group.collective.details, group);
    }
  };
})();

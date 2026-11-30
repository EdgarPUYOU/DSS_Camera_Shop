(function () {
  const t = (key, replacements) => window.I18n.t(key, replacements);
  const escapeHtml = value => String(value == null ? "" : value).replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]));
  const contexts = {};

  function methodLabel(method) {
    return t(method === "profile" ? "methodProfile" : method === "topsis" ? "methodTopsisButton" : "methodAhpButton");
  }

  function rowsFor(result) {
    const profileById = new Map((result.profile_rankings || []).map(row => [row.camera.id, row]));
    return (result.rankings || []).map(row => {
      const profile = profileById.get(row.camera.id);
      return { ...row, profile_score: profile ? profile.score : 0, profile_detail: profile };
    });
  }

  function scoreFor(row, method) {
    return method === "profile" ? row.profile_score : row[method];
  }

  function ordered(rows, method) {
    return [...rows].sort((a, b) => scoreFor(b, method) - scoreFor(a, method));
  }

  function scoreLabel(row, method) {
    return method === "profile"
      ? t("assistantProfileScore", { score: Number(row.profile_score).toFixed(2) })
      : t("assistantPercentScore", { score: Math.round(row[method] * 100) });
  }

  function criterionLabel(criterion) {
    return window.FocusApp.criterionName(criterion);
  }

  function buildContext(source, catalog, method, group) {
    const result = group
      ? {
        ...source.collective,
        criterion_dispersion: source.criterion_dispersion,
        aggregated_ratings: source.aggregated_ratings,
        aggregation_details: source.aggregation_details,
        members: source.members,
        aggregation: source.aggregation
      }
      : source;
    const rows = rowsFor(result);
    const byMethod = {
      saw: ordered(rows, "saw"),
      topsis: ordered(rows, "topsis"),
      profile: ordered(rows, "profile")
    };
    const priorities = catalog.criteria.map((criterion, index) => ({
      criterion,
      weight: result.weights[index] || 0,
      rating: group ? (result.aggregated_ratings || [])[index] : criterion.rating
    })).sort((a, b) => b.weight - a.weight);
    return { result, catalog, method, group, rows, byMethod, priorities };
  }

  function explanationHtml(context) {
    if (!context || !context.byMethod[context.method].length) return `<p>${escapeHtml(t("assistantNoResults"))}</p>`;
    const winner = context.byMethod[context.method][0];
    const priorities = context.priorities.slice(0, 3);
    const strengths = priorities.map(({ criterion, weight, rating }) => {
      const value = Number(winner.camera.values[criterion.id]);
      return `<li>${escapeHtml(t("assistantPriorityReason", {
        criterion: criterionLabel(criterion),
        rating: Number(rating || 3).toFixed(1),
        weight: Math.round(weight * 100),
        value: window.FocusApp.formatValue(criterion, value),
        direction: t(criterion.direction === "min" ? "minimize" : "maximize")
      }))}</li>`;
    }).join("");
    const winners = ["topsis", "saw", "profile"].map(method => ({
      method,
      camera: context.byMethod[method][0].camera.name
    }));
    const distinct = new Set(winners.map(item => item.camera));
    const methodSummary = distinct.size === 1
      ? t("assistantMethodsAgree", { camera: winner.camera.name })
      : t("assistantMethodsDiffer", {
        topsis: winners.find(item => item.method === "topsis").camera,
        saw: winners.find(item => item.method === "saw").camera,
        profile: winners.find(item => item.method === "profile").camera
      });
    const challenger = context.byMethod[context.method][1];
    const challengerText = challenger
      ? challengerExplanation(context, winner, challenger)
      : t("assistantNoChallenger");
    const profileNote = context.method === "profile" && winner.profile_detail
      ? profileGapReason(context, winner)
      : "";
    const groupNote = context.group
      ? groupConsensusReason(context)
      : "";
    return `<h4>${escapeHtml(t("assistantWhyTitle", { camera: winner.camera.name, method: methodLabel(context.method) }))}</h4>
      <p>${escapeHtml(t("assistantIntro", { camera: winner.camera.name, score: scoreLabel(winner, context.method) }))}</p>
      <ul>${strengths}</ul>
      ${profileNote ? `<p>${escapeHtml(profileNote)}</p>` : ""}
      <h4>${escapeHtml(t("assistantMethodsTitle"))}</h4><p>${escapeHtml(methodSummary)}</p>
      <p>${escapeHtml(t("assistantMethodDifferenceHint"))}</p>
      ${groupNote ? `<p>${escapeHtml(groupNote)}</p>` : ""}
      <h4>${escapeHtml(t("assistantChallengerTitle"))}</h4><p>${escapeHtml(challengerText)}</p>`;
  }

  function challengerExplanation(context, winner, challenger) {
    const bestOpportunity = context.priorities.find(({ criterion }) => {
      const leading = Number(winner.camera.values[criterion.id]);
      const alternative = Number(challenger.camera.values[criterion.id]);
      return criterion.direction === "min" ? alternative < leading : alternative > leading;
    });
    if (!bestOpportunity) {
      return t("assistantChallengerGeneric", {
        camera: challenger.camera.name,
        score: scoreLabel(challenger, context.method),
        rank: 2
      });
    }
    const { criterion } = bestOpportunity;
    return t("assistantChallengerCase", {
      camera: challenger.camera.name,
      criterion: criterionLabel(criterion),
      value: window.FocusApp.formatValue(criterion, challenger.camera.values[criterion.id]),
      winnerValue: window.FocusApp.formatValue(criterion, winner.camera.values[criterion.id]),
      score: scoreLabel(challenger, context.method)
    });
  }

  function profileGapReason(context, winner) {
    const detail = winner.profile_detail;
    if (!detail) return "";
    const largestShortfall = context.priorities
      .map(({ criterion, weight }) => ({ criterion, weight, gap: detail.gaps[criterion.id] }))
      .filter(item => item.gap < 0)
      .sort((a, b) => a.gap - b.gap)[0];
    if (!largestShortfall) return t("assistantProfileNoShortfall");
    return t("assistantProfileShortfall", {
      criterion: criterionLabel(largestShortfall.criterion),
      gap: Number(largestShortfall.gap).toFixed(2)
    });
  }

  function groupConsensusReason(context) {
    const dispersion = context.result.criterion_dispersion || [];
    if (!dispersion.length) return "";
    const mostAgreed = [...dispersion].sort((a, b) => a.range - b.range)[0];
    const mostDivergent = [...dispersion].sort((a, b) => b.range - a.range)[0];
    const winner = context.byMethod[context.method][0];
    return t("assistantGroupConsensus", {
      agreed: criterionLabel(context.catalog.criteria.find(item => item.id === mostAgreed.id) || { id: mostAgreed.id, name: mostAgreed.id }),
      agreementRange: Number(mostAgreed.range).toFixed(1),
      divergent: criterionLabel(context.catalog.criteria.find(item => item.id === mostDivergent.id) || { id: mostDivergent.id, name: mostDivergent.id }),
      divergenceRange: Number(mostDivergent.range).toFixed(1),
      camera: winner.camera.name
    });
  }

  function deterministicAnswer(context, question) {
    if (!question.trim()) return t("assistantEnterQuestion");
    const normalized = question.toLocaleLowerCase();
    const mentioned = context.rows.filter(row => normalized.includes(row.camera.name.toLocaleLowerCase()));
    if (mentioned.length >= 2) {
      const first = mentioned[0];
      const second = mentioned[1];
      const firstProfile = first.profile_detail ? first.profile_detail.score : first.profile_score;
      const secondProfile = second.profile_detail ? second.profile_detail.score : second.profile_score;
      const firstGaps = first.profile_detail ? first.profile_detail.gaps : {};
      const secondGaps = second.profile_detail ? second.profile_detail.gaps : {};
      const largestDifference = context.priorities.map(({ criterion }) => ({
        criterion,
        first: firstGaps[criterion.id],
        second: secondGaps[criterion.id]
      })).filter(item => Number.isFinite(item.first) && Number.isFinite(item.second))
        .sort((a, b) => Math.abs(b.first - b.second) - Math.abs(a.first - a.second))[0];
      return t("assistantCompareAnswer", {
        first: first.camera.name,
        firstScore: Number(firstProfile).toFixed(2),
        second: second.camera.name,
        secondScore: Number(secondProfile).toFixed(2),
        criterion: largestDifference ? criterionLabel(largestDifference.criterion) : t("assistantNoCriterion"),
        firstGap: largestDifference ? Number(largestDifference.first).toFixed(2) : "—",
        secondGap: largestDifference ? Number(largestDifference.second).toFixed(2) : "—"
      });
    }
    const camera = mentioned[0];
    if (camera) {
      const ranks = ["topsis", "saw", "profile"].map(method => {
        const rank = context.byMethod[method].findIndex(row => row.camera.id === camera.camera.id) + 1;
        const row = context.byMethod[method].find(item => item.camera.id === camera.camera.id);
        return `${methodLabel(method)}: #${rank} (${scoreLabel(row, method)})`;
      });
      return t("assistantCameraAnswer", { camera: camera.camera.name, ranks: ranks.join("; ") });
    }
    const criterion = context.catalog.criteria.find(item =>
      normalized.includes(criterionLabel(item).toLocaleLowerCase()) ||
      normalized.includes(item.id.toLocaleLowerCase())
    );
    if (criterion) {
      const winner = context.byMethod[context.method][0];
      const value = window.FocusApp.formatValue(criterion, winner.camera.values[criterion.id]);
      return t("assistantCriterionAnswer", {
        camera: winner.camera.name,
        criterion: criterionLabel(criterion),
        rating: Number(criterion.rating || 3).toFixed(1),
        value,
        method: methodLabel(context.method)
      });
    }
    const winner = context.byMethod[context.method][0];
    return t("assistantDefaultAnswer", {
      camera: winner.camera.name,
      method: methodLabel(context.method),
      score: scoreLabel(winner, context.method)
    });
  }

  function llmContext(context) {
    return {
      mode: context.group ? "team" : "individual",
      selectedMethod: methodLabel(context.method),
      selectedWinner: context.byMethod[context.method][0]?.camera.name || "",
      methodWinners: Object.fromEntries(["topsis", "saw", "profile"].map(method => [
        method, context.byMethod[method][0]?.camera.name || ""
      ])),
      priorities: context.priorities.slice(0, 6).map(item => ({
        criterion: criterionLabel(item.criterion),
        target: Number(item.rating || 3),
        weight: Number(item.weight.toFixed(4))
      })),
      topCameras: context.byMethod[context.method].slice(0, 3).map(row => ({
        camera: row.camera.name,
        scores: { topsis: row.topsis, saw: row.saw, profile: row.profile_score },
        values: Object.fromEntries(context.catalog.criteria.map(criterion => [
          criterionLabel(criterion), row.camera.values[criterion.id]
        ])),
        profileGaps: row.profile_detail ? row.profile_detail.gaps : {}
      })),
      groupConsensus: context.group ? (context.result.criterion_dispersion || []).map(item => ({
        criterion: criterionLabel(context.catalog.criteria.find(row => row.id === item.id) || { id: item.id, name: item.id }),
        range: item.range,
        standardDeviation: item.stddev
      })) : []
    };
  }

  function setExplanation(mode, result, catalog, method, group) {
    const context = buildContext(result, catalog, method, group);
    contexts[mode] = context;
    const target = document.getElementById(mode === "team" ? "assistant-team-content" : "assistant-individual-content");
    if (target) target.innerHTML = explanationHtml(context);
  }

  document.querySelectorAll(".assistant-form").forEach(form => form.addEventListener("submit", async event => {
    event.preventDefault();
    const mode = form.dataset.assistantMode;
    const context = contexts[mode];
    const response = form.querySelector(".assistant-response");
    const question = form.elements.question.value.trim();
    if (!context) {
      response.textContent = t("assistantNoResults");
      return;
    }
    if (!question) {
      response.textContent = t("assistantEnterQuestion");
      return;
    }
    const apiKey = form.elements.apiKey.value.trim();
    const consent = form.elements.llmConsent.checked;
    form.elements.apiKey.value = "";
    if (!apiKey || !consent) {
      response.textContent = deterministicAnswer(context, question);
      return;
    }
    response.textContent = t("assistantLlmPending");
    try {
      const result = await fetch("/api/llm-explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consent: true,
          api_key: apiKey,
          question,
          context: llmContext(context)
        })
      });
      const data = await result.json();
      if (!result.ok) throw new Error(data.error || "HTTP " + result.status);
      response.textContent = data.reply;
    } catch (error) {
      console.error("Optional LLM request failed.", error);
      response.textContent = t("assistantLlmError", { error: error.message }) + " " + deterministicAnswer(context, question);
    }
  }));

  window.FocusAssistant = { setExplanation };
})();

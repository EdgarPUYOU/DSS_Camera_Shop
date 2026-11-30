/* TOPSIS uses vector normalization and weighted Euclidean distances.
   SAW separately uses min-max utility so its 0..1 scores are comparable. */
(function () {
  function rank(cameras, criteria, weights) {
    if (!cameras.length) return [];
    if (!criteria.length) return cameras.map(camera => ({ camera, topsis: 0.5, saw: 0.5 }));

    const normalized = criteria.map((criterion, column) => {
      const norm = Math.sqrt(cameras.reduce((sum, camera) => sum + Math.pow(Number(camera.values[criterion.id]) || 0, 2), 0));
      return cameras.map(camera => norm ? (Number(camera.values[criterion.id]) || 0) / norm : 0);
    });
    const weighted = normalized.map((values, column) => values.map(value => value * weights[column]));
    const positiveIdeal = criteria.map((criterion, column) => criterion.direction === "min" ? Math.min(...weighted[column]) : Math.max(...weighted[column]));
    const negativeIdeal = criteria.map((criterion, column) => criterion.direction === "min" ? Math.max(...weighted[column]) : Math.min(...weighted[column]));

    const utilities = criteria.map(criterion => {
      const values = cameras.map(camera => Number(camera.values[criterion.id]) || 0);
      const min = Math.min(...values);
      const max = Math.max(...values);
      return values.map(value => max === min ? 1 : criterion.direction === "min" ? (max - value) / (max - min) : (value - min) / (max - min));
    });

    return cameras.map((camera, row) => {
      const distance = ideal => Math.sqrt(weighted.reduce((sum, column, index) => sum + Math.pow(column[row] - ideal[index], 2), 0));
      const positiveDistance = distance(positiveIdeal);
      const negativeDistance = distance(negativeIdeal);
      const denominator = positiveDistance + negativeDistance;
      const topsis = denominator ? negativeDistance / denominator : 0.5;
      const saw = utilities.reduce((sum, column, index) => sum + column[row] * weights[index], 0);
      return { camera, topsis, saw };
    }).sort((a, b) => b.topsis - a.topsis);
  }

  window.TOPSIS = { rank };
})();

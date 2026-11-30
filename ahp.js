/* AHP utilities: normalized client ratings and Saaty pairwise consistency. */
(function () {
  function weightsFromRatings(ratings) {
    const total = ratings.reduce((sum, value) => sum + value, 0);
    if (!ratings.length || total <= 0) return ratings.map(() => ratings.length ? 1 / ratings.length : 0);
    return ratings.map(value => value / total);
  }

  function pairwiseWeights(matrix) {
    const size = matrix.length;
    if (!size) return { weights: [], consistencyRatio: 0, lambdaMax: 0 };
    const geometricMeans = matrix.map(row => Math.pow(row.reduce((product, value) => product * value, 1), 1 / size));
    const total = geometricMeans.reduce((sum, value) => sum + value, 0);
    const weights = geometricMeans.map(value => value / total);
    const lambdaMax = matrix.reduce((sum, row, index) => {
      const weightedRow = row.reduce((rowSum, value, column) => rowSum + value * weights[column], 0);
      return sum + weightedRow / weights[index];
    }, 0) / size;
    const consistencyIndex = size <= 1 ? 0 : (lambdaMax - size) / (size - 1);
    const randomIndex = ({ 1: 0, 2: 0, 3: 0.58, 4: 0.90, 5: 1.12, 6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45 })[size] || 1.49;
    const consistencyRatio = randomIndex === 0 ? 0 : consistencyIndex / randomIndex;
    return { weights, consistencyRatio, lambdaMax };
  }

  window.AHP = { weightsFromRatings, pairwiseWeights };
})();

const { SENTIMENT } = require("./constants");

const positiveKeywords = [
  "good",
  "great",
  "excellent",
  "helpful",
  "quick",
  "satisfied",
  "resolved",
  "thanks"
];

const negativeKeywords = [
  "bad",
  "poor",
  "slow",
  "late",
  "terrible",
  "unsatisfied",
  "worst",
  "angry"
];

const detectSentiment = (text = "") => {
  const normalized = text.toLowerCase();
  const positiveScore = positiveKeywords.filter((word) => normalized.includes(word)).length;
  const negativeScore = negativeKeywords.filter((word) => normalized.includes(word)).length;

  if (positiveScore > negativeScore) {
    return SENTIMENT.POSITIVE;
  }

  if (negativeScore > positiveScore) {
    return SENTIMENT.NEGATIVE;
  }

  return SENTIMENT.NEUTRAL;
};

module.exports = detectSentiment;

const spotTheDiagnosis = require('./spot-the-diagnosis');
const ecgOrArt = require('./ecg-or-art');
const speedSuture = require('./speed-suture');
const steadyHand = require('./steady-hand');
const dueDatePredictor = require('./due-date-predictor');
const babyNameOrTerm = require('./baby-name-or-term');
const milestoneQuiz = require('./milestone-quiz');
const eyeTest = require('./eye-test');
const tuningFork = require('./tuning-fork');

const games = {
  'general-medicine-1': spotTheDiagnosis,
  'general-medicine-2': ecgOrArt,
  'general-surgery-1': speedSuture,
  'general-surgery-2': steadyHand,
  'obg-1': dueDatePredictor,
  'obg-2': babyNameOrTerm,
  'paediatrics': milestoneQuiz,
  'ophthalmology': eyeTest,
  'ent': tuningFork,
};

module.exports = games;

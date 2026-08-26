import { toLonLat } from "ol/proj.js";

// Comprehensive state-to-capital mapping dictionary registry
export const STATE_DATA = {
  "Alabama": "Montgomery", "Alaska": "Juneau", "Arizona": "Phoenix", "Arkansas": "Little Rock",
  "California": "Sacramento", "Colorado": "Denver", "Connecticut": "Hartford", "Delaware": "Dover",
  "Florida": "Tallahassee", "Georgia": "Atlanta", "Hawaii": "Honolulu", "Idaho": "Boise",
  "Illinois": "Springfield", "Indiana": "Indianapolis", "Iowa": "Des Moines", "Kansas": "Topeka",
  "Kentucky": "Frankfort", "Louisiana": "Baton Rouge", "Maine": "Augusta", "Maryland": "Annapolis",
  "Massachusetts": "Boston", "Michigan": "Lansing", "Minnesota": "St. Paul", "Mississippi": "Jackson",
  "Missouri": "Jefferson City", "Montana": "Helena", "Nebraska": "Lincoln", "Nevada": "Carson City",
  "New Hampshire": "Concord", "New Jersey": "Trenton", "New Mexico": "Santa Fe", "New York": "Albany",
  "North Carolina": "Raleigh", "North Dakota": "Bismarck", "Ohio": "Columbus", "Oklahoma": "Oklahoma City",
  "Oregon": "Salem", "Pennsylvania": "Harrisburg", "Rhode Island": "Providence", "South Carolina": "Columbia",
  "South Dakota": "Pierre", "Tennessee": "Nashville", "Texas": "Austin", "Utah": "Salt Lake City",
  "Vermont": "Montpelier", "Virginia": "Richmond", "Washington": "Olympia", "West Virginia": "Charleston",
  "Wisconsin": "Madison", "Wyoming": "Cheyenne"
};

export const US_STATES = Object.keys(STATE_DATA);

function pickTarget(exclude) {
  const pool = US_STATES.filter((name) => name !== exclude);
  return pool[Math.floor(Math.random() * pool.length)];
}

// Helper to generate 1 correct + 2 random incorrect capital choices
function generateCapitalOptions(correctState) {
  const correctCapital = STATE_DATA[correctState];
  const allCapitals = Object.values(STATE_DATA).filter(c => c !== correctCapital);
  
  // Scramble two random incorrect answers
  const choices = [];
  while (choices.length < 2) {
    const randomCap = allCapitals[Math.floor(Math.random() * allCapitals.length)];
    if (!choices.includes(randomCap)) choices.push(randomCap);
  }
  choices.push(correctCapital);
  
  // Shuffle option array order organically
  return choices.sort(() => Math.random() - 0.5);
}

export const quizBundle = {
  name: "quiz",

  getInitialState: () => ({
    target: "Ohio",
    phase: "guessing-state", // "guessing-state" | "guessing-capital" | "correct" | "revealed"
    chancesLeft: 3,
    lastGuess: null,
    score: 0,
    rounds: 0,
    capitalOptions: [],     // Shuffled array of 3 string items
  }),

  reducer: (state, { type, payload }) => {
    if (!state) state = quizBundle.getInitialState();

    switch (type) {
      case "QUIZ_STATE_GUESS": {
        if (state.phase !== "guessing-state") return state;
        
        if (payload.correct) {
          return {
            ...state,
            phase: "guessing-capital",
            lastGuess: payload,
            capitalOptions: generateCapitalOptions(state.target),
          };
        }
        
        const left = state.chancesLeft - 1;
        return {
          ...state,
          lastGuess: payload,
          chancesLeft: left,
          phase: left === 0 ? "revealed" : "guessing-state",
          rounds: left === 0 ? state.rounds + 1 : state.rounds,
        };
      }

      case "QUIZ_CAPITAL_GUESS": {
        if (state.phase !== "guessing-capital") return state;

        if (payload.correct) {
          return {
            ...state,
            phase: "correct",
            lastGuess: payload,
            score: state.score + 1,
            rounds: state.rounds + 1,
          };
        }

        const left = state.chancesLeft - 1;
        return {
          ...state,
          lastGuess: payload,
          chancesLeft: left,
          phase: left === 0 ? "revealed" : "guessing-capital",
          rounds: left === 0 ? state.rounds + 1 : state.rounds,
        };
      }

      case "QUIZ_NEW_ROUND":
        return {
          ...state,
          target: payload.target,
          phase: "guessing-state",
          chancesLeft: 3,
          lastGuess: null,
          capitalOptions: [],
        };

      default:
        return state;
    }
  },

  // Base Selector Node Paths
  selectQuizTarget: (state) => state.quiz.target,
  selectQuizPhase: (state) => state.quiz.phase,
  selectQuizChances: (state) => state.quiz.chancesLeft,
  selectQuizLastGuess: (state) => state.quiz.lastGuess,
  selectQuizScore: (state) => state.quiz.score,
  selectQuizRounds: (state) => state.quiz.rounds,
  selectQuizCapitalOptions: (state) => state.quiz.capitalOptions,

  // Action Creators
  doQuizGuess: (name, coordinate) => ({ dispatch, store }) => {
    // Only map clicks matter during the state identifying loop phase
    if (store.selectQuizPhase() !== "guessing-state") return;
    
    const targetState = store.selectQuizTarget();
    const correct = name === targetState;
    const [lon, lat] = toLonLat(coordinate);
    
    dispatch({
      type: "QUIZ_STATE_GUESS",
      payload: { name, correct, lat, lon },
    });

    if (store.doFccLookup) {
      store.doFccLookup(coordinate);
    }
  },

  // Newly requested method to handle capital select button click actions
  doQuizCapitalGuess: (chosenCapital) => ({ dispatch, store }) => {
    if (store.selectQuizPhase() !== "guessing-capital") return;

    const currentTargetState = store.selectQuizTarget();
    const correctCapital = STATE_DATA[currentTargetState];
    const correct = chosenCapital === correctCapital;

    dispatch({
      type: "QUIZ_CAPITAL_GUESS",
      payload: { name: chosenCapital, correct },
    });
  },

  doQuizNext: () => ({ dispatch, store }) => {
    const currentTarget = store.selectQuizTarget();
    dispatch({ 
      type: "QUIZ_NEW_ROUND", 
      payload: { target: pickTarget(currentTarget) } 
    });
  },
};

export default quizBundle;

import { composeBundles } from "redux-bundler";
import  quizBundle  from "./bundles/quiz-bundle.js";
import  fccBundle  from "./bundles/fcc-bundle.js";

// Instantiates the singleton app store instance
export const store = composeBundles(quizBundle, fccBundle)();

export default store;

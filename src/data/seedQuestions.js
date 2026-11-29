import { HTML_QUESTIONS } from './questions/html.js';
import { CSS_QUESTIONS } from './questions/css.js';
import { JAVASCRIPT_QUESTIONS } from './questions/javascript.js';
import { REACT_QUESTIONS } from './questions/react.js';
import { SQL_QUESTIONS } from './questions/sql.js';
import { LOGICAL_REASONING_QUESTIONS } from './questions/logicalReasoning.js';
import { QUANTITATIVE_QUESTIONS } from './questions/quantitativeAptitude.js';

export const SEED_QUESTIONS = [
  ...HTML_QUESTIONS,
  ...CSS_QUESTIONS,
  ...JAVASCRIPT_QUESTIONS,
  ...REACT_QUESTIONS,
  ...SQL_QUESTIONS,
  ...LOGICAL_REASONING_QUESTIONS,
  ...QUANTITATIVE_QUESTIONS,
];

import h1 from './h1.js';
import h2 from './h2.js';
import h3 from './h3.js';
import h4 from './h4.js';
import h5 from './h5.js';
import h6 from './h6.js';
import h7 from './h7.js';
import h8 from './h8.js';
import h9 from './h9.js';
import h10 from './h10.js';

export const CASOS = [h1, h2, h3, h4, h5, h6, h7, h8, h9, h10];
export const casoPorHeuristica = (id) => CASOS.find((c) => c.heuristica === id);

// Upright screens get their own camera shots and layout; touch devices get lighter rendering.
export const tall = innerWidth / innerHeight < 0.9;
export const lite = matchMedia('(pointer: coarse)').matches;

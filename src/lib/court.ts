// The rules of the basketball game.
// Positions use the units of the drawing: 500 wide, 470 high.

const hoop = { x: 250, y: 52 };

export type Score = { points: number; made: number; taken: number; threesMade: number; threesTaken: number };

export const newScore: Score = { points: 0, made: 0, taken: 0, threesMade: 0, threesTaken: 0 };

/** The three-point line is straight in the corners and round in front of the hoop, like the drawing. */
export function pointsFor(x: number, y: number): 2 | 3 {
  const outside = y <= 140 ? x < 30 || x > 470 : Math.hypot(x - 250, y - 50.5) > 237.5;
  return outside ? 3 : 2;
}

/** How often a shot from this place goes in: 1 is always, 0 is never. */
export function chanceFor(x: number, y: number): number {
  if (Math.hypot(x - hoop.x, y - hoop.y) < 90) return 0.7;
  return pointsFor(x, y) === 3 ? 0.38 : 0.48;
}

export function addShot(score: Score, x: number, y: number, made: boolean): Score {
  const points = pointsFor(x, y);
  const three = points === 3;
  return {
    points: score.points + (made ? points : 0),
    made: score.made + (made ? 1 : 0),
    taken: score.taken + 1,
    threesMade: score.threesMade + (three && made ? 1 : 0),
    threesTaken: score.threesTaken + (three ? 1 : 0),
  };
}

/** For visitors who cannot see the court. */
export function describeShot({ points, made, taken }: Score, wentIn: boolean): string {
  return `Shot ${taken}: ${wentIn ? 'made' : 'missed'}. ${points} points, ${made} of ${taken} made.`;
}

/** A place in front of the hoop, for the button "Take a shot". */
export function randomSpot(random: () => number = Math.random): { x: number; y: number } {
  const angle = Math.PI * (0.08 + random() * 0.84);
  const distance = 30 + random() * 240;
  return { x: hoop.x + Math.cos(angle) * distance * 0.85, y: hoop.y + Math.sin(angle) * distance };
}

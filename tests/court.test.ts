import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addShot, chanceFor, describeShot, newScore, pointsFor, randomSpot } from '../src/lib/court.ts';

test('a shot from outside the three-point line is worth three', () => {
  assert.equal(pointsFor(250, 60), 2); // at the hoop
  assert.equal(pointsFor(30, 100), 2); // on the line, in the corner
  assert.equal(pointsFor(29, 100), 3); // left corner
  assert.equal(pointsFor(470, 100), 2);
  assert.equal(pointsFor(471, 100), 3); // right corner
  assert.equal(pointsFor(250, 287), 2); // just inside the top of the arc
  assert.equal(pointsFor(250, 289), 3); // just outside
});

test('shots from farther away go in less often', () => {
  assert.equal(chanceFor(250, 100), 0.7); // close
  assert.equal(chanceFor(250, 200), 0.48); // middle
  assert.equal(chanceFor(250, 350), 0.38); // behind the line
});

test('the score adds up', () => {
  let score = newScore;
  score = addShot(score, 250, 60, true); // two points
  score = addShot(score, 250, 350, true); // three points
  score = addShot(score, 250, 350, false);
  score = addShot(score, 250, 200, false);
  assert.deepEqual(score, { points: 5, made: 2, taken: 4, threesMade: 1, threesTaken: 2 });
  assert.equal(newScore.taken, 0, 'a new visit must start at zero');
});

test('a visitor who cannot see the court hears what happened', () => {
  const first = addShot(newScore, 250, 350, true);
  assert.equal(describeShot(first, true), 'Shot 1: made. 3 points, 1 of 1 made.');
  const second = addShot(first, 250, 60, false);
  assert.equal(describeShot(second, false), 'Shot 2: missed. 3 points, 1 of 2 made.');
});

test('the button always shoots from a place on the court', () => {
  for (const turn of [0, 0.5, 0.999999]) {
    for (const distance of [0, 0.5, 0.999999]) {
      const numbers = [turn, distance];
      const { x, y } = randomSpot(() => numbers.shift()!);
      assert.ok(x > 1 && x < 499 && y > 1 && y < 469, `${x}, ${y}`);
    }
  }
});

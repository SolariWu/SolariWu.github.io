import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tileOpacities } from '../src/lib/tile.ts';

test('in the small grid, a word looks only at itself and at earlier words', () => {
  for (const time of [0, 1, 2, 50]) {
    const grid = tileOpacities(time);
    assert.equal(grid.length, 36);
    grid.forEach((opacity, i) => {
      const [row, column] = [Math.floor(i / 6), i % 6];
      if (column > row) assert.equal(opacity, 0.06, `row ${row}, column ${column} looks ahead`);
      assert.ok(opacity >= 0.06 && opacity <= 1);
    });
    assert.ok(Math.max(...grid) > 0.5, 'nothing stands out');
  }
});

test('the small grid changes over time', () => {
  assert.notDeepEqual(tileOpacities(0), tileOpacities(1));
});

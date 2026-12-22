import test from 'node:test';import assert from 'node:assert/strict';
import {CREATORS,DEFAULT_CREATOR_MODEL,resolveCreator,sceneToObj} from '../index.js';
test('creator connected to all five models',()=>{assert.deepEqual(Object.keys(CREATORS),['rowdy-1.0','rowdy-1.5','rowdy-2.0','rowdy-2.5','rowdy-3.0']);assert.equal(DEFAULT_CREATOR_MODEL,'rowdy-3.0');const scene=resolveCreator('rowdy-3.0').buildScene('gold rocket and mountain');assert.ok(scene.objects.length>=10);assert.match(sceneToObj(scene),/^#/);assert.match(resolveCreator('nope').generateGame('Demo'),/canvas/);});

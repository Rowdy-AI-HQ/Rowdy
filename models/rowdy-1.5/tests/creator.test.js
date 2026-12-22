import test from 'node:test';import assert from 'node:assert/strict';
import {buildScene,sceneToObj} from '../3d/scene.js';
import {generateGame} from '../game/generate.js';
import {createGithubRepo} from '../github/repo.js';
test('Rowdy 1.5 3D scene + OBJ',()=>{const s=buildScene('a red castle with trees at night');assert.equal(s.model,'rowdy-1.5');assert.ok(s.objects.length>3);assert.match(sceneToObj(s),/\nv /);});
test('Rowdy 1.5 playable game HTML',()=>{const html=generateGame('Star Fox Adventure');assert.match(html,/canvas/);assert.match(html,/Score/);assert.match(html,/rowdy-1.5/);});
test('Rowdy 1.5 GitHub repo needs confirm + server',async()=>{await assert.rejects(()=>createGithubRepo({name:'demo'}),/confirmation_required/);await assert.rejects(()=>createGithubRepo({name:'demo',confirmed:true}),/server_endpoint_required/);let sent;const fetchImpl=async(u,i)=>{sent={u,body:JSON.parse(i.body)};return {ok:true,json:async()=>({html_url:'https://github.com/you/demo'})};};const r=await createGithubRepo({name:'demo',confirmed:true},{endpoint:'https://example.test',fetchImpl});assert.equal(sent.body.model,'rowdy-1.5');assert.match(r.html_url,/demo/);});

import {buildScene as s10} from '../rowdy-1.0/3d/scene.js';import {buildScene as s15} from '../rowdy-1.5/3d/scene.js';import {buildScene as s20} from '../rowdy-2.0/3d/scene.js';import {buildScene as s25} from '../rowdy-2.5/3d/scene.js';import {buildScene as s30,sceneToObj} from '../rowdy-3.0/3d/scene.js';
import {generateGame as g10} from '../rowdy-1.0/game/generate.js';import {generateGame as g15} from '../rowdy-1.5/game/generate.js';import {generateGame as g20} from '../rowdy-2.0/game/generate.js';import {generateGame as g25} from '../rowdy-2.5/game/generate.js';import {generateGame as g30} from '../rowdy-3.0/game/generate.js';
export const CREATORS={'rowdy-1.0':{buildScene:s10,generateGame:g10},'rowdy-1.5':{buildScene:s15,generateGame:g15},'rowdy-2.0':{buildScene:s20,generateGame:g20},'rowdy-2.5':{buildScene:s25,generateGame:g25},'rowdy-3.0':{buildScene:s30,generateGame:g30}};
export const DEFAULT_CREATOR_MODEL='rowdy-3.0';
export function resolveCreator(id){return CREATORS[id]||CREATORS[DEFAULT_CREATOR_MODEL];}
export {sceneToObj};

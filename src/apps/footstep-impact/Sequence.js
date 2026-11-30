import {deriveSeed} from '../../foundation/random.js';
import {evaluate} from '../../domains/procedural/Sequence/Evaluate.js';
import {algorithms} from '../../domains/procedural/Sequence/Registry.js';
import {composeAtlas} from '../../domains/procedural/Texture/Atlas.js';
import {materialRecipe} from '../../domains/procedural/Material/Recipe.js';
import {effectRecipe} from '../../domains/procedural/VFX/Recipe.js';
import {normalize} from './Parameters.js';
import {maskNames,maskProfile} from './MaskProfiles.js';
import {colors,effects} from './Profiles.js';
export function maskSequence(prefix){const s=(id,algorithm,inputs)=>({id:`${prefix}.${id}`,algorithm,version:'1.0.0',inputs});const n=id=>`${prefix}.${id}`;return [s('shape','shape.distance',{profile:n('profile')}),s('noise','math.noise.fractal2d',{seed:n('seed')}),s('perturbed','field.perturb',{shape:n('shape'),noise:n('noise'),profile:n('profile')}),s('coverage','field.coverage',{shape:n('perturbed'),profile:n('profile')}),s('alpha','field.modulate',{mask:n('coverage'),noise:n('noise'),profile:n('profile')}),s('image','texture.rasterize',{field:n('alpha'),size:'size'}),s('validation','texture.validate-mask',{image:n('image')})];}
export function generate(request={},signal){const {size,seed}=normalize(request),inputs={size:{type:'number',value:size}};for(const name of maskNames){inputs[`${name}.profile`]={type:'object',value:maskProfile(name,seed)};inputs[`${name}.seed`]={type:'seed',value:deriveSeed(seed,name)};}
const {values,receipts}=evaluate({steps:maskNames.flatMap(maskSequence),inputs,algorithms,signal});const images=Object.fromEntries(maskNames.map(name=>[name,values.get(`${name}.image`)])),validation=Object.fromEntries(maskNames.map(name=>[name,values.get(`${name}.validation`)]));if(Object.values(validation).some(v=>!v.valid))throw new Error(`Mask validation failed: ${Object.entries(validation).filter(([,v])=>!v.valid).map(([n])=>n).join(', ')}`);
const atlas=composeAtlas(images),materials=materialRecipe({colors}),effectProfiles=effectRecipe({effects,materials,tiles:atlas.tiles});return {seed,size,images,atlas,materials,effectProfiles,validation,receipts};}

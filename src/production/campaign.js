/** Reproducible multi-Kit production recipes. Art approval remains external. */
import { normalizeParameters, randomizeParameters } from '../contracts.js';
import { deriveSeed, createSeededRandom } from '../foundation/random.js';
import { sha256 } from '../foundation/hash.js';
import { produceVariants } from './variants.js';
export const CAMPAIGN_SCHEMA='nexusfactory.campaign/1';
export function compileCampaign(registry,recipe){
 if(registry?.capabilityGraph?.valid!==true||recipe?.schemaVersion!==CAMPAIGN_SCHEMA||typeof recipe.seed!=='string'||!recipe.seed.trim()||!Array.isArray(recipe.jobs)||!recipe.jobs.length)throw Error('Invalid campaign or registry');
 const ids=new Set();let total=0;
 const jobs=recipe.jobs.map(job=>{const m=registry.kits.find(k=>k.id===job.kitId);if((m?.producer??m)?.lifecycle&&(m.producer??m).lifecycle.stage!=="curated")throw Error("Production requires a curated version of "+job.kitId);if(!m||!m.provides.includes(`export:${job.format}`)||!['png','glb','atlas','json'].includes(job.format))throw Error(`Invalid Kit/export: ${job.kitId}`);if(!/^[a-zA-Z0-9_-]{1,80}$/.test(job.id??'')||ids.has(job.id)||!Number.isInteger(job.count)||job.count<1||job.count>10000)throw Error('Invalid or duplicate job identity/count');ids.add(job.id);total+=job.count;if(total>10000)throw Error('Campaign limit is 10000 attempts');const schema=m.parameterSchema??[],keys=new Set(schema.map(p=>p.id));const vary=job.vary??[];if(!Array.isArray(vary)||new Set(vary).size!==vary.length||vary.some(k=>!keys.has(k))||Object.keys(job.params??{}).some(k=>!keys.has(k)))throw Error('Unknown/duplicate parameter');return {id:job.id,kitId:m.id,manifestFingerprint:m.contentFingerprint,format:job.format,count:job.count,params:normalizeParameters(schema,job.params??{}),vary,schema};});
 const plan={schemaVersion:CAMPAIGN_SCHEMA,seed:recipe.seed,registryIntegrity:registry.integrity,total,jobs};return {...plan,planHash:sha256(plan)};
}
export function candidateRequest(plan,job,index){if(!Number.isInteger(index)||index<0||index>=job.count)throw RangeError('Index outside job');const seed=deriveSeed(plan.seed,`${job.id}:${index}`);const params=randomizeParameters({schema:job.schema,input:job.params,parameterIds:job.vary,random:createSeededRandom(deriveSeed(seed,'parameters'))});return {seed,params};}
/** One candidate at a time; durable IO belongs to the caller. */
export async function* campaignCandidates(plan,loadKit,{completed=new Set(),seen=new Set(),signal}={}){
 for(const job of plan.jobs){if(signal?.aborted)return;const kit=await loadKit(job.kitId);const manifest=await kit.services.describe();if(manifest.lifecycle&&manifest.lifecycle.stage!=="curated")throw Error("Unapproved production candidate");if(manifest.contentFingerprint!==job.manifestFingerprint)throw Error(`Manifest mismatch: ${job.kitId}`);
 for(let index=0;index<job.count;index++){if(signal?.aborted)return;const id=`${job.id}-${String(index+1).padStart(5,'0')}`;if(completed.has(id))continue;const request=candidateRequest(plan,job,index);for await(const item of produceVariants(kit,{...request,count:1,format:job.format,signal})){if(item.status==='validated'){if(seen.has(item.receipt.contentHash)){yield {id,jobId:job.id,index,kitId:job.kitId,status:'duplicate',receipt:item.receipt};continue;}seen.add(item.receipt.contentHash);}yield {...item,id,jobId:job.id,index,kitId:job.kitId};}}
 }
}

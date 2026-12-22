import {model} from '../index.js';
// Creates a GitHub repo through YOUR server-side endpoint. The GitHub OAuth
// token lives only on that server; never put a token in a page.
export async function createGithubRepo(request,options={}){if(!request||!request.name)throw new Error('repo_name_required');if(request.confirmed!==true)throw new Error('confirmation_required: confirm before creating the repository');const endpoint=options.endpoint||request.endpoint;if(!endpoint)throw new Error('server_endpoint_required: set up your OAuth/token server endpoint first');const fetchImpl=options.fetchImpl||globalThis.fetch;const r=await fetchImpl(endpoint.replace(/\/$/,'')+'/github/repos',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:request.name,description:request.description||'',private:!!request.private,model:model.id,confirmed:true})});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||('HTTP '+r.status));return d;}
export const githubSetup={model:model.id,serverSide:true,tokenInPage:false,confirmBeforeCreate:true,endpoint:'POST /github/repos on your own server'};
export default createGithubRepo;

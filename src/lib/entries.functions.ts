import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Match } from "@/components/come/MatchCard";
import { megaKey } from "./mega";
import { validatePaidTeam, PAID_ENTRY_FEE } from "./entry-rules";
import type { Contest, ContestEntry } from "./contest-model";
import { megaRupees } from "./prize-breakup";
import { referenceTopPrizes, payoutDistribution } from "./winning-calculator";
import { screenshotSquad } from "./reference-squad";
import { templateBySlug, templatePayout } from "./contest-catalog";
import { matchTemplate, matchMega } from "./reference-contests";
import { savedSquadPlayer } from './player-presentation';
import { assertActiveAccount } from './account-safety';

export const preparePaidContest = createServerFn({method:"POST"}).middleware([requireSupabaseAuth])
 .validator((d:{match:Match;slug?:string})=>{if(d.slug&&d.slug!=="mega"&&!matchTemplate(d.match,d.slug)&&!templateBySlug(d.slug))throw new Error("Unknown contest");return d;}).handler(async({data,context})=>{
  await assertActiveAccount(context);
  const provider=data.match.providerId || data.match.id;
  const tpl=data.slug&&data.slug!=="mega"?(matchTemplate(data.match,data.slug)??templateBySlug(data.slug)):undefined;
  const byKind=(q:any)=>tpl?q.eq("contest_slug",tpl.slug):q.is("contest_slug",null).eq("entry_fee",49);
  const key=process.env["CRICKETDATA_API_KEY"];
  // Fast path: an existing open contest for this fixture needs no provider round-trip.
  if((data.match.start??0)>Date.now()){const openQ=context.supabase.from("match_contests").select("*").eq("match_key",megaKey(data.match)).eq("private_testing",false).is("finalized_at",null);const {data:open}=await byKind(openQ).limit(1).maybeSingle();if(open&&((open.match as unknown as Match)?.start??0)>Date.now())return open as unknown as Contest;}
  // Cricbuzz-only fixtures (cb-<id>, used when CricketData has no entry) open while their listed start is in the future.
  const cbOnly=/^cb-\d+$/.test(provider)&&(data.match.start??0)>Date.now();
  if (!cbOnly&&(!key || !/^[\da-f-]{36}$/i.test(provider))) throw new Error("Provider match unavailable");
  const info=cbOnly?{status:"success",data:{dateTimeGMT:new Date(data.match.start!).toISOString(),teams:[data.match.a.name,data.match.b.name],matchStarted:false,matchEnded:false}}:await fetch(`https://api.cricapi.com/v1/match_info?apikey=${key}&id=${encodeURIComponent(provider)}`).then(r=>r.json()).catch(()=>({})) as {status?:string;data?:{matchStarted?:boolean;matchEnded?:boolean;dateTimeGMT?:string;teams?:string[];status?:string;score?:unknown[]}};
  if(info.status!=="success"||!info.data?.dateTimeGMT||!info.data.teams?.length) throw new Error("Match details unavailable");
  if(!info.data.teams.includes(data.match.a.name)||!info.data.teams.includes(data.match.b.name)) throw new Error("Match identity does not match provider");
  const start=Date.parse(info.data.dateTimeGMT.replace(/Z$/," ").trim()+"Z");
  if((await import("./cricket.functions")).hasBegun(info.data)||info.data.matchEnded) throw new Error("Contest entry closed");
  // Delayed start (rain etc.): provider says not started, so keep entry open in 15-min steps.
  const open=start>Date.now()?start:Date.now()+15*60_000;
  const match={...data.match,id:provider,providerId:provider,start:open}; const matchKey=megaKey(match);
  const {data:found}=await byKind(context.supabase.from("match_contests").select("*").eq("match_key",matchKey).eq("private_testing",false).is("finalized_at",null)).limit(1).maybeSingle();
  if(found){
    if(((found.match as unknown as Match)?.start??0)<=Date.now()){const {supabaseAdmin}=await import("@/integrations/supabase/client.server");const {data:upd}=await supabaseAdmin.from("match_contests").update({match:{...(found.match as object),start:open,time:data.match.time==="Live"?"":(found.match as unknown as Match).time} as never,updated_at:new Date().toISOString()}).eq("id",found.id).select("*").single();return (upd??found) as unknown as Contest;}
    return found as unknown as Contest;
  }
  if(tpl){
    const {supabaseAdmin}=await import("@/integrations/supabase/client.server");
    const {data:row,error}=await supabaseAdmin.from("match_contests").insert({match_key:matchKey,provider_id:provider,match:match as never,title:tpl.kind,prize:`₹${tpl.pool.toLocaleString("en-IN")}`,entry_fee:tpl.entry,total_spots:tpl.spots,entries:[],private_testing:false,contest_slug:tpl.slug,payout_config:templatePayout(tpl) as never}).select("*").maybeSingle();
    if(error?.code==="23505"){const {data:existing}=await byKind(context.supabase.from("match_contests").select("*").eq("match_key",matchKey).eq("private_testing",false).is("finalized_at",null)).limit(1).maybeSingle();if(existing)return existing as unknown as Contest;}
    if(error||!row) throw new Error("Could not prepare contest");return row as unknown as Contest;
  }
  const {data:settings}=await context.supabase.from("app_settings").select("match_megas").eq("id",1).single();
  // Original app's Mega for this match (copied list) wins over the admin default.
  const ref=matchMega(match);
  const prize=ref?`₹${(ref.pool/1e5).toFixed(2)} Lakhs`:((settings?.match_megas as Record<string,string> | undefined)?.[matchKey] || "₹39.20 Lakhs");
  const pool=ref?ref.pool:megaRupees(prize); const spots=ref?ref.spots:Math.max(100000,Math.ceil(pool/(49*0.8)));
  const {supabaseAdmin}=await import("@/integrations/supabase/client.server");
  const {data:row,error}=await supabaseAdmin.from("match_contests").insert({match_key:matchKey,provider_id:provider,match:match as never,title:"Guaranteed",prize,entry_fee:PAID_ENTRY_FEE,total_spots:spots,entries:[],private_testing:false,payout_config:(()=>{const base={totalTeams:spots,entryFee:49,poolPercent:80,fixedPool:pool};if(ref){const cfg={...base,poolPercent:100,firstPrize:ref.first};let ok=cfg as typeof base;try{payoutDistribution(cfg);ok=cfg;}catch{}return {...ok,board:{filled:Math.max(0,ref.spots-ref.left)},display:{winPct:ref.winPct,maxPool:ref.maxPool,first:ref.first}};}const topPrizes=referenceTopPrizes(base);return topPrizes?{...base,topPrizes}:base;})()}).select("*").maybeSingle();
  if(error?.code==="23505") { const {data:existing}=await context.supabase.from("match_contests").select("*").eq("match_key",matchKey).eq("private_testing",false).is("contest_slug",null).eq("entry_fee",49).limit(1).maybeSingle();if(existing)return existing as unknown as Contest; }
  if(error||!row) throw new Error("Could not prepare paid contest");return row as unknown as Contest;
 });
type ContestPlayerLike={id:string;name:string;role?:"WK"|"BAT"|"AR"|"BOWL";side?:string;credits?:number;image?:string};
export const savePaidTeam=createServerFn({method:"POST"}).middleware([requireSupabaseAuth])
 .validator((d:{match:Match;entry:ContestEntry})=>{validatePaidTeam(d.entry);return d;}).handler(async({data,context})=>{
  await assertActiveAccount(context);
  const key=process.env["CRICKETDATA_API_KEY"];
  const provider=data.match.providerId||data.match.id;
  const raw=key?await fetch(`https://api.cricapi.com/v1/match_squad?apikey=${key}&id=${encodeURIComponent(provider)}`).then(r=>r.json()).catch(()=>({})) as {data?:{teamName?:string;players?:{id?:string;name?:string;role?:string;credits?:number}[]}[]}:{};
  const providerSquad=(raw.data??[]).flatMap(t=>(t.players??[]).flatMap(p=>p.id&&p.name&&p.role&&p.credits!==undefined?[{id:p.id,name:p.name,role:/keeper/i.test(p.role)?"WK" as const:/allround|all.round/i.test(p.role)?"AR" as const:/bowl/i.test(p.role)?"BOWL" as const:"BAT" as const,side:t.teamName??"",credits:p.credits}]:[]));
  const past=!providerSquad.length&&key?(await (await import("./cricket.functions")).pastLineupSquad(key,provider)).filter(p=>p.role):[];
  let cached:typeof providerSquad=[];
  if(!providerSquad.length&&!past.length){const {supabaseAdmin:adm}=await import("@/integrations/supabase/client.server");const {data:c}=await adm.from("provider_cache").select("data").eq("key",`squad:${provider}`).maybeSingle();cached=((c?.data as unknown as typeof providerSquad)??[]).filter(p=>p.role&&Number.isFinite(p.credits));}
  if(!providerSquad.length&&!past.length&&!cached.length){const {cricbuzzSquad}=await import("./cricket.functions");cached=(await cricbuzzSquad([data.match.a.name,data.match.b.name],[data.match.a.code,data.match.b.code],data.match.start??0)).filter(p=>p.role&&Number.isFinite(p.credits)) as typeof cached;}
  const {applyReferenceStats}=await import("./reference-stats");
  const canonical=applyReferenceStats<ContestPlayerLike>(providerSquad.length&&providerSquad.every(p=>p.role&&Number.isFinite(p.credits))?providerSquad:past.length?past:cached.length?cached:screenshotSquad(data.match),[data.match.a.code,data.match.b.code],data.match.start??0);
  if(!canonical.length) throw new Error("Verified player roles and credits are not available for this match yet");
  const players=data.entry.players.map(p=>canonical.find(x=>x.id===p.id&&x.name===p.name));
  if(players.some(p=>!p))throw new Error("Selected player is not in the verified match squad");
  const checked={...data.entry,players:players.filter((p):p is NonNullable<typeof p>=>!!p).map(savedSquadPlayer)};
  validatePaidTeam(checked);
  const {data:profile}=await context.supabase.from("profiles").select("username,short_id,user_code").eq("id",context.userId).single();
  if(!profile) throw new Error("Account unavailable");
  const id=crypto.randomUUID(); const entry={...checked,id,userId:context.userId,user:profile.username||`User${profile.short_id}`,code:(profile.user_code??"").trim()};
  const {supabaseAdmin}=await import("@/integrations/supabase/client.server");
  const {error}=await supabaseAdmin.from("fantasy_teams").insert({id,user_id:context.userId,match_key:megaKey(data.match),provider_id:data.match.providerId||data.match.id,match:data.match as never,entry:entry as never});
  if(error) throw new Error("Could not save team");return {id,entry};
 });
export const joinPaidContest=createServerFn({method:"POST"}).middleware([requireSupabaseAuth])
  .validator((d:{contestId:string;teamId:string})=>d).handler(async({data,context})=>{
  await assertActiveAccount(context);
  const {data:id,error}=await context.supabase.rpc("join_paid_contest",{_contest:data.contestId,_team:data.teamId});
  if(error)throw new Error(error.message);return {id};
 });
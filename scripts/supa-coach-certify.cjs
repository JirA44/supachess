"use strict";
const fs=require("node:fs");const path=require("node:path");
const checks=[];
function add(name,fn){try{const result=fn();checks.push({name,ok:result===true,detail:result===true?"OK":String(result)});}catch(e){checks.push({name,ok:false,detail:e.message});}}
add("full test suite",()=>process.env.FULL_TEST_STATUS==="success");
add("dedicated SupaCoach tests",()=>process.env.COACH_TEST_STATUS==="success");
add("syntax validation",()=>process.env.SYNTAX_STATUS==="success");
add("longitudinal module exists",()=>fs.existsSync("js/supaCoachLongitudinal.js"));
add("quality module exists",()=>fs.existsSync("js/supaCoachQuality.js"));
add("longitudinal API and 100-game cap",()=>{const s=fs.readFileSync("js/supaCoachLongitudinal.js","utf8");return /LIMIT=100/.test(s)&&/recordGame/.test(s)&&/syncFromLocalGames/.test(s);});
add("quality pipeline has four gates",()=>{const s=fs.readFileSync("js/supaCoachQuality.js","utf8");return ["runChecks","validateGameStore","certify","render"].every(x=>s.includes(x));});
add("index loads modules",()=>{const s=fs.readFileSync("index.html","utf8");return s.includes("supaCoachLongitudinal.js")&&s.includes("supaCoachQuality.js");});
const report={schema:"supachess-ci-certificate-v1",status:checks.every(x=>x.ok)?"CERTIFIED":"NOT_CERTIFIED",issuedAt:new Date().toISOString(),checks,passed:checks.filter(x=>x.ok).length,failed:checks.filter(x=>!x.ok).length,scope:"Static repository checks only. Runtime browser checks are reported separately by the browser quality panel."};
const out="artifacts/supacoach-quality-certificate.json";fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify(report,null,2));if(report.failed)process.exitCode=1;

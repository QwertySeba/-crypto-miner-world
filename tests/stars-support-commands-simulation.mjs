import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { copyFile, rm } from "node:fs/promises";

const source=new URL("../worker.js",import.meta.url);
const isolated=join(tmpdir(),"cmw-stars-support-"+process.pid+".mjs");
await copyFile(source,isolated);
const {handleTelegramUpdate}=await import(pathToFileURL(isolated).href);
const BOT_TOKEN="support-simulation-token";
const SECRET=createHash("sha256").update(BOT_TOKEN).digest("hex");
const sent=[];
globalThis.fetch=async(url,options)=>{
 const body=JSON.parse(options.body);
 sent.push({method:String(url).split("/").pop(),body});
 return new Response(JSON.stringify({ok:true,result:{message_id:1}}),{status:200});
};
let language="ru";
const DB={prepare(sql){return{values:[],bind(...v){this.values=v;return this},async first(){if(sql.includes("SELECT language FROM players"))return{language};throw new Error("Unexpected query: "+sql)}}}};
const env={BOT_TOKEN,SPONSOR_ADMIN_IDS:"123456",DB};
const request=text=>new Request("https://worker.test/telegram/webhook",{method:"POST",headers:{"Content-Type":"application/json","X-Telegram-Bot-Api-Secret-Token":SECRET},body:JSON.stringify({update_id:1,message:{from:{id:987654321,username:"test_user"},chat:{id:987654321,type:"private"},text}})});
try{
 let r=await handleTelegramUpdate(request("/terms"),env);
 assert.equal(r.status,200);
 assert.equal(sent[0].method,"setMyCommands");
 assert.equal(sent.at(-1).method,"sendMessage");
 assert.match(sent[0].body.commands[0].description,/Terms/);
 assert.match(sent.at(-1).body.text,/УСЛОВИЯ ЦИФРОВЫХ ПОКУПОК/);
 assert.match(sent.at(-1).body.text,/\/paysupport/);

 sent.length=0;
 r=await handleTelegramUpdate(request("/paysupport"),env);
 assert.equal(r.status,200);
 assert.match(sent.at(-1).body.text,/tg:\/\/user\?id=123456/);
 assert.match(sent.at(-1).body.text,/Telegram Support/);

 sent.length=0;
 r=await handleTelegramUpdate(request("/paysupport Не начислился Auto-claim после оплаты 250 Stars"),env);
 assert.equal(r.status,200);
 assert.equal(sent.length,2);
 assert.equal(sent[1].body.chat_id,123456);
 assert.match(sent[1].body.text,/PAYMENT SUPPORT/);
 assert.match(sent[1].body.text,/Не начислился Auto-claim/);
 assert.match(sent[2].body.text,/Запрос передан администратору/);

 language="en";sent.length=0;
 r=await handleTelegramUpdate(request("/paysupport"),env);
 assert.equal(r.status,200);
 assert.match(sent.at(-1).body.text,/Crypto Miner World payment support/);
 assert.match(sent.at(-1).body.text,/Telegram Support cannot resolve/);
 console.log("PASS /terms and /paysupport: terms are delivered, support contact is visible, and requests reach configured admins.");
}finally{
 await rm(isolated,{force:true});
}

/* In-memory Firestore stand-in for the design preview only. Seed: window.__seed = {'clients/a@b': {...}} */
const store=new Map(Object.entries(window.__seed||{}));
const listeners=new Set();
const db={type:'firestore'};
function join(a){return a.filter(x=>x!==undefined&&x!==null&&x!=='').join('/');}
export function getFirestore(){return db;} export function initializeFirestore(){return db;}
export function persistentLocalCache(){return{};} export function persistentMultipleTabManager(){return{};}
export function doc(base,...segs){let p;if(base&&base.path!==undefined)p=join([base.path,...segs]);else p=join(segs);if(base&&base.type==='collection'&&!segs.length)p=base.path+'/auto'+Math.random().toString(36).slice(2,9);return{type:'document',path:p,id:p.split('/').pop(),parent:{path:p.split('/').slice(0,-1).join('/')}};}
export function collection(base,...segs){const p=base&&base.path!==undefined?join([base.path,...segs]):join(segs);return{type:'collection',path:p,id:p.split('/').pop()};}
export function collectionGroup(db,id){return{type:'group',path:id,id};}
export function where(f,op,v){return{k:'where',f,op,v};} export function orderBy(f,d){return{k:'order',f,d};} export function limit(n){return{k:'limit',n};}
export function startAfter(){return{k:'noop'};} export function limitToLast(n){return{k:'limit',n};} export function documentId(){return'__id';}
export function query(ref,...cs){return{type:'query',ref,cs};}
function get(o,f){if(f==='__id')return o.__id;return String(f).split('.').reduce((a,k)=>a==null?a:a[k],o);}
function snap(p){const v=store.get(p);const id=p.split('/').pop();return{id,ref:doc(null,...p.split('/')),exists:()=>v!==undefined,data:()=>v===undefined?undefined:JSON.parse(JSON.stringify(v)),get:(f)=>v&&get(v,f),metadata:{fromCache:false,hasPendingWrites:false}};}
function children(path,group){const out=[];for(const k of store.keys()){const parts=k.split('/');if(group?parts[parts.length-2]===path:(parts.slice(0,-1).join('/')===path))out.push(k);}return out;}
function runQuery(q){let ref=q.type==='query'?q.ref:q;const cs=q.type==='query'?q.cs:[];let keys=children(ref.path,ref.type==='group');let rows=keys.map(k=>({k,v:Object.assign({__id:k.split('/').pop()},store.get(k))}));
for(const c of cs){if(c.k==='where'){rows=rows.filter(r=>{const x=get(r.v,c.f);switch(c.op){case'==':return x===c.v;case'!=':return x!==c.v;case'<':return x<c.v;case'<=':return x<=c.v;case'>':return x>c.v;case'>=':return x>=c.v;case'in':return(c.v||[]).includes(x);case'array-contains':return Array.isArray(x)&&x.includes(c.v);case'array-contains-any':return Array.isArray(x)&&x.some(y=>(c.v||[]).includes(y));default:return true;}});}
if(c.k==='order'){rows.sort((a,b)=>{const x=get(a.v,c.f),y=get(b.v,c.f);return(x>y?1:x<y?-1:0)*(c.d==='desc'?-1:1);});}
if(c.k==='limit')rows=rows.slice(0,c.n);}
const docs=rows.map(r=>snap(r.k));return{docs,size:docs.length,empty:!docs.length,forEach:f=>docs.forEach(f),docChanges:()=>docs.map(d=>({type:'added',doc:d}))};}
export async function getDoc(r){return snap(r.path);} export const getDocFromServer=getDoc,getDocFromCache=getDoc;
export async function getDocs(q){return runQuery(q);} export const getDocsFromServer=getDocs;
export async function getCountFromServer(q){const n=runQuery(q).size;return{data:()=>({count:n})};}
function notify(){listeners.forEach(l=>{try{l();}catch(e){}});}
function applyOps(v,cur){const out=Object.assign({},cur||{});for(const k of Object.keys(v)){const x=v[k];const keys=k.split('.');let o=out;for(let i=0;i<keys.length-1;i++){o[keys[i]]=Object.assign({},o[keys[i]]||{});o=o[keys[i]];}const last=keys[keys.length-1];
if(x&&x.__op==='del')delete o[last];else if(x&&x.__op==='union')o[last]=Array.from(new Set([...(o[last]||[]),...x.v]));else if(x&&x.__op==='remove')o[last]=(o[last]||[]).filter(y=>!x.v.includes(y));else if(x&&x.__op==='inc')o[last]=(o[last]||0)+x.v;else if(x&&x.__op==='ts')o[last]=new Date().toISOString();else o[last]=x;}return out;}
export async function setDoc(r,v,opt){store.set(r.path,applyOps(v,opt&&opt.merge?store.get(r.path):{}));notify();}
export async function updateDoc(r,v){store.set(r.path,applyOps(v,store.get(r.path)));notify();}
export async function addDoc(c,v){const r=doc(c);store.set(r.path,applyOps(v,{}));notify();return r;}
export async function deleteDoc(r){store.delete(r.path);notify();}
export function deleteField(){return{__op:'del'};} export function arrayUnion(...v){return{__op:'union',v};} export function arrayRemove(...v){return{__op:'remove',v};}
export function increment(v){return{__op:'inc',v};} export function serverTimestamp(){return{__op:'ts'};}
export class Timestamp{constructor(s,n){this.seconds=s;this.nanoseconds=n||0;}toDate(){return new Date(this.seconds*1000);}toMillis(){return this.seconds*1000;}static now(){return new Timestamp(Math.floor(Date.now()/1000));}static fromDate(d){return new Timestamp(Math.floor(d.getTime()/1000));}}
export function onSnapshot(r,a,b){const cb=typeof a==='function'?a:(b&&b.next)||b;const fire=()=>cb(r.type==='document'?snap(r.path):runQuery(r));setTimeout(fire,20);listeners.add(fire);return()=>listeners.delete(fire);}
export function writeBatch(){const ops=[];return{set:(r,v,o)=>ops.push(()=>setDoc(r,v,o)),update:(r,v)=>ops.push(()=>updateDoc(r,v)),delete:r=>ops.push(()=>deleteDoc(r)),commit:async()=>{for(const f of ops)await f();}};}
export async function runTransaction(db,fn){return fn({get:getDoc,set:setDoc,update:updateDoc,delete:deleteDoc});}
export function enableIndexedDbPersistence(){return Promise.resolve();} export function connectFirestoreEmulator(){}

var op=Object.defineProperty;var ip=(e,t)=>{for(var n in t)op(e,n,{get:t[n],enumerable:!0})};import{TRANSCRIPT_DIRECTIVE_AREA as Dh}from"@hermes/plugin-sdk";import{useEffect as Yf,useMemo as xu,useState as Kr}from"react";import{useSyncExternalStore as up}from"react";import{createContext as sp,useCallback as ap,useContext as Qr}from"react";var cp={"comma-dot":[",","."],"dot-comma":[".",","],"space-comma":["\xA0",","]};function ft(){let e=typeof document>"u"?"":document.documentElement.lang;try{return e?Intl.getCanonicalLocales(e)[0]:void 0}catch{return}}function We(e,t="number",n,r="auto"){let o=Math.abs(e),i=o>0&&o<.01?{maximumSignificantDigits:2}:{maximumFractionDigits:2},s=r==="auto"?{}:{useGrouping:"always"},a=Number.isInteger(e),c=t==="currency"&&n?new Intl.NumberFormat(ft(),{style:"currency",currency:n,...a?{minimumFractionDigits:0}:{},...i,...s}):new Intl.NumberFormat(ft(),{...i,...s});return mn(c,e,r)+(t==="percent"?"%":"")}function mn(e,t,n){if(n==="auto")return e.format(t);let[r,o]=cp[n];return e.formatToParts(t).map(i=>i.type==="group"?r:i.type==="decimal"?o:i.value).join("")}var ht=sp("auto"),Ge=()=>Qr(ht);function yt(){let e=Qr(ht);return ap((t,n,r)=>We(t,n,r,e),[e])}var gt={hermes:{light:{surface:"#fbfbfc",accent:"#0053fd"},dark:{surface:"#0c0d10",accent:"#4a84fe"}},"classic-corporate":{light:{surface:"#f7f8f8",accent:"#0f96ea"},dark:{surface:"#17181c",accent:"#1c9cf0"}},claymorphism:{light:{surface:"#f5f5f4",accent:"#6366f1"},dark:{surface:"#2c2825",accent:"#818cf8"}},"dark-matter":{light:{surface:"#ffffff",accent:"#d87943"},dark:{surface:"#121212",accent:"#e78a53"}},"deep-tech":{light:{surface:"#fcfcfc",accent:"#2ca674"},dark:{surface:"#171717",accent:"#1d7248"}},graphite:{light:{surface:"#f5f5f5",accent:"#606060"},dark:{surface:"#202020",accent:"#a0a0a0"}},lavender:{light:{surface:"#ffffff",accent:"#6b50ee"},dark:{surface:"#241c2d",accent:"#baadf9"}},mono:{light:{surface:"#ffffff",accent:"#737373"},dark:{surface:"#191919",accent:"#737373"}},"mono-bold":{light:{surface:"#ffffff",accent:"#000000"},dark:{surface:"#090909",accent:"#ffffff"}},"northern-lights":{light:{surface:"#ffffff",accent:"#34a85a"},dark:{surface:"#2f3436",accent:"#34a85a"}},"ocean-breeze":{light:{surface:"#ffffff",accent:"#00ac46"},dark:{surface:"#1e293b",accent:"#34d399"}},"sage-garden":{light:{surface:"#ffffff",accent:"#7c9082"},dark:{surface:"#121212",accent:"#7c9082"}},"solar-dusk":{light:{surface:"#f8f4ee",accent:"#b45309"},dark:{surface:"#292524",accent:"#f97316"}}};var fn=3;function eo(e){let[t,n,r]=[1,3,5].map(o=>{let i=parseInt(e.slice(o,o+2),16)/255;return i<=.04045?i/12.92:((i+.055)/1.055)**2.4});return .2126*t+.7152*n+.0722*r}function lp(e,t){let[n,r]=[eo(e),eo(t)].sort((o,i)=>i-o);return(n+.05)/(r+.05)}function bt(e,t){for(let n of["light","dark"]){let r=lp(e,gt[t][n].surface);if(r<fn)return{mode:n,ratio:r}}return null}function kt({accent:e,theme:t}){return e&&!bt(e,t)?e:null}import{jsx as to}from"react/jsx-runtime";function vt({choices:e,children:t,...n}){let r=up(e.subscribe,e.get),o=kt(r);return to("div",{...n,className:"inlay","data-inlay-spacing":r.spacing,"data-inlay-theme":r.theme,style:o?{"--inlay-accent":o}:void 0,children:to(ht.Provider,{value:r.numbers,children:t})})}import*as ro from"@hermes/plugin-sdk";import{createContext as oo,useContext as no,useRef as hn,useState as pp}from"react";import{jsx as xt,jsxs as mp}from"react/jsx-runtime";var yn=oo(null),gn=oo("");function bn(e){let t=typeof e=="object"&&e!==null?e.answers:void 0;return typeof t=="object"&&t!==null?t:{}}async function dp(e,t){let n=ro.host;try{if(n?.composer?.submit?.(e,t))return}catch{}if(typeof n?.request!="function")throw new Error("This version of Hermes cannot send a message from a board.");await n.request("prompt.submit",{session_id:e,text:t})}async function io(e,t,n,r,o){let i;try{i=(await e(`/boards/${t}/answers`,{method:"POST",body:{path:r,...o},timeoutMs:2e4})).token}catch(s){if(/^409:/.test(s instanceof Error?s.message:String(s))){let a=bn(await e(`/boards/${t}`,{timeoutMs:2e4}).catch(()=>null))[r];if(a)return a}throw new Error("Hermes could not save your answer, so nothing was sent.")}try{await dp(n,o.text)}catch{throw await e(`/boards/${t}/answers/undo`,{method:"POST",body:{path:r,token:i},timeoutMs:2e4}).catch(()=>{}),new Error("Hermes could not send your answer. Nothing was sent.")}return o}function Ze(){let e=no(yn),t=no(gn),[n,r]=pp({error:"",sending:!1}),o=hn(!1),i=hn(!1),s=hn(null),a=e?.answers[t],c=e?e.blocked:"This is a preview, so it sends nothing.",l=u=>{!e||c||a||o.current||i.current||(o.current=!0,s.current=u,r({error:"",sending:!0}),e.send(t,u).then(()=>{i.current=!0,o.current=!1,r({error:"",sending:!1})},p=>{o.current=!1,r({error:p instanceof Error?p.message:"Your answer could not be sent.",sending:!1})}))};return{answer:a,blocked:c,error:n.error,locked:!!(a||c||n.sending),retry:()=>s.current&&l(s.current),send:l,sending:n.sending}}function Ne({id:e,state:t,sent:n}){let{answer:r,blocked:o,error:i,retry:s,sending:a}=t;return r?xt("div",{className:"inlay-note",id:e,children:n??"Sent as your message."}):i?mp("div",{className:"inlay-answer-error",id:e,role:"alert",children:[xt("span",{children:i}),xt("button",{className:"inlay-button",onClick:s,type:"button",children:"Try again"})]}):xt("div",{className:"inlay-note",id:e,role:"status",children:a?"Sending\u2026":o})}import{Component as Hf}from"react";import{Button as Bf,Skeleton as Uf}from"@hermes/plugin-sdk";var x={};ip(x,{BIGINT_FORMAT_RANGES:()=>$t,CONSTANT_CATCH:()=>go,Class:()=>xn,NUMBER_FORMAT_RANGES:()=>Qe,aborted:()=>ne,allowsEval:()=>Pn,assert:()=>bp,assertEqual:()=>fp,assertIs:()=>yp,assertNever:()=>gp,assertNotEqual:()=>hp,assignProp:()=>X,attachSchema:()=>et,base64ToUint8Array:()=>ho,base64urlToUint8Array:()=>Rp,cached:()=>qe,captureStackTrace:()=>_t,cleanEnum:()=>Dp,cleanRegex:()=>Xe,clone:()=>Y,cloneDef:()=>xp,codePointLength:()=>tt,constantCatch:()=>bo,createTransparentProxy:()=>Pp,defineLazy:()=>zn,defineLazyInternal:()=>z,derived:()=>jp,esc:()=>$n,escapeRegex:()=>pe,explicitlyAborted:()=>An,extend:()=>Ap,finalizeIssue:()=>re,floatSafeRemainder:()=>_n,getElementAtPath:()=>wp,getEnumValues:()=>Ce,getLengthableOrigin:()=>nt,getParsedType:()=>Sp,getSizableOrigin:()=>fo,hexToUint8Array:()=>Lp,hide:()=>Zt,installLazyProp:()=>Jp,isObject:()=>Oe,isPlainObject:()=>ge,issue:()=>Ee,joinValues:()=>wt,jsonStringifyReplacer:()=>Te,members:()=>Cn,merge:()=>Cp,mergeDefs:()=>ue,normalizeParams:()=>v,nullish:()=>wn,numKeys:()=>$p,objectClone:()=>kp,omit:()=>Np,optionalKeys:()=>Nn,own:()=>ye,parsedType:()=>On,partial:()=>Tp,pick:()=>Zp,prefixIssues:()=>de,primitiveTypes:()=>po,promiseAllObject:()=>_p,propertyKeyTypes:()=>Zn,randomString:()=>zp,rawShape:()=>Ye,required:()=>Ep,safeExtend:()=>Op,shallowClone:()=>uo,sizeCaps:()=>Pt,slugify:()=>Sn,stringifyPrimitive:()=>zt,toZod:()=>ao,uint8ArrayToBase64:()=>yo,uint8ArrayToBase64url:()=>Mp,uint8ArrayToHex:()=>Fp,unwrapMessage:()=>Ae});function fp(e){return e}function hp(e){return e}function ao(){return e=>e}function yp(e){}function gp(e){throw new Error("Unexpected value in exhaustive check")}function bp(e){}function Ce(e){let t=Object.values(e).filter(r=>typeof r=="number");return Object.entries(e).filter(([r,o])=>t.indexOf(+r)===-1).map(([r,o])=>o)}function wt(e,t="|"){return e.map(n=>zt(n)).join(t)}function Te(e,t){return typeof t=="bigint"?t.toString():t}var vn=class{constructor(t){this._getter=t,this._value=void 0}get value(){let t=this._getter;return t!==void 0&&(this._value=t(),this._getter=void 0),this._value}};function qe(e){return new vn(e)}function wn(e){return e==null}function Xe(e){let t=e.startsWith("^")?1:0,n=e.endsWith("$")?e.length-1:e.length;return e.slice(t,n)}function _n(e,t){let n=e/t,r=Math.round(n),o=4*Number.EPSILON*Math.max(Math.abs(n),1);return Math.abs(n-r)<o?0:n-r}var so=Symbol("evaluating");function zn(e,t,n){let r;Object.defineProperty(e,t,{get(){if(r!==so)return r===void 0&&(r=so,r=n()),r},set(o){Object.defineProperty(e,t,{value:o})},configurable:!0})}function kp(e){return Object.create(Object.getPrototypeOf(e),Object.getOwnPropertyDescriptors(e))}function X(e,t,n){Object.defineProperty(e,t,{value:n,writable:!0,enumerable:!0,configurable:!0})}function Ye(e){let t=Object.getOwnPropertyDescriptor(e,"shape");return t?.get?t.get.raw:t?.value}function le(e){return Ye(e._zod.def)??e._zod.def.shape}function co(e,t,n){Object.defineProperty(e,t,{get(){let r=n();return X(this,t,r),r},enumerable:!0,configurable:!0})}function lo(e,t,n){t in e?X(e,t,n):e[t]=n}function we(e,t,n,r){let o=le(t);for(let i of n){let s=Object.getOwnPropertyDescriptor(o,i);s.enumerable&&(s.get?co(e,i,()=>{let a=t._zod.def.shape[i];return r?r(a,i):a}):lo(e,i,r?r(s.value,i):s.value))}}function vp(e,t){for(let n of Reflect.ownKeys(t)){let r=Object.getOwnPropertyDescriptor(t,n);r.enumerable&&(r.get?co(e,n,()=>t[n]):lo(e,n,r.value))}}function ue(...e){let t={};for(let n of e){let r=Object.getOwnPropertyDescriptors(n);Object.assign(t,r)}return Object.defineProperties({},t)}function xp(e){return ue(e._zod.def)}function wp(e,t){return t?t.reduce((n,r)=>n?.[r],e):e}function _p(e){let t=Object.keys(e),n=t.map(r=>e[r]);return Promise.all(n).then(r=>{let o={};for(let i=0;i<t.length;i++)o[t[i]]=r[i];return o})}function zp(e=10){let t="abcdefghijklmnopqrstuvwxyz",n="";for(let r=0;r<e;r++)n+=t[Math.floor(Math.random()*t.length)];return n}function $n(e){return JSON.stringify(e)}function Sn(e){return e.toLowerCase().trim().replace(/[^\w\s-]/g,"").replace(/[\s_-]+/g,"-").replace(/^-+|-+$/g,"")}var _t="captureStackTrace"in Error?Error.captureStackTrace:(...e)=>{};function Oe(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}var Pn=qe(()=>{if(J.jitless||typeof navigator<"u"&&navigator?.userAgent?.includes("Cloudflare"))return!1;try{let e=Function;return new e(""),!0}catch{return!1}});function ge(e){if(Oe(e)===!1)return!1;let t=e.constructor;if(t===void 0||typeof t!="function")return!0;let n=t.prototype;return!(Oe(n)===!1||Object.prototype.hasOwnProperty.call(n,"isPrototypeOf")===!1)}function uo(e){return ge(e)?{...e}:Array.isArray(e)?[...e]:e instanceof Map?new Map(e):e instanceof Set?new Set(e):e}function $p(e){let t=0;for(let n in e)Object.prototype.hasOwnProperty.call(e,n)&&t++;return t}var Sp=e=>{let t=typeof e;switch(t){case"undefined":return"undefined";case"string":return"string";case"number":return Number.isNaN(e)?"nan":"number";case"boolean":return"boolean";case"function":return"function";case"bigint":return"bigint";case"symbol":return"symbol";case"object":return Array.isArray(e)?"array":e===null?"null":e.then&&typeof e.then=="function"&&e.catch&&typeof e.catch=="function"?"promise":typeof Map<"u"&&e instanceof Map?"map":typeof Set<"u"&&e instanceof Set?"set":typeof Date<"u"&&e instanceof Date?"date":typeof File<"u"&&e instanceof File?"file":"object";default:throw new Error(`Unknown data type: ${t}`)}},Zn=new Set(["string","number","symbol"]),po=new Set(["string","number","bigint","boolean","symbol","undefined"]);function pe(e){return e.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}function Y(e,t,n){let r=new e._zod.constr(t??e._zod.def);return(!t||n?.parent)&&(r._zod.parent=e),r}function v(e){let t=e;if(!t)return{};if(typeof t=="string")return{error:()=>t};if(t?.message!==void 0){if(t?.error!==void 0)throw new Error("Cannot specify both `message` and `error` params");t.error=t.message}return delete t.message,typeof t.error=="string"?{...t,error:()=>t.error}:t}function Pp(e){let t;return new Proxy({},{get(n,r,o){return t??(t=e()),Reflect.get(t,r,o)},set(n,r,o,i){return t??(t=e()),Reflect.set(t,r,o,i)},has(n,r){return t??(t=e()),Reflect.has(t,r)},deleteProperty(n,r){return t??(t=e()),Reflect.deleteProperty(t,r)},ownKeys(n){return t??(t=e()),Reflect.ownKeys(t)},getOwnPropertyDescriptor(n,r){return t??(t=e()),Reflect.getOwnPropertyDescriptor(t,r)},defineProperty(n,r,o){return t??(t=e()),Reflect.defineProperty(t,r,o)}})}function zt(e){return typeof e=="bigint"?e.toString()+"n":typeof e=="string"?`"${e}"`:`${e}`}function Nn(e){return Object.keys(e).filter(t=>e[t]._zod.optin!==void 0&&e[t]._zod.optout==="optional")}var Qe={safeint:[Number.MIN_SAFE_INTEGER,Number.MAX_SAFE_INTEGER],int32:[-2147483648,2147483647],uint32:[0,4294967295],float32:[-34028234663852886e22,34028234663852886e22],float64:[-Number.MAX_VALUE,Number.MAX_VALUE]},$t={int64:[BigInt("-9223372036854775808"),BigInt("9223372036854775807")],uint64:[BigInt(0),BigInt("18446744073709551615")]};function Zp(e,t){let n=e._zod.def,r=n.checks;if(r&&r.length>0)throw new Error(".pick() cannot be used on object schemas containing refinements");let i={};return we(i,e,St(e,t)),Y(e,ue(n,{shape:i,checks:[]}))}function St(e,t){let n=le(e),r=[];for(let o of Reflect.ownKeys(t)){if(!Object.getOwnPropertyDescriptor(n,o)?.enumerable)throw new Error(`Unrecognized key: "${String(o)}"`);t[o]&&r.push(o)}return r}function Np(e,t){let n=e._zod.def,r=n.checks;if(r&&r.length>0)throw new Error(".omit() cannot be used on object schemas containing refinements");let i=new Set(St(e,t)),s={};return we(s,e,Reflect.ownKeys(le(e)).filter(a=>!i.has(a))),Y(e,ue(n,{shape:s,checks:[]}))}function Ap(e,t){if(!ge(t))throw new Error("Invalid input to extend: expected a plain object");let n=e._zod.def.checks;if(n&&n.length>0){let o=le(e);for(let i of Reflect.ownKeys(t))if(Object.getOwnPropertyDescriptor(o,i)!==void 0)throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.")}return Y(e,ue(e._zod.def,{shape:mo(e,t)}))}function mo(e,t){let n={};return we(n,e,Reflect.ownKeys(le(e))),vp(n,t),n}function Op(e,t){if(!ge(t))throw new Error("Invalid input to safeExtend: expected a plain object");return Y(e,ue(e._zod.def,{shape:mo(e,t)}))}function Cp(e,t){if(!t?._zod?.def)throw new Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");if(e._zod.def.checks?.length)throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");let n={};we(n,e,Reflect.ownKeys(le(e))),we(n,t,Reflect.ownKeys(le(t)));let r=ue(e._zod.def,{shape:n,get catchall(){return t._zod.def.catchall},checks:t._zod.def.checks??[]});return Y(e,r)}function Tp(e,t,n,r="partial"){let i=t._zod.def.checks;if(i&&i.length>0)throw new Error(`.${r}() cannot be used on object schemas containing refinements`);let a=n?new Set(St(t,n)):void 0,c={};return we(c,t,Reflect.ownKeys(le(t)),e&&((l,u)=>a&&!a.has(u)?l:new e({type:"optional",innerType:l}))),Y(t,ue(t._zod.def,{shape:c,checks:[]}))}function Ep(e,t,n){let r=n?new Set(St(t,n)):void 0,o={};return we(o,t,Reflect.ownKeys(le(t)),(i,s)=>r&&!r.has(s)?i:new e({type:"nonoptional",innerType:i})),Y(t,ue(t._zod.def,{shape:o}))}function ne(e,t=0){if(e.aborted===!0)return!0;for(let n=t;n<e.issues.length;n++)if(e.issues[n]?.continue!==!0)return!0;return!1}function An(e,t=0){if(e.aborted===!0)return!0;for(let n=t;n<e.issues.length;n++)if(e.issues[n]?.continue===!1)return!0;return!1}function de(e,t){return t.map(n=>{var r;return(r=n).path??(r.path=[]),n.path.unshift(e),n})}function Ae(e){return typeof e=="string"?e:e?.message}function Pt(e){let t=[];for(let n of e??[]){let r=n._zod.def;if(!/_(length|size)$|_equals$/.test(r.check))break;let o=r.maximum??r.length??r.size;o>=0&&t.push([o,n])}return t}function et(e,t,n){var r;for(let o=t;o<e.length;o++)(r=e[o]).schema??(r.schema=n)}function re(e,t,n){var r;let o=e.inst?._zod?.traits;o?.has("$ZodType")&&(o.has("$ZodCheck")?(r=e).schema??(r.schema=e.inst):e.schema=e.inst);let i=e.schema!==e.inst?e.schema?._zod.def?.error:void 0,s=e.message?e.message:Ae(e.inst?._zod.def?.error?.(e))??Ae(i?.(e))??Ae(t?.error?.(e))??Ae(n.customError?.(e))??Ae(n.localeError?.(e))??"Invalid input",a={};for(let c of Object.keys(e))c==="inst"||c==="schema"||c==="continue"||c==="input"||c==="__proto__"||(a[c]=e[c]);return a.path??(a.path=[]),a.message=s,t?.reportInput&&(a.input=e.input),a}function fo(e){return e instanceof Set?"set":e instanceof Map?"map":e instanceof File?"file":"unknown"}var Ip=/[\uD800-\uDBFF]/;function tt(e){let t=e.length;if(!Ip.test(e))return t;let n=t;for(let r=0;r<t-1;r++)(e.charCodeAt(r)&64512)===55296&&(e.charCodeAt(r+1)&64512)===56320&&(n--,r++);return n}function nt(e){return Array.isArray(e)?"array":typeof e=="string"?"string":"unknown"}function On(e){let t=typeof e;switch(t){case"number":return Number.isNaN(e)?"nan":"number";case"object":{if(e===null)return"null";if(Array.isArray(e))return"array";let n=e;if(n&&Object.getPrototypeOf(n)!==Object.prototype&&"constructor"in n&&n.constructor)return n.constructor.name}}return t}function Ee(...e){let[t,n,r]=e;return typeof t=="string"?{message:t,code:"custom",input:n,inst:r}:{...t}}function Dp(e){return Object.entries(e).filter(([t,n])=>Number.isNaN(Number.parseInt(t,10))).map(t=>t[1])}function ho(e){let t=atob(e),n=new Uint8Array(t.length);for(let r=0;r<t.length;r++)n[r]=t.charCodeAt(r);return n}function yo(e){let t="";for(let n=0;n<e.length;n++)t+=String.fromCharCode(e[n]);return btoa(t)}function Rp(e){let t=e.replace(/-/g,"+").replace(/_/g,"/"),n="=".repeat((4-t.length%4)%4);return ho(t+n)}function Mp(e){return yo(e).replace(/\+/g,"-").replace(/\//g,"_").replace(/=/g,"")}function Lp(e){let t=e.replace(/^0x/,"");if(t.length%2!==0)throw new Error("Invalid hex string length");let n=new Uint8Array(t.length/2);for(let r=0;r<t.length;r+=2)n[r/2]=Number.parseInt(t.slice(r,r+2),16);return n}function Fp(e){return Array.from(e).map(t=>t.toString(16).padStart(2,"0")).join("")}var xn=class{constructor(...t){}};function Cn(e,t){for(let n in t){let r=Object.getOwnPropertyDescriptor(t,n);r.get?Object.defineProperty(e,n,{...r,enumerable:!1}):Bp(e,n,r.value)}}function ye(e,t,n,r=!0){return Object.defineProperty(e,t,{configurable:!0,writable:!0,enumerable:r,value:n}),n}function Zt(e,t,n){return ye(e,t,n,!1)}function jp(e,t){for(let n in e){let r=e[n];Object.defineProperty(t,n,{configurable:!0,enumerable:!0,get(){return ye(this,n,r(this))},set(o){ye(this,n,o)}})}return t}function Bp(e,t,n){Object.defineProperty(e,t,{configurable:!0,get(){return this==null?n:ye(this,t,n.bind(this))},set(r){ye(this,t,r)}})}function Up(e,t){let n=Object.getPrototypeOf(e);return t in n?void 0:n}var kn,he=!1,Kp={configurable:!0,get(){he=!0}};function z(e,t,n){let r=Object.getPrototypeOf(e._zod);if(t in r&&kn!==e._zod){kn=void 0;return}kn=e._zod,Object.defineProperty(r,t,{configurable:!0,get(){Object.defineProperty(this,t,Kp);let o=he;he=!1;try{let i=n(this);return he?delete this[t]:Object.defineProperty(this,t,{configurable:!0,writable:!0,value:i}),he=he||o,i}catch(i){throw delete this[t],he=he||o,i}},set(o){Object.defineProperty(this,t,{configurable:!0,writable:!0,value:o})}})}function Jp(e,t,n,r){let o=Up(e,t);o&&Object.defineProperty(o,t,{configurable:!0,get(){let i={configurable:!0,writable:!0,enumerable:r,value:void 0};return Object.defineProperty(this,t,i),i.value=n(this),Object.defineProperty(this,t,i),i.value},set(i){Object.defineProperty(this,t,{configurable:!0,writable:!0,enumerable:r,value:i})}})}var go="~constantCatch";function bo(e){let t=()=>e;return t[go]=!0,t}var ko;var Tn={value:void 0,enumerable:!1},vo="captureStackTrace"in Error?Error:null;function Hp(e){let t=vo;if(t){let n=t.stackTraceLimit;if(typeof n=="number"){try{t.stackTraceLimit=0}catch{return vo=null,new e}try{return new e}finally{t.stackTraceLimit=n}}}return new e}function h(e,t,n,r){let o={};function i(d){this.def=d,this.constr=p,this.traits=new Set}i.prototype=o;let s=n,a=s&&new WeakSet;function c(d,m){if(d._zod){if(d._zod.traits.has(e))return}else{Tn.value=new i(m);try{Object.defineProperty(d,"_zod",Tn)}finally{Tn.value=void 0}}if(d._zod.traits.add(e),t(d,m),a){let y=Object.getPrototypeOf(d),g=d._zod.constr.prototype,k=y;for(;k&&k!==g;)k=Object.getPrototypeOf(k);let b=k??y;a.has(b)||(a.add(b),Cn(b,s))}let f=p.prototype;for(let y in f)Object.prototype.hasOwnProperty.call(f,y)&&(y in d||(d[y]=f[y].bind(d)))}let l=r?.Parent??Object;class u extends l{}Object.defineProperty(u,"name",{value:e});function p(d){let m=r?.Parent?Hp(u):this;c(m,d);let f=m._zod.deferred;if(f){for(let g of f)g();m._zod.deferred=void 0}let y=globalThis.__zod_globalConfig?.postProcessor;return y&&y(m),m}return Object.defineProperty(p,"init",{value:c}),Object.defineProperty(p,Symbol.hasInstance,{value:d=>r?.Parent&&d instanceof r.Parent?!0:d?._zod?.traits?.has(e)}),Object.defineProperty(p,"name",{value:e}),p}var oe=class extends Error{constructor(){super("Encountered Promise during synchronous parse. Use .parseAsync() instead.")}},Ie=class extends Error{constructor(t){super(`Encountered unidirectional transform during encode: ${t}`),this.name="ZodEncodeError"}};(ko=globalThis).__zod_globalConfig??(ko.__zod_globalConfig={});var J=globalThis.__zod_globalConfig;function j(e){return e&&Object.assign(J,e),J}function Vp(){let e=this._zod;return e.message??(e.message=JSON.stringify(e.def,Te,2)),e.message}function Wp(e){this._zod.message=e}var Gp={get:Vp,set:Wp,enumerable:!0,configurable:!0},In={value:void 0,enumerable:!1},xo=new WeakSet([Object.prototype,Error.prototype]),wo=(e,t)=>{e.name="$ZodError",In.value=t,Object.defineProperty(e,"issues",In),In.value=void 0,Object.defineProperty(e,"message",Gp);let n=Object.getPrototypeOf(e);xo.has(n)||(xo.add(n),Object.defineProperty(n,"toString",{configurable:!0,enumerable:!1,get(){let r=()=>this.message;return Object.defineProperty(this,"toString",{value:r,configurable:!0,writable:!0}),r},set(r){Object.defineProperty(this,"toString",{value:r,configurable:!0,writable:!0})}}))},_o=h("$ZodError",wo),t0=h("$ZodError",wo,void 0,{Parent:Error});function qp(e,t,n){return Object.prototype.hasOwnProperty.call(e,t)||(t==="__proto__"?Object.defineProperty(e,t,{value:n(),writable:!0,enumerable:!0,configurable:!0}):e[t]=n()),e[t]}function Dn(e,t=n=>n.message){let n={},r=[];for(let o of e.issues)o.path.length>0?qp(n,o.path[0],()=>[]).push(t(o)):r.push(t(o));return{formErrors:r,fieldErrors:n}}function Rn(e,t=n=>n.message){let n={_errors:[]},r=(o,i=[])=>{for(let s of o.issues)if(s.code==="invalid_union"&&s.errors.length)s.errors.map(a=>r({issues:a},[...i,...s.path]));else if(s.code==="invalid_key")r({issues:s.issues},[...i,...s.path]);else if(s.code==="invalid_element")r({issues:s.issues},[...i,...s.path]);else{let a=[...i,...s.path];if(a.length===0)n._errors.push(t(s));else{let c=n,l=0;for(;l<a.length;){let u=a[l],p=l===a.length-1;if(u==="_errors"){p&&c._errors.push(t(s)),l++;continue}Object.prototype.hasOwnProperty.call(c,u)||Object.defineProperty(c,u,{value:{_errors:[]},enumerable:!0,writable:!0,configurable:!0});let d=c[u];p&&d._errors.push(t(s)),c=d,l++}}}};return r(e),n}function Nt(e,t){return{callee:t?.callee??e,Err:t?.Err}}var At=e=>{let t=(n,r,o,i)=>{let s=o?{...o,async:!1}:{async:!1},a=n._zod.run({value:r,issues:[]},s);if(a instanceof Promise)throw new oe;if(a.issues.length){let c=new(i?.Err??e)(a.issues.map(l=>re(l,s,j())));throw _t(c,i?.callee??t),c}return a.value};return t};var Ot=e=>{let t=async(n,r,o,i)=>{let s=o?{...o,async:!0}:{async:!0},a=n._zod.run({value:r,issues:[]},s);if(a instanceof Promise&&(a=await a),a.issues.length){let c=new(i?.Err??e)(a.issues.map(l=>re(l,s,j())));throw _t(c,i?.callee??t),c}return a.value};return t};var Ct=e=>(t,n,r)=>{let o=r?{...r,async:!1}:{async:!1},i=t._zod.run({value:n,issues:[]},o);if(i instanceof Promise)throw new oe;return i.issues.length?zo(e,i.issues,o):{success:!0,data:i.value}};function zo(e,t,n){let r;return{success:!1,get error(){return r||(r=new e(t.map(o=>re(o,n,j()))),t=void 0,n=void 0),r},set error(o){r=o,t=void 0,n=void 0}}}var Tt=e=>async(t,n,r)=>{let o=r?{...r,async:!0}:{async:!0},i=t._zod.run({value:n,issues:[]},o);return i instanceof Promise&&(i=await i),i.issues.length?zo(e,i.issues,o):{success:!0,data:i.value}};var Xp=Symbol.for("zod.compile.invalid"),Yp=Symbol.for("zod.compile.fallback"),Mn=((e,t,n)=>{let r=e._zod.bag.validator;if(r!==void 0){if(r(t)!==Xp)return!0;if(r.definite===!0&&n===void 0)return!1}return Qp(e,t,n)});function Qp(e,t,n){let r=n?{...n,async:!1,abortEarly:!0}:{async:!1,abortEarly:!0},o=e._zod.bag.fallbackRun,i;if(o?(r[Yp]=!0,i=o({value:t,issues:[]},r)):i=e._zod.run({value:t,issues:[]},r),i instanceof Promise)throw new oe;return i.issues.length===0}var Ln=async(e,t,n)=>{let r=n?{...n,async:!0,abortEarly:!0}:{async:!0,abortEarly:!0},o=e._zod.run({value:t,issues:[]},r);return o instanceof Promise&&(o=await o),o.issues.length===0},$o=e=>{let t=At(e),n=(r,o,i,s)=>{let a=i?{...i,direction:"backward"}:{direction:"backward"};return t(r,o,a,Nt(n,s))};return n};var So=e=>{let t=At(e),n=(r,o,i,s)=>t(r,o,i,Nt(n,s));return n};var Po=e=>{let t=Ot(e),n=async(r,o,i,s)=>{let a=i?{...i,direction:"backward"}:{direction:"backward"};return await t(r,o,a,Nt(n,s))};return n};var Zo=e=>{let t=Ot(e),n=async(r,o,i,s)=>await t(r,o,i,Nt(n,s));return n};var No=e=>(t,n,r)=>{let o=r?{...r,direction:"backward"}:{direction:"backward"};return Ct(e)(t,n,o)};var Ao=e=>(t,n,r)=>Ct(e)(t,n,r);var Oo=e=>async(t,n,r)=>{let o=r?{...r,direction:"backward"}:{direction:"backward"};return Tt(e)(t,n,o)};var Co=e=>async(t,n,r)=>Tt(e)(t,n,r);var To=/^[cC][0-9a-z]{6,}$/,Eo=/^[0-9a-z]+$/,Io=/^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/,Do=/^[0-9a-vA-V]{20}$/,Ro=/^[A-Za-z0-9]{27}$/,Mo=/^[a-zA-Z0-9_-]{21}$/;function Lo(e){return new RegExp(`^[a-zA-Z0-9_-]{${e}}$`)}var Fo=/^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;var jo=/^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/,jn=e=>e?new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${e}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`):/^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;var Bo=/^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;var ed="^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$";function Uo(){return new RegExp(ed,"u")}var Ko=/^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/,Jo=/^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;var Ho=/^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/,Vo=/^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/,Wo=/^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/,Go=/^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/;var qo=/^https?$/,Xo=/^\+[1-9]\d{6,14}$/;var Yo="(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))";function td(e){return new RegExp(`^${e}$`)}var Qo=td(Yo);function Fn(e){let t="(?:[01]\\d|2[0-3]):[0-5]\\d";return typeof e.precision=="number"?e.precision===-1?`${t}`:e.precision===0?`${t}:[0-5]\\d`:`${t}:[0-5]\\d\\.\\d{${e.precision}}`:e.seconds?`${t}:[0-5]\\d(?:\\.\\d+)?`:`${t}(?::[0-5]\\d(?:\\.\\d+)?)?`}function ei(e){return new RegExp(`^${Fn(e)}$`)}function ti(e){let t=["Z"];e.offset&&t.push("([+-](?:[01]\\d|2[0-3]):[0-5]\\d)");let n=`${Fn({precision:e.precision,seconds:!0})}(?:${t.join("|")})`,r=e.local?`${n}|${Fn({precision:e.precision})}`:n;return new RegExp(`^${Yo}T(?:${r})$`)}var ni=/^[\s\S]{0,}$/;var Bn=/^-?\d+$/,rt=/^-?\d+(?:\.\d+)?$/,ri=/^(?:true|false)$/i,oi=/^null$/i;var ii=/^[^A-Z]*$/,si=/^[^a-z]*$/;var F=h("$ZodCheck",(e,t)=>{var n;e._zod??(e._zod={}),e._zod.def=t,(n=e._zod).onattach??(n.onattach=[])});var Un=e=>{let t=e.value;return!wn(t)&&t.length!==void 0},Et={number:"number",bigint:"bigint",object:"date"},Kn=h("$ZodCheckLessThan",(e,t)=>{F.init(e,t);let n=Et[typeof t.value];e._zod.check=r=>{(t.inclusive?r.value<=t.value:r.value<t.value)||r.issues.push({origin:Et[typeof r.value]??n,code:"too_big",maximum:typeof t.value=="object"?t.value.getTime():t.value,input:r.value,inclusive:t.inclusive,inst:e,continue:!t.abort})}}),Jn=h("$ZodCheckGreaterThan",(e,t)=>{F.init(e,t);let n=Et[typeof t.value];e._zod.check=r=>{(t.inclusive?r.value>=t.value:r.value>t.value)||r.issues.push({origin:Et[typeof r.value]??n,code:"too_small",minimum:typeof t.value=="object"?t.value.getTime():t.value,input:r.value,inclusive:t.inclusive,inst:e,continue:!t.abort})}}),ai=h("$ZodCheckMultipleOf",(e,t)=>{F.init(e,t),e._zod.check=n=>{if(typeof n.value!=typeof t.value)throw new Error("Cannot mix number and bigint in multiple_of check.");(typeof n.value=="bigint"?t.value!==BigInt(0)&&n.value%t.value===BigInt(0):_n(n.value,t.value)===0)||n.issues.push({origin:typeof n.value,code:"not_multiple_of",divisor:t.value,input:n.value,inst:e,continue:!t.abort})}}),ci=h("$ZodCheckNumberFormat",(e,t)=>{F.init(e,t),t.format=t.format||"float64";let n=t.format?.includes("int"),r=n?"int":"number",[o,i]=Qe[t.format];e._zod.check=s=>{let a=s.value;if(n){if(!Number.isInteger(a)){s.issues.push({expected:r,format:t.format,code:"invalid_type",continue:!1,input:a,inst:e});return}if(!Number.isSafeInteger(a)){a>0?s.issues.push({input:a,code:"too_big",maximum:Number.MAX_SAFE_INTEGER,note:"Integers must be within the safe integer range.",inst:e,origin:r,inclusive:!0,continue:!t.abort}):s.issues.push({input:a,code:"too_small",minimum:Number.MIN_SAFE_INTEGER,note:"Integers must be within the safe integer range.",inst:e,origin:r,inclusive:!0,continue:!t.abort});return}}a<o&&s.issues.push({origin:"number",input:a,code:"too_small",minimum:o,inclusive:!0,inst:e,continue:!t.abort}),a>i&&s.issues.push({origin:"number",input:a,code:"too_big",maximum:i,inclusive:!0,inst:e,continue:!t.abort})}});var li=h("$ZodCheckMaxLength",(e,t)=>{var n;F.init(e,t),(n=e._zod.def).when??(n.when=Un),e._zod.check=r=>{let o=r.value,i=o.length;if((typeof o=="string"&&i>t.maximum?tt(o):i)<=t.maximum)return;let a=nt(o);r.issues.push({origin:a,code:"too_big",maximum:t.maximum,inclusive:!0,input:o,inst:e,continue:!t.abort})}}),ui=h("$ZodCheckMinLength",(e,t)=>{var n;F.init(e,t),(n=e._zod.def).when??(n.when=Un),e._zod.check=r=>{let o=r.value,i=o.length;if((typeof o=="string"&&i>=t.minimum&&i<t.minimum*2?tt(o):i)>=t.minimum)return;let a=nt(o);r.issues.push({origin:a,code:"too_small",minimum:t.minimum,inclusive:!0,input:o,inst:e,continue:!t.abort})}}),pi=h("$ZodCheckLengthEquals",(e,t)=>{var n;F.init(e,t),(n=e._zod.def).when??(n.when=Un),e._zod.check=r=>{let o=r.value,i=o.length,s=typeof o=="string"&&i>=t.length&&i<=t.length*2?tt(o):i;if(s===t.length)return;let a=nt(o),c=s>t.length;r.issues.push({origin:a,...c?{code:"too_big",maximum:t.length}:{code:"too_small",minimum:t.length},inclusive:!0,exact:!0,input:r.value,inst:e,continue:!t.abort})}}),ot=h("$ZodCheckStringFormat",(e,t)=>{var n,r;F.init(e,t),t.pattern?(n=e._zod).check??(n.check=o=>{t.pattern.lastIndex=0,!t.pattern.test(o.value)&&o.issues.push({origin:"string",code:"invalid_format",format:t.format,input:o.value,...t.pattern?{pattern:t.pattern.toString()}:{},inst:e,continue:!t.abort})}):(r=e._zod).check??(r.check=()=>{})}),di=h("$ZodCheckRegex",(e,t)=>{ot.init(e,t),e._zod.check=n=>{t.pattern.lastIndex=0,!t.pattern.test(n.value)&&n.issues.push({origin:"string",code:"invalid_format",format:"regex",input:n.value,pattern:t.pattern.toString(),inst:e,continue:!t.abort})}}),mi=h("$ZodCheckLowerCase",(e,t)=>{t.pattern??(t.pattern=ii),ot.init(e,t)}),fi=h("$ZodCheckUpperCase",(e,t)=>{t.pattern??(t.pattern=si),ot.init(e,t)}),hi=h("$ZodCheckIncludes",(e,t)=>{F.init(e,t);let n=pe(t.includes),r=new RegExp(typeof t.position=="number"?`^.{${t.position},}${n}`:n);t.pattern=r,e._zod.check=o=>{o.value.includes(t.includes,t.position)||o.issues.push({origin:"string",code:"invalid_format",format:"includes",includes:t.includes,input:o.value,inst:e,continue:!t.abort})}}),yi=h("$ZodCheckStartsWith",(e,t)=>{F.init(e,t);let n=new RegExp(`^${pe(t.prefix)}.*`);t.pattern??(t.pattern=n),e._zod.check=r=>{r.value.startsWith(t.prefix)||r.issues.push({origin:"string",code:"invalid_format",format:"starts_with",prefix:t.prefix,input:r.value,inst:e,continue:!t.abort})}}),gi=h("$ZodCheckEndsWith",(e,t)=>{F.init(e,t);let n=new RegExp(`.*${pe(t.suffix)}$`);t.pattern??(t.pattern=n),e._zod.check=r=>{r.value.endsWith(t.suffix)||r.issues.push({origin:"string",code:"invalid_format",format:"ends_with",suffix:t.suffix,input:r.value,inst:e,continue:!t.abort})}});var bi=h("$ZodCheckOverwrite",(e,t)=>{F.init(e,t),e._zod.check=n=>{n.value=t.tx(n.value)}});var It=class{constructor(t=[],n={}){this.content=[],this.indent=0,this.args=t,this.closed=n}indented(t){this.indent+=1;try{t(this)}finally{this.indent-=1}}write(t){if(typeof t=="function"){t(this,{execution:"sync"}),t(this,{execution:"async"});return}let r=t.split(`
`).filter(s=>s),o=Math.min(...r.map(s=>s.length-s.trimStart().length)),i=r.map(s=>s.slice(o)).map(s=>" ".repeat(this.indent*2)+s);for(let s of i)this.content.push(s)}compile(){let t=Function,n=this?.content??[""];return new t(...Object.keys(this.closed),`return function (${this.args.join(", ")}) {
${n.join(`
`)}
};`)(...Object.values(this.closed))}};var vi={major:4,minor:6,patch:7};var O=h("$ZodType",(e,t)=>{var n;e??(e={}),e._zod.def=t,e._zod.bag=e._zod.bag||{},e._zod.version=vi;let r=e._zod.def.checks,o=e._zod.traits.has("$ZodCheck")?[e,...r??[]]:r?.length?[...r]:[];for(let i of o)for(let s of i._zod.onattach)s(e);if(o.length===0)(n=e._zod).deferred??(n.deferred=[]),e._zod.deferred?.push(()=>{e._zod.run=e._zod.parse});else{let i=(a,c,l)=>{if(a.memo)return a;let u=ne(a),p;for(let d of c){if(d._zod.def.when){if(An(a)||!d._zod.def.when(a))continue}else if(u)continue;let m=a.issues.length,f=d._zod.check(a);if(f instanceof Promise&&l?.async===!1)throw new oe;if(p||f instanceof Promise)p=(p??Promise.resolve()).then(async()=>{await f,a.issues.length!==m&&(et(a.issues,m,e),u||(u=ne(a,m)))});else{if(a.issues.length===m)continue;et(a.issues,m,e),u||(u=ne(a,m))}}return p?p.then(()=>a):a},s=(a,c,l)=>{if(ne(a))return a.aborted=!0,a;let u=i(c,o,l);if(u instanceof Promise){if(l.async===!1)throw new oe;return u.then(p=>e._zod.parse(p,l))}return e._zod.parse(u,l)};e._zod.run=(a,c)=>{if(c.skipChecks)return e._zod.parse(a,c);if(c.direction==="backward"){let u=e._zod.parse({value:a.value,issues:[]},{...c,skipChecks:!0});return u instanceof Promise?u.then(p=>s(p,a,c)):s(u,a,c)}let l=e._zod.parse(a,c);if(l instanceof Promise){if(c.async===!1)throw new oe;return l.then(u=>i(u,o,c))}return i(l,o,c)}}},{get"~standard"(){return Zt(this,"~standard",Vn(this))},set"~standard"(e){ye(this,"~standard",e)}}),Oi=(e,t)=>e.issues.length?{issues:e.issues.map(n=>re(n,t,j()))}:{value:e.value};async function nd(e,t){let n={async:!0};return Oi(await e._zod.run({value:t,issues:[]},n),n)}function Vn(e){return{validate:t=>{let n={async:!1};try{let r=e._zod.run({value:t,issues:[]},n);if(!(r instanceof Promise))return Oi(r,n)}catch{}return nd(e,t)},vendor:"zod",version:1}}var Lt=h("$ZodString",(e,t)=>{O.init(e,t),e._zod.pattern=t.pattern??ni,e._zod.parse=(n,r)=>{if(t.coerce)try{n.value=String(n.value)}catch{}return typeof n.value=="string"||n.issues.push({expected:"string",code:"invalid_type",input:n.value,inst:e}),n}}),C=h("$ZodStringFormat",(e,t)=>{ot.init(e,t),Lt.init(e,t)}),Ci=h("$ZodGUID",(e,t)=>{t.pattern??(t.pattern=jo),C.init(e,t)}),Ti=h("$ZodUUID",(e,t)=>{if(t.version){let r={v1:1,v2:2,v3:3,v4:4,v5:5,v6:6,v7:7,v8:8}[t.version];if(r===void 0)throw new Error(`Invalid UUID version: "${t.version}"`);t.pattern??(t.pattern=jn(r))}else t.pattern??(t.pattern=jn());C.init(e,t)}),Ei=h("$ZodEmail",(e,t)=>{t.pattern??(t.pattern=Bo),C.init(e,t)}),Ii=1,Rt=2;function Di(e){try{return typeof URL<"u"&&typeof URL.canParse=="function"?URL.canParse(e):(new URL(e),!0)}catch{return!1}}function rd(e,t){return!("normalize"in t)&&!("hostname"in t)&&!("protocol"in t)?Di(e)||Rt:od(e,t)}function od(e,t){if(!t.normalize&&t.protocol?.source===qo.source&&!/^https?:\/\//i.test(e))return Ii;try{if(typeof URL<"u"){let n=URL;if(typeof n.parse=="function")return n.parse(e)??Rt}return new URL(e)}catch{return Rt}}var id=/[\t\n\r]/g;function xi(e){return e.replace(id,"")}function sd(e,t){return t.lastIndex=0,t.test(e.hostname)}function ad(e,t){return t.lastIndex=0,t.test(e.protocol.endsWith(":")?e.protocol.slice(0,-1):e.protocol)}var Ri=h("$ZodURL",(e,t)=>{C.init(e,t),e._zod.check=n=>{try{let r=n.value.trim(),o=rd(r,t);if(o===Ii){n.issues.push({code:"invalid_format",format:"url",note:"Invalid URL format",input:n.value,inst:e,continue:!t.abort});return}if(o===Rt){n.issues.push({code:"invalid_format",format:"url",input:n.value,inst:e,continue:!t.abort});return}if(o===!0){n.value=xi(r);return}t.hostname&&!sd(o,t.hostname)&&n.issues.push({code:"invalid_format",format:"url",note:"Invalid hostname",pattern:t.hostname.source,input:n.value,inst:e,continue:!t.abort}),t.protocol&&!ad(o,t.protocol)&&n.issues.push({code:"invalid_format",format:"url",note:"Invalid protocol",pattern:t.protocol.source,input:n.value,inst:e,continue:!t.abort}),n.value=t.normalize?o.href:xi(r);return}catch{n.issues.push({code:"invalid_format",format:"url",input:n.value,inst:e,continue:!t.abort})}}}),Mi=h("$ZodEmoji",(e,t)=>{t.pattern??(t.pattern=Uo()),C.init(e,t)}),Li=h("$ZodNanoID",(e,t)=>{if(t.length!==void 0&&(!Number.isInteger(t.length)||t.length<1))throw new Error(`Invalid nanoid length: ${t.length}`);t.pattern??(t.pattern=t.length===void 0?Mo:Lo(t.length)),C.init(e,t)}),Fi=h("$ZodCUID",(e,t)=>{t.pattern??(t.pattern=To),C.init(e,t)}),ji=h("$ZodCUID2",(e,t)=>{t.pattern??(t.pattern=Eo),C.init(e,t)}),Bi=h("$ZodULID",(e,t)=>{t.pattern??(t.pattern=Io),C.init(e,t)}),Ui=h("$ZodXID",(e,t)=>{t.pattern??(t.pattern=Do),C.init(e,t)}),Ki=h("$ZodKSUID",(e,t)=>{t.pattern??(t.pattern=Ro),C.init(e,t)}),Ji=h("$ZodISODateTime",(e,t)=>{t.pattern??(t.pattern=ti(t)),C.init(e,t)}),Hi=h("$ZodISODate",(e,t)=>{t.pattern??(t.pattern=Qo),C.init(e,t)}),Vi=h("$ZodISOTime",(e,t)=>{t.pattern??(t.pattern=ei(t)),C.init(e,t)}),Wi=h("$ZodISODuration",(e,t)=>{t.pattern??(t.pattern=Fo),C.init(e,t)}),Gi=h("$ZodIPv4",(e,t)=>{t.pattern??(t.pattern=Ko),C.init(e,t)}),cd=/^[0-9a-fA-F:.]+$/;function qi(e){return cd.test(e)?Di(`http://[${e}]`):!1}var Xi=h("$ZodIPv6",(e,t)=>{t.pattern??(t.pattern=Jo),C.init(e,t),e._zod.check=n=>{qi(n.value)||n.issues.push({code:"invalid_format",format:"ipv6",input:n.value,inst:e,continue:!t.abort})}});var Yi=h("$ZodCIDRv4",(e,t)=>{t.pattern??(t.pattern=Ho),C.init(e,t)});function ld(e){let t=e.split("/");if(t.length!==2)return!1;let[n,r]=t;if(!r)return!1;let o=Number(r);return`${o}`!==r||o<0||o>128?!1:qi(n)}var Qi=h("$ZodCIDRv6",(e,t)=>{t.pattern??(t.pattern=Vo),C.init(e,t),e._zod.check=n=>{ld(n.value)||n.issues.push({code:"invalid_format",format:"cidrv6",input:n.value,inst:e,continue:!t.abort})}});function es(e){if(e==="")return!0;if(/\s/.test(e)||e.length%4!==0)return!1;try{return atob(e),!0}catch{return!1}}var Wn=/^[0-9a-zA-Z+/]*={0,2}$/,ts=h("$ZodBase64",(e,t)=>{t.pattern??(t.pattern=Wn),C.init(e,t),e._zod.check=n=>{es(n.value)||n.issues.push({code:"invalid_format",format:"base64",input:n.value,inst:e,continue:!t.abort})}}),Ft=/^[A-Za-z0-9_-]*$/;function ud(e){if(!Ft.test(e))return!1;let t=e.replace(/[-_]/g,r=>r==="-"?"+":"/"),n=t.padEnd(Math.ceil(t.length/4)*4,"=");return es(n)}var ns=h("$ZodBase64URL",(e,t)=>{t.pattern??(t.pattern=Ft),C.init(e,t),e._zod.check=n=>{ud(n.value)||n.issues.push({code:"invalid_format",format:"base64url",input:n.value,inst:e,continue:!t.abort})}}),rs=h("$ZodE164",(e,t)=>{t.pattern??(t.pattern=Xo),C.init(e,t)});function pd(e,t=null){try{let n=e.split(".");if(n.length!==3)return!1;let[r]=n;if(!r)return!1;let o=JSON.parse(atob(r));return!("typ"in o&&o?.typ!=="JWT"||!o.alg||t&&(!("alg"in o)||o.alg!==t))}catch{return!1}}var os=h("$ZodJWT",(e,t)=>{C.init(e,t),e._zod.check=n=>{pd(n.value,t.alg)||n.issues.push({code:"invalid_format",format:"jwt",input:n.value,inst:e,continue:!t.abort})}});var Gn=h("$ZodNumber",(e,t)=>{O.init(e,t),e._zod.pattern=rt,e._zod.parse=(n,r)=>{if(t.coerce)try{n.value=Number(n.value)}catch{}let o=n.value;if(typeof o=="number"&&!Number.isNaN(o)&&Number.isFinite(o))return n;let i=typeof o=="number"?Number.isNaN(o)?"NaN":Number.isFinite(o)?void 0:String(o):void 0;return n.issues.push({expected:"number",code:"invalid_type",input:o,inst:e,...i?{received:i}:{}}),n}}),is=h("$ZodNumberFormat",(e,t)=>{ci.init(e,t),Gn.init(e,t)}),ss=h("$ZodBoolean",(e,t)=>{O.init(e,t),e._zod.pattern=ri,e._zod.parse=(n,r)=>{if(t.coerce)try{n.value=!!n.value}catch{}let o=n.value;return typeof o=="boolean"||n.issues.push({expected:"boolean",code:"invalid_type",input:o,inst:e}),n}});var as=h("$ZodNull",(e,t)=>{O.init(e,t),e._zod.pattern=oi,e._zod.values=new Set([null]),e._zod.parse=(n,r)=>{let o=n.value;return o===null||n.issues.push({expected:"null",code:"invalid_type",input:o,inst:e}),n}});var cs=h("$ZodUnknown",(e,t)=>{O.init(e,t),e._zod.parse=n=>n}),ls=h("$ZodNever",(e,t)=>{O.init(e,t),e._zod.parse=(n,r)=>(n.issues.push({expected:"never",code:"invalid_type",input:n.value,inst:e}),n)});function dd(e,t){let n=Pt(e._zod.def.checks);if(!n.length)return;let r=Math.min(...n.map(i=>i[0])),o=e._zod.parse;e._zod.parse=(i,s)=>{let a=t(i.value);if(a>r&&!s?.skipChecks&&s?.direction!=="backward"){for(let[c,l]of Pt(e._zod.def.checks))if(a>c&&l._zod.def.when(i)){let u=i.issues.length;return l._zod.check(i),i.issues[u].continue=!1,et(i.issues,u,e),i}}return o(i,s)}}var md=e=>Array.isArray(e)?e.length:-1;function wi(e,t,n){e.issues.length&&t.issues.push(...de(n,e.issues)),t.value[n]=e.value}var us=h("$ZodArray",(e,t)=>{O.init(e,t);let n=J.memoizer;n?.attach(e),e._zod.parse=(r,o)=>{let i=r.value;if(!Array.isArray(i))return r.issues.push({expected:"array",code:"invalid_type",input:i,inst:e}),r;r.value=n?n.alloc(e,r,Array(i.length),o):Array(i.length);let s=[],a=o?.abortEarly;for(let c=0;c<i.length;c++){let l=i[c],u=t.element._zod.run({value:l,issues:[]},o);if(u instanceof Promise)s.push(u.then(p=>wi(p,r,c)));else if(wi(u,r,c),a&&u.issues.length!==0&&ne(u))break}return s.length?Promise.all(s).then(()=>r):r},dd(e,md)});function Mt(e,t,n,r,o,i){let s=n in r,a=i==="optional";if(!(!s&&a&&o==="optional")){if(e.issues.length){if(o!==void 0&&a&&!s)return;t.issues.push(...de(n,e.issues))}if(!s&&o===void 0){e.issues.length||t.issues.push({code:"invalid_type",expected:"nonoptional",input:void 0,path:[n]});return}e.value===void 0?(s||o==="defaulted"&&!a)&&(t.value[n]=void 0):t.value[n]=e.value}}var fd=[];function ps(e){let t=Object.keys(e.shape),n=Object.getOwnPropertySymbols(e.shape),r=n.length?n:fd,o=r.length?[...t,...r]:t;for(let s of o)if(!e.shape?.[s]?._zod?.traits?.has("$ZodType"))throw new Error(`Invalid element at key "${String(s)}": expected a Zod schema`);let i=Nn(e.shape);return{...e,allKeys:o,symbolKeys:r,keySet:new Set(t),numKeys:t.length,optionalKeys:new Set(i)}}function ds(e,t,n,r,o,i,s){let a=[],c=o.keySet,l=o.catchall._zod,u=l.def.type,p=l.optin,d=l.optout,m=0;for(let f in t){if(s&&n.issues.length!==m){if(ne(n,m))break;m=n.issues.length}if(c.has(f))continue;if(f==="__proto__"){u==="never"&&a.push(f);continue}if(u==="never"){a.push(f);continue}let y=l.run({value:t[f],issues:[]},r);y instanceof Promise?e.push(y.then(g=>Mt(g,n,f,t,p,d))):Mt(y,n,f,t,p,d)}return a.length&&n.issues.push({code:"unrecognized_keys",keys:a,input:t,inst:i,continue:!0}),e.length?Promise.all(e).then(()=>n):n}var hd=h("$ZodObject",(e,t)=>{O.init(e,t);let n=Object.getOwnPropertyDescriptor(t,"shape"),r=n?.get?n.get.raw:t.shape??{};if(r){let l=()=>{let u={...r};return Object.defineProperty(t,"shape",{value:u}),l.raw=u,u};l.raw=r,Object.defineProperty(t,"shape",{get:l})}let o=qe(()=>ps(t));z(e,"propValues",l=>{let u=l.def.shape,p={};for(let d in u){let m=u[d]._zod;if(m.values){Object.prototype.hasOwnProperty.call(p,d)||X(p,d,new Set);for(let f of m.values)p[d].add(f);m.optin!==void 0&&p[d].add(void 0)}}return p});let i=Oe,s=t.catchall,a,c=J.memoizer;c?.attach(e),e._zod.parse=(l,u)=>{a??(a=o.value);let p=l.value;if(!i(p))return l.issues.push({expected:"object",code:"invalid_type",input:p,inst:e}),l;l.value=c?c.alloc(e,l,{},u):{};let d=[],m=a.shape,f=u?.abortEarly,y=l.issues.length;for(let g of a.allKeys){if(f&&l.issues.length!==y){if(ne(l,y))break;y=l.issues.length}if(g==="__proto__")continue;let k=m[g],b=k._zod.optin,N=k._zod.optout,S=k._zod.run({value:p[g],issues:[]},u);S instanceof Promise?d.push(S.then(I=>Mt(I,l,g,p,b,N))):Mt(S,l,g,p,b,N)}return s?ds(d,p,l,u,o.value,e,f===!0):d.length?Promise.all(d).then(()=>l):l}}),ms=h("$ZodObjectJIT",(e,t)=>{hd.init(e,t);let n=e._zod.parse,r=qe(()=>ps(t)),o=J.memoizer,i=m=>{let f=r.value,y=f.symbolKeys,g=new It(["payload","ctx"],{shape:m,inst:e,memo:o,syms:y}),k=I=>`shape[${I}]._zod.run({ value: input[${I}], issues: [] }, ctx)`,b=(I,A)=>`
          let ${I}_ab = false;
          for (let i = 0; i < ${I}.issues.length; i++) {
            const iss = ${I}.issues[i];
            iss.path = iss.path ? [${A}, ...iss.path] : [${A}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${I}_ab = true;
          }
          if (${I}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;g.write("const input = payload.value;");let N=Object.create(null),S=0;for(let I of f.allKeys)N[I]=`key_${S++}`;g.write(o?"const newResult = memo.alloc(inst, payload, {}, ctx);":"const newResult = {};");for(let I of f.allKeys){if(I==="__proto__")continue;let A=N[I],q=typeof I=="symbol"?`syms[${y.indexOf(I)}]`:$n(I),Pe=`${q} in input`,Ve=m[I],L=Ve?._zod?.optin,te=L!==void 0,mt=Ve?._zod?.optout==="optional";if(g.write(`const ${A} = ${k(q)};`),te&&mt){let rp=L==="optional"?`${A}_present`:`${A}.value !== undefined || ${A}_present`;g.write(`
        const ${A}_present = ${Pe};
        if (!${A}.issues.length || ${A}_present) {
          if (${A}.issues.length) {${b(A,q)}
          }

          if (${rp}) {
            newResult[${q}] = ${A}.value;
          }
        }

      `)}else te?(g.write(`
        if (${A}.issues.length) {${b(A,q)}
        }
      `),L==="defaulted"?g.write(`newResult[${q}] = ${A}.value;`):g.write(`
        if (${A}.value !== undefined || ${Pe}) {
          newResult[${q}] = ${A}.value;
        }
      `)):g.write(`
        const ${A}_present = ${Pe};
        if (${A}.issues.length) {${b(A,q)}
        }
        if (!${A}_present && !${A}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${q}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${A}_present) {
          newResult[${q}] = ${A}.value;
        }

      `)}return g.write("payload.value = newResult;"),g.write("return payload;"),g.compile()},s,a=Oe,c=!J.jitless,u=c&&Pn.value,p=t.catchall,d;e._zod.parse=(m,f)=>{d??(d=r.value);let y=m.value;return a(y)?c&&u&&f?.async===!1&&f.jitless!==!0?(s||(s=i(t.shape)),m=s(m,f),p?ds([],y,m,f,d,e,f?.abortEarly===!0):m):n(m,f):(m.issues.push({expected:"object",code:"invalid_type",input:y,inst:e}),m)}});function _i(e,t,n,r){for(let i of e)if(i.issues.length===0)return t.value=i.value,t;let o=e.filter(i=>!ne(i));return o.length===1?(t.value=o[0].value,o[0]):(t.issues.push({code:"invalid_union",input:t.value,inst:n,errors:e.map(i=>i.issues.map(s=>re(s,r,j())))}),t)}var fs=h("$ZodUnion",(e,t)=>{O.init(e,t),z(e,"optin",r=>r.def.options.some(o=>o._zod.optin==="defaulted")?"defaulted":r.def.options.some(o=>o._zod.optin!==void 0)?"optional":void 0),z(e,"optout",r=>r.def.options.some(o=>o._zod.optout==="optional")?"optional":void 0),z(e,"values",r=>{if(r.def.options.every(o=>o._zod.values))return new Set(r.def.options.flatMap(o=>Array.from(o._zod.values)))}),z(e,"pattern",r=>{if(r.def.options.every(o=>o._zod.pattern)){let o=r.def.options.map(i=>i._zod.pattern);return new RegExp(`^(${o.map(i=>Xe(i.source)).join("|")})$`)}});let n=t.options.length===1?t.options[0]._zod.run:null;e._zod.parse=(r,o)=>{if(n)return n(r,o);let i=!1,s=[];for(let a of t.options){let c=a._zod.run({value:r.value,issues:[]},o);if(c instanceof Promise)s.push(c),i=!0;else{if(c.issues.length===0)return c;s.push(c)}}return i?Promise.all(s).then(a=>_i(a,r,e,o)):_i(s,r,e,o)}});var hs=h("$ZodIntersection",(e,t)=>{O.init(e,t),e._zod.parse=(n,r)=>{let o=n.value,i=t.left._zod.run({value:o,issues:[]},r),s=t.right._zod.run({value:o,issues:[]},r);return i instanceof Promise||s instanceof Promise?Promise.all([i,s]).then(([c,l])=>zi(n,c,l)):zi(n,i,s)}});function Hn(e,t){if(e===t)return{valid:!0,data:e};if(e instanceof Date&&t instanceof Date&&+e==+t)return{valid:!0,data:e};if(ge(e)&&ge(t)){let n=Object.keys(t),r=Object.keys(e).filter(i=>n.indexOf(i)!==-1),o={...e,...t};Object.prototype.hasOwnProperty.call(o,"__proto__")&&delete o.__proto__;for(let i of r){if(i==="__proto__")continue;let s=Hn(e[i],t[i]);if(!s.valid)return{valid:!1,mergeErrorPath:[i,...s.mergeErrorPath]};o[i]=s.data}return{valid:!0,data:o}}if(Array.isArray(e)&&Array.isArray(t)){if(e.length!==t.length)return{valid:!1,mergeErrorPath:[]};let n=[];for(let r=0;r<e.length;r++){let o=e[r],i=t[r],s=Hn(o,i);if(!s.valid)return{valid:!1,mergeErrorPath:[r,...s.mergeErrorPath]};n.push(s.data)}return{valid:!0,data:n}}return{valid:!1,mergeErrorPath:[]}}function zi(e,t,n){let r=new Map,o,i=new Map,s=(l,u)=>{let p;if(l.code==="unrecognized_keys"&&!l.path?.length)o??(o=l),p=l.keys;else if(l.code==="invalid_key"&&l.origin==="record"&&l.path?.length===1){let d=String(l.path[0]);i.has(d)||i.set(d,l),p=[d]}else return!1;for(let d of p)r.has(d)||r.set(d,{}),r.get(d)[u]=!0;return!0};for(let l of t.issues)s(l,"l")||e.issues.push(l);for(let l of n.issues)s(l,"r")||e.issues.push(l);let a=[...r].filter(([,l])=>l.l&&l.r).map(([l])=>l);if(a.length){let l=o?a.filter(u=>o.keys.includes(u)):[];l.length&&e.issues.push({...o,keys:l});for(let u of a)!l.includes(u)&&i.has(u)&&e.issues.push(i.get(u))}let c=Hn(t.value,n.value);if(!c.valid){if(ne(e))return e;throw new Error(`Unmergable intersection. Error path: ${JSON.stringify(c.mergeErrorPath)}`)}return e.value=c.data,e}var ys=h("$ZodRecord",(e,t)=>{O.init(e,t);let n=J.memoizer;n?.attach(e),e._zod.parse=(r,o)=>{let i=r.value;if(!ge(i))return r.issues.push({expected:"record",code:"invalid_type",input:i,inst:e}),r;let s=[],a=t.keyType._zod.values;if(a&&!t.partial){r.value=n?n.alloc(e,r,{},o):{};let c=new Set;for(let u of a)if(typeof u=="string"||typeof u=="number"||typeof u=="symbol"){if(c.add(typeof u=="number"?u.toString():u),u==="__proto__")continue;let p=t.keyType._zod.run({value:u,issues:[]},o);if(p instanceof Promise)throw new Error("Async schemas not supported in object keys currently");if(p.issues.length){r.issues.push({code:"invalid_key",origin:"record",issues:p.issues.map(f=>re(f,o,j())),input:u,path:[u],inst:e});continue}let d=p.value;if(d==="__proto__")continue;let m=t.valueType._zod.run({value:i[u],issues:[]},o);m instanceof Promise?s.push(m.then(f=>{f.issues.length&&r.issues.push(...de(u,f.issues)),r.value[d]=f.value})):(m.issues.length&&r.issues.push(...de(u,m.issues)),r.value[d]=m.value)}let l;for(let u in i)if(!c.has(u))if(t.mode==="loose"){if(u==="__proto__")continue;r.value[u]=i[u]}else l=l??[],l.push(u);l&&l.length>0&&r.issues.push({code:"unrecognized_keys",input:i,inst:e,keys:l,continue:!0})}else{r.value=n?n.alloc(e,r,{},o):{};let c;for(let l of Reflect.ownKeys(i)){if(l==="__proto__"||!Object.prototype.propertyIsEnumerable.call(i,l))continue;let u=t.keyType._zod.run({value:l,issues:[]},o);if(u instanceof Promise)throw new Error("Async schemas not supported in object keys currently");if(typeof l=="string"&&rt.test(l)&&u.issues.length){let f=t.keyType._zod.run({value:Number(l),issues:[]},o);if(f instanceof Promise)throw new Error("Async schemas not supported in object keys currently");f.issues.length===0&&(u=f)}if(u.issues.length){t.mode==="loose"?r.value[l]=i[l]:a?(c=c??[],c.push(l)):r.issues.push({code:"invalid_key",origin:"record",issues:u.issues.map(f=>re(f,o,j())),input:l,path:[l],inst:e});continue}let d=u.value;if(d==="__proto__")continue;let m=t.valueType._zod.run({value:i[l],issues:[]},o);m instanceof Promise?s.push(m.then(f=>{f.issues.length&&r.issues.push(...de(l,f.issues)),r.value[d]=f.value})):(m.issues.length&&r.issues.push(...de(l,m.issues)),r.value[d]=m.value)}c&&c.length>0&&r.issues.push({code:"unrecognized_keys",input:i,inst:e,keys:c,continue:!0})}return s.length?Promise.all(s).then(()=>r):r}});var gs=h("$ZodEnum",(e,t)=>{O.init(e,t);let n=Ce(t.entries),r=new Set(n);e._zod.values=r,z(e,"pattern",o=>{let i=Ce(o.def.entries).filter(s=>Zn.has(typeof s));return new RegExp(i.length?`^(${i.map(s=>pe(s.toString())).join("|")})$`:"^[^\\s\\S]$")}),e._zod.parse=(o,i)=>{let s=o.value;return r.has(s)||o.issues.push({code:"invalid_value",values:n,input:s,inst:e}),o}}),bs=h("$ZodLiteral",(e,t)=>{O.init(e,t);let n=new Set(t.values);e._zod.values=n,z(e,"pattern",r=>{let o=r.def.values;return new RegExp(o.length?`^(${o.map(i=>typeof i=="string"?pe(i):i?pe(i.toString()):String(i)).join("|")})$`:"^[^\\s\\S]$")}),e._zod.parse=(r,o)=>{let i=r.value;return n.has(i)||r.issues.push({code:"invalid_value",values:t.values,input:i,inst:e}),r}});var ks=h("$ZodTransform",(e,t)=>{O.init(e,t),e._zod.optin="optional",J.memoizer?.guard(e),e._zod.parse=(n,r)=>{if(r.direction==="backward")throw new Ie(e.constructor.name);let o=t.transform(n.value,n);if(r.async)return(o instanceof Promise?o:Promise.resolve(o)).then(s=>(n.value=s,n));if(o instanceof Promise)throw new oe;return n.value=o,n}});function $i(e,t){return e.value=t.issues.length?void 0:t.value,e}var qn=h("$ZodOptional",(e,t)=>{O.init(e,t),z(e,"optin",n=>n.def.innerType._zod.optin==="defaulted"?"defaulted":"optional"),e._zod.optout="optional",z(e,"values",n=>{let r=n.def.innerType._zod.values;return r?new Set([...r,void 0]):void 0}),z(e,"pattern",n=>{let r=n.def.innerType._zod.pattern;return r?new RegExp(`^(${Xe(r.source)})?$`):void 0}),e._zod.parse=(n,r)=>{if(n.value===void 0){if(t.innerType._zod.optin!=="defaulted")return n;let o=t.innerType._zod.run({value:n.value,issues:[]},r);return o instanceof Promise?o.then(i=>$i(n,i)):$i(n,o)}return t.innerType._zod.run(n,r)}}),vs=h("$ZodExactOptional",(e,t)=>{qn.init(e,t),z(e,"values",n=>n.def.innerType._zod.values),z(e,"pattern",n=>n.def.innerType._zod.pattern),e._zod.parse=(n,r)=>t.innerType._zod.run(n,r)}),xs=h("$ZodNullable",(e,t)=>{O.init(e,t),z(e,"optin",n=>n.def.innerType._zod.optin),z(e,"optout",n=>n.def.innerType._zod.optout),z(e,"pattern",n=>{let r=n.def.innerType._zod.pattern;return r?new RegExp(`^(${Xe(r.source)}|null)$`):void 0}),z(e,"values",n=>n.def.innerType._zod.values?new Set([...n.def.innerType._zod.values,null]):void 0),e._zod.parse=(n,r)=>n.value===null?n:t.innerType._zod.run(n,r)}),ws=h("$ZodDefault",(e,t)=>{O.init(e,t),e._zod.optin="defaulted",z(e,"values",n=>n.def.innerType._zod.values),e._zod.parse=(n,r)=>{if(r.direction==="backward")return t.innerType._zod.run(n,r);if(n.value===void 0)return n.value=t.defaultValue,n;let o=t.innerType._zod.run(n,r);return o instanceof Promise?o.then(i=>Si(i,t)):Si(o,t)}});function Si(e,t){return e.value===void 0&&(e.value=t.defaultValue),e}var _s=h("$ZodPrefault",(e,t)=>{O.init(e,t),e._zod.optin="defaulted",z(e,"values",n=>n.def.innerType._zod.values),e._zod.parse=(n,r)=>(r.direction==="backward"||n.value===void 0&&(n.value=t.defaultValue),t.innerType._zod.run(n,r))}),zs=h("$ZodNonOptional",(e,t)=>{O.init(e,t),z(e,"values",n=>{let r=n.def.innerType._zod.values;return r?new Set([...r].filter(o=>o!==void 0)):void 0}),e._zod.parse=(n,r)=>{let o=t.innerType._zod.run(n,r);return o instanceof Promise?o.then(i=>Pi(i,e)):Pi(o,e)}});function Pi(e,t){return!e.issues.length&&e.value===void 0&&e.issues.push({code:"invalid_type",expected:"nonoptional",input:e.value,inst:t}),e}function Zi(e,t,n,r){return t.issues.length?(e.value=n.catchValue({...t,value:e.value,error:{issues:t.issues.map(o=>re(o,r,j()))},input:e.value}),e):(e.value=t.value,t.memo&&(e.memo=!0),e)}var $s=h("$ZodCatch",(e,t)=>{O.init(e,t),z(e,"optin",n=>n.def.innerType._zod.optin==="defaulted"?"defaulted":"optional"),z(e,"optout",n=>n.def.innerType._zod.optout),z(e,"values",n=>n.def.innerType._zod.values),e._zod.parse=(n,r)=>{if(r.direction==="backward")return t.innerType._zod.run(n,r);let o=t.innerType._zod.run({value:n.value,issues:[]},r);return o instanceof Promise?o.then(i=>Zi(n,i,t,r)):Zi(n,o,t,r)}});var Ss=h("$ZodPipe",(e,t)=>{O.init(e,t),z(e,"values",n=>n.def.in._zod.values),z(e,"optin",n=>n.def.in._zod.optin),z(e,"optout",n=>n.def.out._zod.optout),z(e,"propValues",n=>n.def.in._zod.propValues),e._zod.parse=(n,r)=>{if(r.direction==="backward"){let i=t.out._zod.run(n,r);return i instanceof Promise?i.then(s=>Dt(s,t.in,r)):Dt(i,t.in,r)}let o=t.in._zod.run(n,r);return o instanceof Promise?o.then(i=>Dt(i,t.out,r)):Dt(o,t.out,r)}});function Dt(e,t,n){return e.issues.some(r=>r.code!=="unrecognized_keys")?(e.aborted=!0,e):t._zod.run({value:e.value,issues:e.issues},n)}var Ps=h("$ZodReadonly",(e,t)=>{O.init(e,t),z(e,"propValues",n=>n.def.innerType._zod.propValues),z(e,"values",n=>n.def.innerType._zod.values),z(e,"optin",n=>n.def.innerType?._zod?.optin),z(e,"optout",n=>n.def.innerType?._zod?.optout),e._zod.parse=(n,r)=>{if(r.direction==="backward")return t.innerType._zod.run(n,r);let o=t.innerType._zod.run(n,r);return o instanceof Promise?o.then(Ni):Ni(o)}});function Ni(e){return e.memo||(e.value=Object.freeze(e.value)),e}var Zs=h("$ZodLazy",(e,t)=>{O.init(e,t),zn(e._zod,"innerType",()=>{let n=t;return n._cachedInner||(n._cachedInner=t.getter()),n._cachedInner}),z(e,"pattern",n=>n.innerType?._zod?.pattern),z(e,"propValues",n=>n.innerType?._zod?.propValues),z(e,"optin",n=>n.innerType?._zod?.optin??void 0),z(e,"optout",n=>n.innerType?._zod?.optout??void 0),e._zod.parse=(n,r)=>e._zod.innerType._zod.run(n,r)}),Ns=h("$ZodCustom",(e,t)=>{F.init(e,t),O.init(e,t),e._zod.parse=(n,r)=>n,e._zod.check=n=>{let r=n.value,o=t.fn(r);if(o instanceof Promise)return o.then(i=>Ai(i,n,r,e));Ai(o,n,r,e)}});function Ai(e,t,n,r){if(!e){let o={code:"custom",input:n,inst:r,path:[...r._zod.def.path??[]],continue:!r._zod.def.abort};r._zod.def.params&&(o.params=r._zod.def.params),t.issues.push(Ee(o))}}var Yn=class extends Error{constructor(){super("Cannot parse a reference cycle that closes through a transform"),this.name="ZodCyclicError"}},Qn="~memo",As=[];function Os(e){return e!==null&&typeof e=="object"}function Xn(e){return e.map(t=>t.path?{...t,path:t.path.slice()}:{...t})}var Cs=new WeakMap,it=0,Ut=1,st=2;function Kt(e,t,n){let r=Cs.get(e);if(r!==void 0)return r?st:it;if(t.has(e))return st;t.add(e);let o=it,i=u=>{if(o!==st&&u?._zod){let p=Kt(u,t,n);p>o&&(o=p)}},s=(u,p)=>{let d=it;for(let m of Reflect.ownKeys(u)){let f=Object.getOwnPropertyDescriptor(u,m);if(p&&!f.enumerable)continue;let y=f.get?Ut:f.value?._zod?Kt(f.value,t,n):it;y>d&&(d=y)}return d},a=u=>{u>o&&(o=u)},c=e._zod.def,l=c.type;switch(l){case"object":{let u=Ye(c);a(u?s(u,!0):Ut),i(c.catchall);break}case"array":i(c.element);break;case"tuple":for(let u of c.items)i(u);i(c.rest);break;case"record":case"map":i(c.keyType),i(c.valueType);break;case"set":i(c.valueType);break;case"union":for(let u of c.options)i(u);break;case"intersection":i(c.left),i(c.right);break;case"optional":case"nullable":case"default":case"prefault":case"catch":case"readonly":case"nonoptional":case"promise":case"success":i(c.innerType);break;case"pipe":i(c.in),i(c.out);break;case"function":i(c.input),i(c.output);break;case"lazy":{let u=c._cachedInner??(n?e._zod.innerType:void 0);a(u?Kt(u,t,!1):Ut);break}case"template_literal":case"string":case"number":case"int":case"boolean":case"bigint":case"symbol":case"undefined":case"null":case"void":case"never":case"any":case"unknown":case"date":case"nan":case"enum":case"literal":case"file":case"transform":case"custom":break;default:for(let u in c){let p=Object.getOwnPropertyDescriptor(c,u);if(!p||p.get)continue;let d=p.value;if(!(!d||typeof d!="object")){if(d._zod)i(d);else if(Array.isArray(d))for(let m of d)i(m)}}}return t.delete(e),yd(e,o)}function yd(e,t){return t!==Ut&&Cs.set(e,t===st),t}function gd(e,t){let n=e.buckets.get(t);return n||(n=new WeakMap,e.buckets.set(t,n)),n}var jt,Bt=[],bd={alloc(e,t,n){let r=jt;if(!r)return n;jt=void 0;let o={value:n,issues:null};return r.set(t.value,o),Bt.push(o),n},guard(e){var t;(t=e._zod).deferred??(t.deferred=[]),e._zod.deferred.push(()=>{let n=e._zod.parse,r=(o,i)=>{if(i.direction!=="backward"&&kd(i,o.value))throw new Yn;return n(o,i)};e._zod.parse=r,e._zod.run===n&&(e._zod.run=r)})},attach(e){var t;let n,r=!1,o,i;(t=e._zod).deferred??(t.deferred=[]),e._zod.deferred.push(()=>{let s=e._zod.parse,a=(c,l)=>{if(n===void 0){let k=Kt(e,new Set,!1);if(k===it)return e._zod.parse=s,e._zod.run===a&&(e._zod.run=s),s(c,l);k===st||r?n=!0:r=!0}let u=c.value;if(!Os(u))return s(c,l);let p=l[Qn];p||(p={buckets:new WeakMap,backEdges:void 0},l[Qn]=p);let d;o===l?d=i:(d=gd(p,e),o=l,i=d);let m=d.get(u);if(m)return c.value=m.value,m.issues?m.issues.length&&c.issues.push(...Xn(m.issues)):(c.memo=!0,p.backEdges??(p.backEdges=new WeakSet),p.backEdges.add(m.value)),c;jt=d;let f=Bt.length,y=s(c,l);jt=void 0;let g=Bt.length>f?Bt.pop():void 0;return y instanceof Promise?y.then(k=>(g&&(g.issues=k.issues.length?Xn(k.issues):As),k)):(g&&(g.issues=y.issues.length?Xn(y.issues):As),y)};e._zod.parse=a,e._zod.run===s&&(e._zod.run=a)})}};function er(){return bd}function kd(e,t){let n=e[Qn]?.backEdges;return n!==void 0&&Os(t)&&n.has(t)}var vd=()=>{let e={string:{unit:"characters",verb:"to have"},file:{unit:"bytes",verb:"to have"},array:{unit:"items",verb:"to have"},set:{unit:"items",verb:"to have"},map:{unit:"entries",verb:"to have"}};function t(i){return e[i]??null}let n={regex:"input",email:"email address",url:"URL",emoji:"emoji",uuid:"UUID",uuidv4:"UUIDv4",uuidv6:"UUIDv6",nanoid:"nanoid",guid:"GUID",cuid:"cuid",cuid2:"cuid2",ulid:"ULID",xid:"XID",ksuid:"KSUID",datetime:"ISO datetime",date:"ISO date",time:"ISO time",duration:"ISO duration",ipv4:"IPv4 address",ipv6:"IPv6 address",mac:"MAC address",cidrv4:"IPv4 range",cidrv6:"IPv6 range",base64:"base64-encoded string",base64url:"base64url-encoded string",json_string:"JSON string",e164:"E.164 number",currency_code:"currency code",credit_card:"credit card number",iban:"IBAN",jwt:"JWT",template_literal:"input"},r={nan:"NaN"};function o(i,s){return i==="number"&&typeof s=="number"&&!Number.isFinite(s)?String(s):r[i]??i}return i=>{switch(i.code){case"invalid_type":{let s=o(i.expected),a=On(i.input),c=o(a,i.input);return`Invalid input: expected ${s}, received ${c}`}case"invalid_value":return i.values.length===1?`Invalid input: expected ${zt(i.values[0])}`:`Invalid option: expected one of ${wt(i.values,"|")}`;case"too_big":{let s=i.exact?"exactly ":i.inclusive?"<=":"<",a=t(i.origin);return a?`Too big: expected ${i.origin??"value"} to have ${s}${i.maximum.toString()} ${a.unit??"elements"}`:`Too big: expected ${i.origin??"value"} to be ${s}${i.maximum.toString()}`}case"too_small":{let s=i.exact?"exactly ":i.inclusive?">=":">",a=t(i.origin);return a?`Too small: expected ${i.origin} to have ${s}${i.minimum.toString()} ${a.unit}`:`Too small: expected ${i.origin} to be ${s}${i.minimum.toString()}`}case"invalid_format":{let s=i;return s.format==="starts_with"?`Invalid string: must start with "${s.prefix}"`:s.format==="ends_with"?`Invalid string: must end with "${s.suffix}"`:s.format==="includes"?`Invalid string: must include "${s.includes}"`:s.format==="regex"?`Invalid string: must match pattern ${s.pattern}`:`Invalid ${n[s.format]??i.format}`}case"not_multiple_of":return`Invalid number: must be a multiple of ${i.divisor}`;case"unrecognized_keys":return`Unrecognized key${i.keys.length>1?"s":""}: ${wt(i.keys,", ")}`;case"invalid_key":return`Invalid key in ${i.origin}`;case"invalid_union":return i.options&&Array.isArray(i.options)&&i.options.length>0?`Invalid discriminator value. Expected ${i.options.map(a=>`'${a}'`).join(" | ")}`:i.inclusive===!1?"Invalid input: more than one option matched":"Invalid input";case"invalid_element":return`Invalid value in ${i.origin}`;default:return"Invalid input"}}};function Ts(){return{localeError:vd()}}var Es;var tr=class{constructor(){this._map=new WeakMap,this._idmap=new Map}add(t,...n){let r=n[0];return this._map.set(t,r),r&&typeof r=="object"&&"id"in r&&this._idmap.set(r.id,t),this}clear(){return this._map=new WeakMap,this._idmap=new Map,this}remove(t){let n=this._map.get(t);return n&&typeof n=="object"&&"id"in n&&this._idmap.delete(n.id),this._map.delete(t),this}get(t){let n=t._zod.parent;if(n){let r={...this.get(n)??{}};delete r.id;let o={...r,...this._map.get(t)};return Object.keys(o).length?o:void 0}return this._map.get(t)}has(t){return this._map.has(t)}};function Is(){return new tr}(Es=globalThis).__zod_globalRegistry??(Es.__zod_globalRegistry=Is());var be=globalThis.__zod_globalRegistry;function Ds(e){return e.checks&&(e.checks=[...e.checks]),e}function Rs(e,t){return new e(Ds({type:"string",...v(t)}))}function Ms(e,t){return new e({type:"string",format:"email",check:"string_format",abort:!1,...v(t)})}function Ls(e,t){return new e({type:"string",format:"guid",check:"string_format",abort:!1,...v(t)})}function Fs(e,t){return new e({type:"string",format:"uuid",check:"string_format",abort:!1,...v(t)})}function js(e,t){return new e({type:"string",format:"uuid",check:"string_format",abort:!1,version:"v4",...v(t)})}function Bs(e,t){return new e({type:"string",format:"uuid",check:"string_format",abort:!1,version:"v6",...v(t)})}function Us(e,t){return new e({type:"string",format:"uuid",check:"string_format",abort:!1,version:"v7",...v(t)})}function Ks(e,t){return new e({type:"string",format:"url",check:"string_format",abort:!1,...v(t)})}function Js(e,t){return new e({type:"string",format:"emoji",check:"string_format",abort:!1,...v(t)})}function Hs(e,t){return new e({type:"string",format:"nanoid",check:"string_format",abort:!1,...v(t)})}function Vs(e,t){return new e({type:"string",format:"cuid",check:"string_format",abort:!1,...v(t)})}function Ws(e,t){return new e({type:"string",format:"cuid2",check:"string_format",abort:!1,...v(t)})}function Gs(e,t){return new e({type:"string",format:"ulid",check:"string_format",abort:!1,...v(t)})}function qs(e,t){return new e({type:"string",format:"xid",check:"string_format",abort:!1,...v(t)})}function Xs(e,t){return new e({type:"string",format:"ksuid",check:"string_format",abort:!1,...v(t)})}function Ys(e,t){return new e({type:"string",format:"ipv4",check:"string_format",abort:!1,...v(t)})}function Qs(e,t){return new e({type:"string",format:"ipv6",check:"string_format",abort:!1,...v(t)})}function ea(e,t){return new e({type:"string",format:"cidrv4",check:"string_format",abort:!1,...v(t)})}function ta(e,t){return new e({type:"string",format:"cidrv6",check:"string_format",abort:!1,...v(t)})}function na(e,t){return new e({type:"string",format:"base64",check:"string_format",abort:!1,...v(t)})}function ra(e,t){return new e({type:"string",format:"base64url",check:"string_format",abort:!1,...v(t)})}function oa(e,t){return new e({type:"string",format:"e164",check:"string_format",abort:!1,...v(t)})}function ia(e,t){return new e({type:"string",format:"jwt",check:"string_format",abort:!1,...v(t)})}function sa(e,t){return new e({type:"string",format:"datetime",check:"string_format",offset:!1,local:!1,precision:null,...v(t)})}function aa(e,t){return new e({type:"string",format:"date",check:"string_format",...v(t)})}function ca(e,t){return new e({type:"string",format:"time",check:"string_format",precision:null,...v(t)})}function la(e,t){return new e({type:"string",format:"duration",check:"string_format",...v(t)})}function ua(e,t){return new e(Ds({type:"number",checks:[],...v(t)}))}function pa(e,t){return new e({type:"number",check:"number_format",abort:!1,format:"safeint",...v(t)})}function da(e,t){return new e({type:"boolean",...v(t)})}function ma(e,t){return new e({type:"null",...v(t)})}function fa(e){return new e({type:"unknown"})}function ha(e,t){return new e({type:"never",...v(t)})}function Jt(e,t){return new Kn({check:"less_than",...v(t),value:e,inclusive:!1})}function at(e,t){return new Kn({check:"less_than",...v(t),value:e,inclusive:!0})}function Ht(e,t){return new Jn({check:"greater_than",...v(t),value:e,inclusive:!1})}function ct(e,t){return new Jn({check:"greater_than",...v(t),value:e,inclusive:!0})}function Vt(e,t){return new ai({check:"multiple_of",...v(t),value:e})}function Wt(e,t){return new li({check:"max_length",...v(t),maximum:e})}function Re(e,t){return new ui({check:"min_length",...v(t),minimum:e})}function Gt(e,t){return new pi({check:"length_equals",...v(t),length:e})}function nr(e,t){return new di({check:"string_format",format:"regex",...v(t),pattern:e})}function rr(e){return new mi({check:"string_format",format:"lowercase",...v(e)})}function or(e){return new fi({check:"string_format",format:"uppercase",...v(e)})}function ir(e,t){return new hi({check:"string_format",format:"includes",...v(t),includes:e})}function sr(e,t){return new yi({check:"string_format",format:"starts_with",...v(t),prefix:e})}function ar(e,t){return new gi({check:"string_format",format:"ends_with",...v(t),suffix:e})}function ke(e){return new bi({check:"overwrite",tx:e})}function cr(e){return ke(t=>t.normalize(e))}function lr(){return ke(e=>e.trim())}function ur(){return ke(e=>e.toLowerCase())}function pr(){return ke(e=>e.toUpperCase())}function dr(){return ke(e=>Sn(e))}function ya(e,t,n){return new e({type:"array",element:t,...v(n)})}function ga(e,t,n){return new e({type:"custom",check:"custom",fn:t,...v(n)})}function ba(e,t){let n=xd(r=>(r.addIssue=o=>{if(typeof o=="string")r.issues.push(Ee(o,r.value,n._zod.def));else{let i=o;i.fatal&&(i.continue=!1),i.code??(i.code="custom"),"input"in i||(i.input=r.value),i.inst??(i.inst=n),i.continue??(i.continue=!n._zod.def.abort),r.issues.push(Ee(i))}},e(r.value,r)),t);return n}function xd(e,t){let n=new F({check:"custom",...v(t)});return n._zod.check=e,n}function lt(e,...t){for(let n of t)for(let r of Reflect.ownKeys(n))Object.prototype.propertyIsEnumerable.call(n,r)&&X(e,r,n[r]);return e}function fr(e){let t=e?.target??"draft-2020-12";return t==="draft-4"&&(t="draft-04"),t==="draft-7"&&(t="draft-07"),{processors:e.processors??{},metadataRegistry:e?.metadata??be,target:t,unrepresentable:e?.unrepresentable??"throw",override:e?.override??(()=>{}),io:e?.io??"output",counter:0,seen:new Map,sharedDefsExtractedFor:void 0,sharedEmitDoneFor:void 0,cycles:e?.cycles??"ref",reused:e?.reused??"inline",intersections:[],deferred:[],external:e?.external??void 0}}function me(e,t,n,r,o){let i=typeof t.unrepresentable=="function"?t.unrepresentable({zodSchema:e,path:r.path,message:o}):t.unrepresentable;if(i==="any")return!1;if(i===void 0||i==="throw")throw new Error(o);return Object.assign(n,i),!0}function R(e,t,n={path:[],schemaPath:[]}){var r;let o=e._zod.def,i=t.seen.get(e);if(i)return i.count++,n.schemaPath.includes(e)&&(i.cycle=n.path),i.schema;let s={schema:{},count:1,cycle:void 0,path:n.path};t.seen.set(e,s),t.sharedDefsExtractedFor=void 0,t.sharedEmitDoneFor=void 0;let a=e._zod.toJSONSchema?.();if(a)s.schema=a;else{let u={...n,schemaPath:[...n.schemaPath,e],path:n.path};if(e._zod.processJSONSchema)e._zod.processJSONSchema(t,s.schema,u);else{let d=s.schema,m=t.processors[o.type];if(!m)throw new Error(`[toJSONSchema]: Non-representable type encountered: ${o.type}`);m(e,t,d,u)}let p=e._zod.parent;p&&(s.ref||(s.ref=p),R(p,t,u),t.seen.get(p).isParent=!0)}let c=t.metadataRegistry.get(e);return c&&lt(s.schema,c),t.io==="input"&&B(e)&&(delete s.schema.examples,delete s.schema.default),t.io==="input"&&"_prefault"in s.schema&&((r=s.schema).default??(r.default=s.schema._prefault)),delete s.schema._prefault,t.seen.get(e).schema}function ka(e){return e.replace(/~/g,"~0").replace(/\//g,"~1")}function hr(e,t){let n=e.seen.get(t);if(!n)throw new Error("Unprocessed schema. This is a bug in Zod.");if(e.external&&e.sharedDefsExtractedFor===e.external)return;let r=new Map;for(let s of e.seen.entries()){let a=e.metadataRegistry.get(s[0])?.id;if(a){let c=r.get(a);if(c&&c!==s[0])throw new Error(`Duplicate schema id "${a}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);r.set(a,s[0])}}let o=s=>{let a=e.target==="draft-2020-12"?"$defs":"definitions";if(e.external){let p=e.external.registry.get(s[0])?.id,d=e.external.uri??(f=>f);if(p)return{ref:d(p)};let m=s[1].defId??s[1].schema.id??`schema${e.counter++}`;return s[1].defId=m,{defId:m,ref:`${d("__shared")}#/${a}/${ka(m)}`}}let c="#",l=`${c}/${a}/`;if(s[1]===n&&!s[1].schema.id)return{ref:c};let u=s[1].schema.id??`__schema${e.counter++}`;return{defId:u,ref:l+ka(u)}},i=s=>{if(s[1].schema.$ref)return;let a=s[1],{ref:c,defId:l}=o(s);a.def={...a.schema},l&&(a.defId=l);let u=a.schema;for(let p in u)delete u[p];u.$ref=c};if(e.cycles==="throw")for(let s of e.seen.entries()){let a=s[1];if(a.cycle)throw new Error(`Cycle detected: #/${a.cycle?.join("/")}/<root>

Set the \`cycles\` parameter to \`"ref"\` to resolve cyclical schemas with defs.`)}for(let s of e.seen.entries()){let a=s[1];if(t===s[0]){i(s);continue}if(e.external){let l=e.external.registry.get(s[0])?.id;if(t!==s[0]&&l){i(s);continue}}if(e.metadataRegistry.get(s[0])?.id){i(s);continue}if(a.cycle){i(s);continue}a.count>1&&e.reused==="ref"&&i(s)}e.external&&(e.sharedDefsExtractedFor=e.external)}function wa(e){let t=e.anyOf;if(!Array.isArray(t)||t.length===0||e.type!==void 0)return;let n=[];for(let r of t){if(!r||typeof r!="object")return;wa(r);let o=Object.keys(r);if(o.length!==1||o[0]!=="type")return;let i=r.type;for(let s of Array.isArray(i)?i:[i]){if(typeof s!="string")return;n.includes(s)||n.push(s)}}delete e.anyOf,e.type=n.length===1?n[0]:n}var _a=new Set(["type","properties","required","additionalProperties"]),va=["oneOf","anyOf"];function xa(e){let t=e.additionalProperties;return t===void 0||t===!1||typeof t!="object"||t===null?null:Object.keys(t).length?t:null}function mr(e){let t=[];for(let i of e){if(typeof i!="object"||i.type!=="object")return null;for(let s in i)if(!_a.has(s))return null;t.push(i)}let n={},r=new Set;for(let i of t){for(let s in i.properties){if(Object.prototype.hasOwnProperty.call(n,s))continue;let a=[];for(let l of t){let u=l.properties?.[s]??xa(l);u!=null&&(a.some(p=>JSON.stringify(p)===JSON.stringify(u))||a.push(u))}let c=a.length===1?a[0]:mr(a)??{allOf:a};X(n,s,c)}for(let s of i.required??[])r.add(s)}let o={type:"object",properties:n};if(r.size&&(o.required=[...r]),t.every(i=>i.additionalProperties===!1))o.additionalProperties=!1;else{let i=[];for(let s of t){let a=xa(s);a&&!i.some(c=>JSON.stringify(c)===JSON.stringify(a))&&i.push(a)}i.length===1?o.additionalProperties=i[0]:i.length>1&&(o.additionalProperties={allOf:i})}return o}function wd(e){let t=e.allOf;if(!Array.isArray(t)||t.length<2)return;for(let o of _a)if(o in e)return;let n=t.filter(o=>va.some(i=>Array.isArray(o[i]))),r=null;if(!n.length)r=mr(t);else{let o=n[0],i=va.find(c=>Array.isArray(o[c]));if(Object.keys(o).length!==1)return;let s=t.filter(c=>c!==o),a=o[i].map(c=>mr([...s,c]));if(a.some(c=>!c))return;r={[i]:a}}r&&(delete e.allOf,lt(e,r))}function yr(e,t){let n=e.seen.get(t);if(!n)throw new Error("Unprocessed schema. This is a bug in Zod.");let r=a=>{let c=e.seen.get(a);if(c.ref===null)return;let l=c.def??c.schema,u={...l},p=c.ref;if(c.ref=null,p){r(p);let m=e.seen.get(p),f=m.schema;if(f.$ref&&(e.target==="draft-07"||e.target==="draft-04"||e.target==="openapi-3.0")?(l.allOf=l.allOf??[],l.allOf.push(f)):lt(l,f),lt(l,u),a._zod.parent===p)for(let g in l)g==="$ref"||g==="allOf"||g in u||delete l[g];if(f.$ref&&m.def)for(let g in l)g==="$ref"||g==="allOf"||g in m.def&&JSON.stringify(l[g])===JSON.stringify(m.def[g])&&delete l[g]}let d=a._zod.parent;if(d&&d!==p){r(d);let m=e.seen.get(d);if(m?.schema.$ref&&(l.$ref=m.schema.$ref,m.def))for(let f in l)f==="$ref"||f==="allOf"||f in m.def&&JSON.stringify(l[f])===JSON.stringify(m.def[f])&&delete l[f]}e.override({zodSchema:a,jsonSchema:l,path:c.path??[]})};if(!e.external||e.sharedEmitDoneFor!==e.external){for(let a of[...e.seen.entries()].reverse())r(a[0]);if(e.target!=="openapi-3.0")for(let a of e.seen.entries())wa(a[1].def??a[1].schema);for(let a of e.deferred)a();if(e.intersections.length){let a=new Map;for(let c of e.seen.values())for(let l of[c.schema,c.def]){let u=l?.allOf;if(!Array.isArray(u))continue;let p=a.get(u);p?p.push(l):a.set(u,[l])}for(let c of e.intersections)for(let l of a.get(c)??[])wd(l)}}let o={};if(e.target==="draft-2020-12"?o.$schema="https://json-schema.org/draft/2020-12/schema":e.target==="draft-07"?o.$schema="http://json-schema.org/draft-07/schema#":e.target==="draft-04"?o.$schema="http://json-schema.org/draft-04/schema#":e.target,e.external?.uri){let a=e.external.registry.get(t)?.id;if(!a)throw new Error("Schema is missing an `id` property");o.$id=e.external.uri(a)}lt(o,n.defId?n.schema:n.def??n.schema);let i=e.metadataRegistry.get(t)?.id;i!==void 0&&o.id===i&&delete o.id;let s=e.external?.defs??{};if(!e.external||e.sharedEmitDoneFor!==e.external)for(let a of e.seen.entries()){let c=a[1];c.def&&c.defId&&(c.def.id===c.defId&&delete c.def.id,X(s,c.defId,c.def))}e.external&&(e.sharedEmitDoneFor=e.external),e.external||Object.keys(s).length>0&&(e.target==="draft-2020-12"?o.$defs=s:o.definitions=s);try{let a=JSON.parse(JSON.stringify(o));return Object.defineProperty(a,"~standard",{value:{...t["~standard"],jsonSchema:{input:ut(t,"input",e.processors),output:ut(t,"output",e.processors)}},enumerable:!1,writable:!1}),a}catch{throw new Error("Error converting schema to JSON.")}}function B(e,t){let n=t??{seen:new Set};if(n.seen.has(e))return!1;n.seen.add(e);let r=e._zod.def;if(r.type==="transform")return!0;if(r.type==="array")return B(r.element,n);if(r.type==="set")return B(r.valueType,n);if(r.type==="lazy")return B(r.getter(),n);if(r.type==="promise"||r.type==="optional"||r.type==="nonoptional"||r.type==="nullable"||r.type==="readonly"||r.type==="default"||r.type==="prefault"||r.type==="catch")return B(r.innerType,n);if(r.type==="intersection")return B(r.left,n)||B(r.right,n);if(r.type==="record"||r.type==="map")return B(r.keyType,n)||B(r.valueType,n);if(r.type==="pipe")return e._zod.traits.has("$ZodCodec")?!0:B(r.in,n)||B(r.out,n);if(r.type==="object"){for(let o in r.shape)if(B(r.shape[o],n))return!0;return!1}if(r.type==="union"){for(let o of r.options)if(B(o,n))return!0;return!1}if(r.type==="tuple"){for(let o of r.items)if(B(o,n))return!0;return!!(r.rest&&B(r.rest,n))}return!1}var za=(e,t={})=>n=>{let r=fr({...n,processors:t});return R(e,r),hr(r,e),yr(r,e)},ut=(e,t,n={})=>r=>{let{libraryOptions:o,target:i}=r??{},s=fr({...o??{},target:i,io:t,processors:n});return R(e,s),hr(s,e),yr(s,e)};var Me=(e,t,n)=>{(e[t]===void 0||n>e[t])&&(e[t]=n)},Le=(e,t,n)=>{(e[t]===void 0||n<e[t])&&(e[t]=n)},$a=(e,t)=>{Me(e,"minimum",t),Le(e,"maximum",t)},Na=(e,t)=>{e.multipleOf??(e.multipleOf=[]),e.multipleOf.includes(t)||e.multipleOf.push(t)},Aa=(e,t)=>{e.patterns??(e.patterns=new Set),e.patterns.add(t)},Oa=(e,t)=>{e.mime=e.mime?e.mime.filter(n=>t.includes(n)):[...t]},Ca=(e,t)=>{e.format=t,t.includes("int")&&(e.isInt=!0)},Sa=(e,t)=>Me(e,"minimum",t.minimum),Pa=(e,t)=>Le(e,"maximum",t.maximum),Za=e=>(t,n)=>{Ca(t,n.format);let[r,o]=e[n.format];Me(t,"minimum",r),Le(t,"maximum",o)},_d={greater_than:(e,t)=>Me(e,t.inclusive?"minimum":"exclusiveMinimum",t.value),less_than:(e,t)=>Le(e,t.inclusive?"maximum":"exclusiveMaximum",t.value),multiple_of:(e,t)=>Na(e,t.value),number_format:Za(Qe),bigint_format:Za($t),min_length:Sa,max_length:Pa,length_equals:(e,t)=>$a(e,t.length),min_size:Sa,max_size:Pa,size_equals:(e,t)=>$a(e,t.size),string_format:(e,t)=>{Ca(e,t.format),t.pattern&&Aa(e,t.pattern),(t.format==="base64"||t.format==="base64url")&&(e.contentEncoding=t.format),(t.local||t.precision===-1)&&(e.laxFormat=!0)},mime_type:(e,t)=>Oa(e,t.mime)};function Q(e){let t={},n=e._zod.def,r=e._zod.traits.has("$ZodCheck")?[e,...n.checks??[]]:n.checks??[];for(let i of r)_d[i._zod.def.check]?.(t,i._zod.def);let o=e._zod.bag;o.minimum!==void 0&&Me(t,"minimum",o.minimum),o.exclusiveMinimum!==void 0&&Me(t,"exclusiveMinimum",o.exclusiveMinimum),o.maximum!==void 0&&Le(t,"maximum",o.maximum),o.exclusiveMaximum!==void 0&&Le(t,"exclusiveMaximum",o.exclusiveMaximum),o.multipleOf!==void 0&&Na(t,o.multipleOf),o.format!==void 0&&(t.format??(t.format=o.format),o.format.includes("int")&&(t.isInt=!0)),o.mime&&Oa(t,o.mime);for(let i of o.patterns??[])Aa(t,i);return t}var zd={guid:"uuid",url:"uri",datetime:"date-time",json_string:"json-string",regex:""},$d=new Map([[Wn,Wo],[Ft,Go]]),Ta=e=>$d.get(e)??e,Ea=(e,t,n,r)=>{let o=n;o.type="string";let{minimum:i,maximum:s,format:a,patterns:c,contentEncoding:l,laxFormat:u}=Q(e);if(typeof i=="number"&&(o.minLength=i),typeof s=="number"&&(o.maxLength=s),a&&(o.format=zd[a]??a,o.format===""&&delete o.format,(a==="time"||u)&&delete o.format),l&&(o.contentEncoding=l),c&&c.size>0){let p=[...c].map(Ta);p.length===1?o.pattern=p[0].source:p.length>1&&(o.allOf=[...p.map(d=>({...t.target==="draft-07"||t.target==="draft-04"||t.target==="openapi-3.0"?{type:"string"}:{},pattern:d.source}))])}},Ia=(e,t,n,r)=>{let o=n,{minimum:i,maximum:s,multipleOf:a,exclusiveMaximum:c,exclusiveMinimum:l,isInt:u}=Q(e);o.type=u?"integer":"number";let p=typeof l=="number"&&l>=(i??Number.NEGATIVE_INFINITY),d=typeof c=="number"&&c<=(s??Number.POSITIVE_INFINITY),m=t.target==="draft-04"||t.target==="openapi-3.0";if(p?m?(o.minimum=l,o.exclusiveMinimum=!0):o.exclusiveMinimum=l:typeof i=="number"&&(o.minimum=i),d?m?(o.maximum=c,o.exclusiveMaximum=!0):o.exclusiveMaximum=c:typeof s=="number"&&(o.maximum=s),a){let f=new Set;for(let k of a)Number.isFinite(k)&&k!==0?f.add(Math.abs(k)):me(e,t,o,r,`A multipleOf divisor of ${k} cannot be represented in JSON Schema`);let[y,...g]=f;y!==void 0&&(o.multipleOf=y),g.length&&(o.allOf=[...o.allOf??[],...g.map(k=>({multipleOf:k}))])}},Da=(e,t,n,r)=>{n.type="boolean"};var Ra=(e,t,n,r)=>{t.target==="openapi-3.0"?(n.type="string",n.nullable=!0,n.enum=[null]):n.type="null"};var Ma=(e,t,n,r)=>{n.not={}};var La=(e,t,n,r)=>{};var Fa=(e,t,n,r)=>{let o=e._zod.def,i=Ce(o.entries);if(i.length===0){n.not={};return}i.every(s=>typeof s=="number")&&(n.type="number"),i.every(s=>typeof s=="string")&&(n.type="string"),n.enum=i},ja=(e,t,n,r)=>{let o=e._zod.def;if(o.values.length===0){n.not={};return}let i=[];for(let s of o.values)if(s===void 0){if(me(e,t,n,r,"Literal `undefined` cannot be represented in JSON Schema"))return}else if(typeof s=="bigint"){if(me(e,t,n,r,"BigInt literals cannot be represented in JSON Schema"))return;i.push(Number(s))}else i.push(s);if(i.length!==0)if(i.length===1){let s=i[0];n.type=s===null?"null":typeof s,t.target==="draft-04"||t.target==="openapi-3.0"?n.enum=[s]:n.const=s}else i.every(s=>typeof s=="number")&&(n.type="number"),i.every(s=>typeof s=="string")&&(n.type="string"),i.every(s=>typeof s=="boolean")&&(n.type="boolean"),i.every(s=>s===null)&&(n.type="null"),n.enum=i};var Ba=(e,t,n,r)=>{me(e,t,n,r,"Custom types cannot be represented in JSON Schema")};var Ua=(e,t,n,r)=>{me(e,t,n,r,"Transforms cannot be represented in JSON Schema")};var Ka=(e,t,n,r)=>{let o=n,i=e._zod.def,{minimum:s,maximum:a}=Q(e);typeof s=="number"&&(o.minItems=s),typeof a=="number"&&(o.maxItems=a),o.type="array",o.items=R(i.element,t,{...r,path:[...r.path,"items"]})};function qt(e){let t=e._zod.def;return t.type==="pipe"&&t.in._zod.traits.has("$ZodTransform")?qt(t.out):t.type==="catch"?qt(t.innerType):e._zod.optin}var Ja=(e,t,n,r)=>{let o=n,i=e._zod.def,s=i.shape;if(Object.getOwnPropertySymbols(s).length&&me(e,t,o,r,"Symbol keys cannot be represented in JSON Schema"))return;o.type="object",o.properties={};for(let l in s)X(o.properties,l,R(s[l],t,{...r,path:[...r.path,"properties",l]}));let c=[];for(let l of Object.keys(s)){let u=i.shape[l];(t.io==="input"?qt(u)===void 0:u._zod.optout===void 0)&&c.push(l)}c.length>0&&(o.required=c),i.catchall?._zod.def.type==="never"?o.additionalProperties=!1:i.catchall?i.catchall&&(o.additionalProperties=R(i.catchall,t,{...r,path:[...r.path,"additionalProperties"]})):t.io==="output"&&(o.additionalProperties=!1)},Ha=(e,t,n,r)=>{let o=e._zod.def,i=o.inclusive===!1,s=o.options.map((a,c)=>R(a,t,{...r,path:[...r.path,i?"oneOf":"anyOf",c]}));i?n.oneOf=s:n.anyOf=s},Va=(e,t,n,r)=>{let o=e._zod.def,i=R(o.left,t,{...r,path:[...r.path,"allOf",0]}),s=R(o.right,t,{...r,path:[...r.path,"allOf",1]}),a=l=>"allOf"in l&&Object.keys(l).length===1,c=[...a(i)?i.allOf:[i],...a(s)?s.allOf:[s]];n.allOf=c,t.intersections.push(c)};function gr(e,t,n){if(t.$ref){if(n.has(t))return t;n.add(t);let f=e.get(t)?.def;if(!f)return t;let y=gr(e,f,n);return y===f?t:y}for(let f of["anyOf","oneOf"]){let y=t[f];if(!Array.isArray(y))continue;let g=y.map(k=>gr(e,k,n));g.some((k,b)=>k!==y[b])&&(t={...t,[f]:g})}let r=Array.isArray(t.type)?t.type:[t.type],o=!r.includes("string")&&r.some(f=>f==="number"||f==="integer"),i=t.enum??(t.const!==void 0?[t.const]:void 0);if(!o&&!i?.some(f=>typeof f=="number"))return t;let{minimum:s,maximum:a,exclusiveMinimum:c,exclusiveMaximum:l,multipleOf:u,format:p,id:d,...m}=t;return m.enum?m.enum=m.enum.map(f=>typeof f=="number"?String(f):f):typeof m.const=="number"&&(m.const=String(m.const)),o&&(m.type="string",i||(m.pattern=(r.includes("number")?rt:Bn).source)),m}var br=new WeakMap;function Sd(e){let t=new Map;for(let r of e.seen.values())r.def&&!t.has(r.schema)&&t.set(r.schema,r);let n=new Map;for(let r of br.get(e)??[]){let o=e.seen.get(r),i=(o?.def??o?.schema)?.propertyNames;if(!i||i===!0||n.has(i))continue;let s=gr(t,i,new Set);s!==i&&n.set(i,s)}if(n.size)for(let r of e.seen.values())for(let o of[r.schema,r.def]){let i=o&&n.get(o.propertyNames);i&&(o.propertyNames=i)}}var Wa=(e,t,n,r)=>{let o=n,i=e._zod.def;o.type="object";let s=i.keyType,a=Q(s).patterns;if(i.mode==="loose"&&a&&a.size>0){let u=R(i.valueType,t,{...r,path:[...r.path,"patternProperties","*"]});o.patternProperties={};for(let p of a)X(o.patternProperties,Ta(p).source,u)}else{if(t.target==="draft-07"||t.target==="draft-2020-12"){o.propertyNames=R(i.keyType,t,{...r,path:[...r.path,"propertyNames"]});let u=br.get(t);u||(u=[],br.set(t,u),t.deferred.push(()=>Sd(t))),u.push(e)}o.additionalProperties=R(i.valueType,t,{...r,path:[...r.path,"additionalProperties"]})}let c=s._zod.values,l=t.io==="input"&&qt(i.valueType)!==void 0;if(c&&!i.partial&&!l){let u=[...c].filter(p=>typeof p=="string"||typeof p=="number");u.length>0&&(o.required=u.map(String))}},Ga=(e,t,n,r)=>{let o=e._zod.def,i=R(o.innerType,t,r),s=t.seen.get(e);t.target==="openapi-3.0"?(s.ref=o.innerType,n.nullable=!0):n.anyOf=[i,{type:"null"}]},qa=(e,t,n,r)=>{let o=e._zod.def;R(o.innerType,t,r);let i=t.seen.get(e);i.ref=o.innerType},kr=Symbol();function Xa(e,t,n,r,o){let i=!1,s=JSON.stringify(e,(a,c)=>typeof c!="bigint"?c:(i=!0,null));return i?(me(t,n,r,o,"BigInt defaults cannot be represented in JSON Schema"),kr):JSON.parse(s)}var Ya=(e,t,n,r)=>{let o=e._zod.def;R(o.innerType,t,r);let i=t.seen.get(e);i.ref=o.innerType;let s=Xa(o.defaultValue,e,t,n,r);s!==kr&&(n.default=s)},Qa=(e,t,n,r)=>{let o=e._zod.def;R(o.innerType,t,r);let i=t.seen.get(e);if(i.ref=o.innerType,t.io!=="input")return;let s=Xa(o.defaultValue,e,t,n,r);s!==kr&&(n._prefault=s)},ec=(e,t,n,r)=>{let o=e._zod.def;R(o.innerType,t,r);let i=t.seen.get(e);i.ref=o.innerType;let s;try{s=o.catchValue(void 0)}catch{me(e,t,n,r,"Dynamic catch values are not supported in JSON Schema");return}n.default=s},tc=(e,t,n,r)=>{let o=e._zod.def,i=o.in._zod.traits.has("$ZodTransform"),s=t.io==="input"?i?o.out:o.in:o.out;R(s,t,r);let a=t.seen.get(e);a.ref=s},nc=(e,t,n,r)=>{let o=e._zod.def;R(o.innerType,t,r);let i=t.seen.get(e);i.ref=o.innerType,n.readOnly=!0};var vr=(e,t,n,r)=>{let o=e._zod.def;R(o.innerType,t,r);let i=t.seen.get(e);i.ref=o.innerType},rc=(e,t,n,r)=>{let o=e._zod.innerType;R(o,t,r);let i=t.seen.get(e);i.ref=o};var oc=new WeakSet([Object.prototype,Error.prototype]);function Yt(e,t,n){Object.defineProperty(e,t,{configurable:!0,enumerable:!1,get(){let r=n(this);return Object.defineProperty(this,t,{value:r,configurable:!0,writable:!0}),r},set(r){Object.defineProperty(this,t,{value:r,configurable:!0,writable:!0})}})}var Id=(e,t)=>{_o.init(e,t),e.name="ZodError";let n=Object.getPrototypeOf(e);oc.has(n)||(oc.add(n),Yt(n,"format",r=>o=>Rn(r,o)),Yt(n,"flatten",r=>o=>Dn(r,o)),Yt(n,"addIssue",r=>o=>{r.issues.push(o),r.message=JSON.stringify(r.issues,Te,2)}),Yt(n,"addIssues",r=>o=>{r.issues.push(...o),r.message=JSON.stringify(r.issues,Te,2)}),Object.defineProperty(n,"isEmpty",{configurable:!0,enumerable:!1,get(){return this.issues.length===0}}))};var W=h("ZodError",Id,void 0,{Parent:Error});var ic=At(W),sc=Ot(W),ac=Ct(W),cc=Tt(W),lc=$o(W),uc=So(W),pc=Po(W),dc=Zo(W),mc=No(W),fc=Ao(W),hc=Oo(W),yc=Co(W);function Rd(){J.localeError||j(Ts())}function en(){J.memoizer||j({memoizer:er()})}var T=h("ZodType",(e,t)=>(Rd(),O.init(e,t),e.def=t,e.type=t.type,e),{check(...e){let t=this.def;return this.clone(x.mergeDefs(t,{checks:[...t.checks??[],...e.map(n=>typeof n=="function"?{_zod:{check:n,def:{check:"custom"},onattach:[]}}:n)]}),{parent:!0})},with(...e){return this.check(...e)},clone(e,t){return Y(this,e,t)},brand(){return this},register(e,t){return e.add(this,t),this},refine(e,t){return this.check(Em(e,t))},superRefine(e,t){return this.check(Im(e,t))},overwrite(e){return this.check(ke(e))},optional(){return vc(this)},exactOptional(){return vm(this)},nullable(){return xc(this)},nullish(){return vc(xc(this))},nonoptional(e){return Sm(this,e)},array(){return E(this)},or(e){return _e([this,e])},and(e){return ym(this,e)},transform(e){return wc(this,km(e))},default(e){return _m(this,e)},prefault(e){return $m(this,e)},catch(e){return Zm(this,e)},pipe(e){return wc(this,e)},readonly(){return Om(this)},describe(e){let t=this.clone();return be.add(t,{description:e}),t},meta(...e){if(e.length===0)return be.get(this);let t=this.clone();return be.add(t,e[0]),t},isOptional(){return this.safeParse(void 0).success},isNullable(){return this.safeParse(null).success},apply(e,...t){return t.length===0?e(this):e(this,...t)},get"~standard"(){return x.hide(this,"~standard",{...Vn(this),jsonSchema:{input:ut(this,"input"),output:ut(this,"output")}})},set"~standard"(e){x.own(this,"~standard",e)},parse:function e(t,n){return ic(this,t,n,{callee:e})},parseAsync:async function e(t,n){return await sc(this,t,n,{callee:e})},safeParse(e,t){return ac(this,e,t)},async safeParseAsync(e,t){return cc(this,e,t)},get spa(){return this?.safeParseAsync},set spa(e){x.own(this,"spa",e)},validate(e,t){return Mn(this,e,t)},validateAsync(e,t){return Ln(this,e,t)},encode:function e(t,n){return lc(this,t,n,{callee:e})},decode:function e(t,n){return uc(this,t,n,{callee:e})},encodeAsync:async function e(t,n){return await pc(this,t,n,{callee:e})},decodeAsync:async function e(t,n){return await dc(this,t,n,{callee:e})},safeEncode(e,t){return mc(this,e,t)},safeDecode(e,t){return fc(this,e,t)},async safeEncodeAsync(e,t){return hc(this,e,t)},async safeDecodeAsync(e,t){return yc(this,e,t)},toJSONSchema(e){return za(this,{})(e)},get description(){return be.get(this)?.description},get _def(){return this._zod.def}}),_c=h("_ZodString",(e,t)=>{Lt.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Ea(e,n,r,o)},x.derived({format:e=>Q(e).format??null,minLength:e=>Q(e).minimum??null,maxLength:e=>Q(e).maximum??null},{regex(...e){return this.check(nr(...e))},includes(...e){return this.check(ir(...e))},startsWith(...e){return this.check(sr(...e))},endsWith(...e){return this.check(ar(...e))},min(...e){return this.check(Re(...e))},max(...e){return this.check(Wt(...e))},length(...e){return this.check(Gt(...e))},nonempty(...e){return this.check(Re(1,...e))},lowercase(e){return this.check(rr(e))},uppercase(e){return this.check(or(e))},trim(){return this.check(lr())},normalize(...e){return this.check(cr(...e))},toLowerCase(){return this.check(ur())},toUpperCase(){return this.check(pr())},slugify(){return this.check(dr())}})),Md=h("ZodString",(e,t)=>{Lt.init(e,t),_c.init(e,t)},{email(e){return this.check(Ms(Ud,e))},url(e){return this.check(Ks(Jd,e))},jwt(e){return this.check(ia(sm,e))},emoji(e){return this.check(Js(Hd,e))},guid(e){return this.check(Ls(Kd,e))},uuid(e){return this.check(Fs(Qt,e))},uuidv4(e){return this.check(js(Qt,e))},uuidv6(e){return this.check(Bs(Qt,e))},uuidv7(e){return this.check(Us(Qt,e))},nanoid(e){return this.check(Hs(Vd,e))},cuid(e){return this.check(Vs(Wd,e))},cuid2(e){return this.check(Ws(Gd,e))},ulid(e){return this.check(Gs(qd,e))},base64(e){return this.check(na(rm,e))},base64url(e){return this.check(ra(om,e))},xid(e){return this.check(qs(Xd,e))},ksuid(e){return this.check(Xs(Yd,e))},ipv4(e){return this.check(Ys(Qd,e))},ipv6(e){return this.check(Qs(em,e))},cidrv4(e){return this.check(ea(tm,e))},cidrv6(e){return this.check(ta(nm,e))},e164(e){return this.check(oa(im,e))},datetime(e){return this.check(sa(Ld,e))},date(e){return this.check(aa(Fd,e))},time(e){return this.check(ca(jd,e))},duration(e){return this.check(la(Bd,e))}});function ae(e){return Rs(Md,e)}var D=h("ZodStringFormat",(e,t)=>{C.init(e,t),_c.init(e,t)}),Ld=h("ZodISODateTime",(e,t)=>{Ji.init(e,t),D.init(e,t)}),Fd=h("ZodISODate",(e,t)=>{Hi.init(e,t),D.init(e,t)}),jd=h("ZodISOTime",(e,t)=>{Vi.init(e,t),D.init(e,t)}),Bd=h("ZodISODuration",(e,t)=>{Wi.init(e,t),D.init(e,t)}),Ud=h("ZodEmail",(e,t)=>{Ei.init(e,t),D.init(e,t)});var Kd=h("ZodGUID",(e,t)=>{Ci.init(e,t),D.init(e,t)});var Qt=h("ZodUUID",(e,t)=>{Ti.init(e,t),D.init(e,t)});var Jd=h("ZodURL",(e,t)=>{Ri.init(e,t),D.init(e,t)});var Hd=h("ZodEmoji",(e,t)=>{Mi.init(e,t),D.init(e,t)});var Vd=h("ZodNanoID",(e,t)=>{Li.init(e,t),D.init(e,t)});var Wd=h("ZodCUID",(e,t)=>{Fi.init(e,t),D.init(e,t)});var Gd=h("ZodCUID2",(e,t)=>{ji.init(e,t),D.init(e,t)});var qd=h("ZodULID",(e,t)=>{Bi.init(e,t),D.init(e,t)});var Xd=h("ZodXID",(e,t)=>{Ui.init(e,t),D.init(e,t)});var Yd=h("ZodKSUID",(e,t)=>{Ki.init(e,t),D.init(e,t)});var Qd=h("ZodIPv4",(e,t)=>{Gi.init(e,t),D.init(e,t)});var em=h("ZodIPv6",(e,t)=>{Xi.init(e,t),D.init(e,t)});var tm=h("ZodCIDRv4",(e,t)=>{Yi.init(e,t),D.init(e,t)});var nm=h("ZodCIDRv6",(e,t)=>{Qi.init(e,t),D.init(e,t)});var rm=h("ZodBase64",(e,t)=>{ts.init(e,t),D.init(e,t)});var om=h("ZodBase64URL",(e,t)=>{ns.init(e,t),D.init(e,t)});var im=h("ZodE164",(e,t)=>{rs.init(e,t),D.init(e,t)});var sm=h("ZodJWT",(e,t)=>{os.init(e,t),D.init(e,t)});var zc=h("ZodNumber",(e,t)=>{Gn.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Ia(e,n,r,o),e.isFinite=!0},x.derived({minValue:e=>{let{minimum:t,exclusiveMinimum:n}=Q(e);return Math.max(t??Number.NEGATIVE_INFINITY,n??Number.NEGATIVE_INFINITY)},maxValue:e=>{let{maximum:t,exclusiveMaximum:n}=Q(e);return Math.min(t??Number.POSITIVE_INFINITY,n??Number.POSITIVE_INFINITY)},isInt:e=>{let{isInt:t,multipleOf:n}=Q(e);return!!t||!!n?.some(Number.isSafeInteger)},format:e=>Q(e).format??null},{gt(e,t){return this.check(Ht(e,t))},gte(e,t){return this.check(ct(e,t))},min(e,t){return this.check(ct(e,t))},lt(e,t){return this.check(Jt(e,t))},lte(e,t){return this.check(at(e,t))},max(e,t){return this.check(at(e,t))},int(e){return this.check(gc(e))},safe(e){return this.check(gc(e))},positive(e){return this.check(Ht(0,e))},nonnegative(e){return this.check(ct(0,e))},negative(e){return this.check(Jt(0,e))},nonpositive(e){return this.check(at(0,e))},multipleOf(e,t){return this.check(Vt(e,t))},step(e,t){return this.check(Vt(e,t))},finite(){return this}}));function Fe(e){return ua(zc,e)}var am=h("ZodNumberFormat",(e,t)=>{is.init(e,t),zc.init(e,t)});function gc(e){return pa(am,e)}var cm=h("ZodBoolean",(e,t)=>{ss.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Da(e,n,r,o)});function tn(e){return da(cm,e)}var lm=h("ZodNull",(e,t)=>{as.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Ra(e,n,r,o)});function $c(e){return ma(lm,e)}var um=h("ZodUnknown",(e,t)=>{cs.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>La(e,n,r,o)});function bc(){return fa(um)}var pm=h("ZodNever",(e,t)=>{ls.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Ma(e,n,r,o)});function Sc(e){return ha(pm,e)}var dm=h("ZodArray",(e,t)=>{en(),us.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Ka(e,n,r,o),e.element=t.element},{min(e,t){return this.check(Re(e,t))},nonempty(e){return this.check(Re(1,e))},max(e,t){return this.check(Wt(e,t))},length(e,t){return this.check(Gt(e,t))},unwrap(){return this.element}});function E(e,t){return ya(dm,e,t)}var mm=h("ZodObject",(e,t)=>{en(),ms.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Ja(e,n,r,o),x.installLazyProp(e,"shape",n=>n._zod.def.shape,!1)},{keyof(){return H(Object.keys(this._zod.def.shape))},catchall(e){return this.clone(x.mergeDefs(this._zod.def,{catchall:e}))},passthrough(){return this.clone(x.mergeDefs(this._zod.def,{catchall:bc()}))},loose(){return this.clone(x.mergeDefs(this._zod.def,{catchall:bc()}))},strict(){return this.clone(x.mergeDefs(this._zod.def,{catchall:Sc()}))},strip(){return this.clone(x.mergeDefs(this._zod.def,{catchall:void 0}))},extend(e){return x.extend(this,e)},safeExtend(e){return x.safeExtend(this,e)},merge(e){return x.merge(this,e)},pick(e){return x.pick(this,e)},omit(e){return x.omit(this,e)},partial(...e){return x.partial(Zc,this,e[0])},exactPartial(...e){return x.partial(Nc,this,e[0],"exactPartial")},required(...e){return x.required(Ac,this,e[0])}});function P(e,t){return new mm({type:"object",shape:e,catchall:Sc(),...x.normalizeParams(t)})}var fm=h("ZodUnion",(e,t)=>{fs.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Ha(e,n,r,o),e.options=t.options});function _e(e,t){return new fm({type:"union",options:e,...x.normalizeParams(t)})}var hm=h("ZodIntersection",(e,t)=>{hs.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Va(e,n,r,o)});function ym(e,t){return new hm({type:"intersection",left:e,right:t})}var kc=h("ZodRecord",(e,t)=>{en(),ys.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Wa(e,n,r,o),e.keyType=t.keyType,e.valueType=t.valueType});function Pc(e,t,n){return!t||!t._zod?new kc({type:"record",keyType:ae(),valueType:e,...x.normalizeParams(t)}):new kc({type:"record",keyType:e,valueType:t,...x.normalizeParams(n)})}var xr=h("ZodEnum",(e,t)=>{gs.init(e,t),T.init(e,t),e._zod.processJSONSchema=(r,o,i)=>Fa(e,r,o,i),e.enum=t.entries,e.options=[...e._zod.values];let n=new Set(Object.keys(t.entries));e.extract=(r,o)=>{let i={};for(let s of r)if(n.has(s))i[s]=t.entries[s];else throw new Error(`Key ${s} not found in enum`);return new xr({...t,checks:[],...x.normalizeParams(o),entries:i})},e.exclude=(r,o)=>{let i={...t.entries};for(let s of r)if(n.has(s))delete i[s];else throw new Error(`Key ${s} not found in enum`);return new xr({...t,checks:[],...x.normalizeParams(o),entries:i})}});function H(e,t){let n=Array.isArray(e)?Object.fromEntries(e.map(r=>[r,r])):e;return new xr({type:"enum",entries:n,...x.normalizeParams(t)})}var gm=h("ZodLiteral",(e,t)=>{bs.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>ja(e,n,r,o),e.values=new Set(t.values),Object.defineProperty(e,"value",{get(){if(t.values.length>1)throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");return t.values[0]}})});function M(e,t){return new gm({type:"literal",values:Array.isArray(e)?e:[e],...x.normalizeParams(t)})}var bm=h("ZodTransform",(e,t)=>{en(),ks.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Ua(e,n,r,o),e._zod.parse=(n,r)=>{if(r.direction==="backward")throw new Ie(e.constructor.name);n.addIssue=i=>{if(typeof i=="string")n.issues.push(x.issue(i,n.value,t));else{let s=i;s.fatal&&(s.continue=!1),s.code??(s.code="custom"),"input"in s||(s.input=n.value),s.inst??(s.inst=e),n.issues.push(x.issue(s))}};let o=t.transform(n.value,n);return o instanceof Promise?o.then(i=>(n.value=i,n)):(n.value=o,n)}});function km(e){return new bm({type:"transform",transform:e})}var Zc=h("ZodOptional",(e,t)=>{qn.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>vr(e,n,r,o),e.unwrap=()=>e._zod.def.innerType});function vc(e){return new Zc({type:"optional",innerType:e})}var Nc=h("ZodExactOptional",(e,t)=>{vs.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>vr(e,n,r,o),e.unwrap=()=>e._zod.def.innerType});function vm(e){return new Nc({type:"optional",innerType:e})}var xm=h("ZodNullable",(e,t)=>{xs.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Ga(e,n,r,o),e.unwrap=()=>e._zod.def.innerType});function xc(e){return new xm({type:"nullable",innerType:e})}var wm=h("ZodDefault",(e,t)=>{ws.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Ya(e,n,r,o),e.unwrap=()=>e._zod.def.innerType,e.removeDefault=e.unwrap});function _m(e,t){return new wm({type:"default",innerType:e,get defaultValue(){return typeof t=="function"?t():x.shallowClone(t)}})}var zm=h("ZodPrefault",(e,t)=>{_s.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Qa(e,n,r,o),e.unwrap=()=>e._zod.def.innerType});function $m(e,t){return new zm({type:"prefault",innerType:e,get defaultValue(){return typeof t=="function"?t():x.shallowClone(t)}})}var Ac=h("ZodNonOptional",(e,t)=>{zs.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>qa(e,n,r,o),e.unwrap=()=>e._zod.def.innerType});function Sm(e,t){return new Ac({type:"nonoptional",innerType:e,...x.normalizeParams(t)})}var Pm=h("ZodCatch",(e,t)=>{$s.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>ec(e,n,r,o),e.unwrap=()=>e._zod.def.innerType,e.removeCatch=e.unwrap});function Zm(e,t){return new Pm({type:"catch",innerType:e,catchValue:typeof t=="function"?t:x.constantCatch(t)})}var Nm=h("ZodPipe",(e,t)=>{Ss.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>tc(e,n,r,o),e.in=t.in,e.out=t.out});function wc(e,t){return new Nm({type:"pipe",in:e,out:t})}var Am=h("ZodReadonly",(e,t)=>{Ps.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>nc(e,n,r,o),e.unwrap=()=>e._zod.def.innerType});function Om(e){return new Am({type:"readonly",innerType:e})}var Cm=h("ZodLazy",(e,t)=>{Zs.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>rc(e,n,r,o),e.unwrap=()=>e._zod.def.getter()});function Oc(e){return new Cm({type:"lazy",getter:e})}var Tm=h("ZodCustom",(e,t)=>{Ns.init(e,t),T.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Ba(e,n,r,o)});function Em(e,t={}){return ga(Tm,e,t)}function Im(e,t){return ba(e,t)}var fe=12,nn=3,ze=[],Cc=Oc(()=>_e(ze.map(e=>e.schema))).meta({id:"block"}),je=(e=1)=>(e?E(Cc).min(e):E(Cc)).max(fe),wr=null,Tc=e=>e.split(".").flatMap(t=>t.endsWith("[]")?[t.slice(0,-2),wr]:[t]);function Ec(e,t){return e.some(n=>{let r=Tc(n);return typeof t[r.length]=="number"&&r.every((o,i)=>o===wr?typeof t[i]=="number":t[i]===o)})}function Ic(e,t){return e.flatMap(n=>{let r=[{name:"",value:t}];for(let o of Tc(n))r=r.flatMap(({name:i,value:s})=>{if(o===wr)return Array.isArray(s)?s.map((c,l)=>({name:`${i}[${l}]`,value:c})):[];let a=typeof s=="object"&&s!==null?s[o]:void 0;return a===void 0?[]:[{name:i?`${i}.${o}`:o,value:a}]});return r.flatMap(({name:o,value:i})=>Array.isArray(i)?[{name:o,blocks:i}]:[])})}j({jitless:!0});function Dc(e){return e.reduce((t,n)=>typeof n=="number"?`${t}[${n}]`:t?`${t}.${String(n)}`:String(n),"")}function Dm(e){let t="origin"in e&&e.origin==="string"?"characters":"items";return e.code==="too_big"?`has more than the limit of ${e.maximum} ${t}`:e.code==="too_small"?`needs at least ${e.minimum} ${t}`:e.code==="invalid_value"?`must be one of: ${e.values.join(", ")}`:e.code==="invalid_type"?e.input===void 0?"is missing":`must be a ${e.expected}`:e.code==="invalid_union"?"has the wrong kind of value":e.message}function Rm(e){return e.flatMap(t=>t.code==="unrecognized_keys"?t.keys.map(n=>({field:Dc([...t.path,n]),message:"is not a field of this block"})):[{field:Dc(t.path),message:Dm(t)}])}var Rc=e=>e.input===void 0&&e.path.length?e.path.slice(0,-1):e.path;function Mm(e,t){let[n,r]=[Rc(e),Rc(t)];for(let o=0;o<Math.min(n.length,r.length);o++){let[i,s]=[String(n[o]),String(r[o])];if(i!==s)return i<s?-1:1}return n.length-r.length}function _r(e,t){let n=e.schema.safeParse(t,{reportInput:!0}),r=n.data;if(!n.success){let{slots:i=[]}=e,s=n.error.issues.filter(a=>!Ec(i,a.path)).sort(Mm);if(s.length)return{ok:!1,problems:Rm(s)};r=t}let o=e.rules?.(r)??[];return o.length?{ok:!1,problems:o}:{ok:!0,data:r}}import{useId as Lm}from"react";import{jsx as rn,jsxs as Fm}from"react/jsx-runtime";function Mc({data:e}){let t=Ze(),n=Lm(),{answer:r,locked:o,send:i}=t,s=r?r.value?.button:void 0,a=s===void 0?void 0:e.buttons[s]?.label;return Fm("div",{className:"inlay-actions inlay-answer",children:[e.prompt&&rn("div",{className:"inlay-answer-question",id:`${n}-prompt`,children:e.prompt}),rn("div",{"aria-describedby":`${n}-note`,"aria-labelledby":e.prompt?`${n}-prompt`:void 0,className:"inlay-answer-row",role:"group",children:e.buttons.map((c,l)=>rn("button",{"aria-pressed":r?l===s:void 0,className:"inlay-button",disabled:o,onClick:()=>i({text:c.message,value:{button:l}}),title:`Sends: ${c.message}`,type:"button",children:c.label},l))}),rn(Ne,{id:`${n}-note`,sent:a?`You chose ${a}. Sent as your message.`:void 0,state:t})]})}var w=e=>ae().max(e).regex(/\S/,"must not be blank"),Be=ae().regex(/^[A-Z]{3}$/,"must be a three-letter code such as USD").describe("Three-letter code such as USD. Required when the format is currency."),on=H(["number","currency","percent"]).describe("How to show numbers. For percent, 12.5 means 12.5%.");var Lc=4,Fc=P({type:M("actions"),title:w(120).optional(),prompt:w(200).optional().describe("The question the buttons answer, in one sentence."),buttons:E(P({label:w(40).describe("A word or two on the button. No two buttons of one block may share a label."),message:w(500).describe(`The exact message sent to you as the reader's reply when they click. The reader sees it before and after clicking, so write it in their voice, such as "Approve the plan".`)})).min(1).max(Lc).describe(`1 to ${Lc} buttons. A click only sends that button's message. It runs nothing.`)});function jc({buttons:e}){let t=new Set;return e.flatMap(({label:n},r)=>t.has(n)?[{field:`buttons[${r}].label`,message:`repeats the label "${n}". Give each button its own label.`}]:(t.add(n),[]))}var Bc={type:"actions",title:"Next step",prompt:"Should the report go out today?",buttons:[{label:"Send it",message:"Send the report today."},{label:"Wait",message:"Hold the report until I have read it."}]};var Uc={type:"actions",description:"One to four buttons the reader can click to answer you. A click sends that button's message as the reader's reply in this chat. Best for a yes or no, or a pick between a few next steps.",schema:Fc,rules:jc,Component:Mc,sample:Bc};var jm=["info","good","warning","bad"],Kc={info:"Note",good:"Good news",warning:"Warning",bad:"Problem"},Jc=P({type:M("callout"),tone:H(jm).describe("info for a note, good for good news, warning for a risk, bad for a problem."),title:w(120).optional(),message:w(500).describe("One or two plain sentences. Markdown and HTML are shown as written.")}),Hc={type:"callout",tone:"warning",title:"Renewal at risk",message:"Contoso has not replied since the price change. Their contract ends on 15 January."};import{jsx as sn,jsxs as zr}from"react/jsx-runtime";var Bm={info:"M8 14.25A6.25 6.25 0 1 0 8 1.75a6.25 6.25 0 0 0 0 12.5ZM8 7.25v3.75M8 5v.01",good:"M8 14.25A6.25 6.25 0 1 0 8 1.75a6.25 6.25 0 0 0 0 12.5ZM5.25 8.25l1.9 1.9 3.6-4",warning:"M8 2.25 14.5 13.5h-13L8 2.25ZM8 6.5v3.25M8 11.6v.01",bad:"M8 14.25A6.25 6.25 0 1 0 8 1.75a6.25 6.25 0 0 0 0 12.5ZM5.9 5.9l4.2 4.2M10.1 5.9l-4.2 4.2"};function Vc({data:e}){let{message:t,title:n,tone:r}=e;return zr("div",{className:"inlay-callout","data-tone":r,role:"note",children:[sn("svg",{"aria-hidden":"true",className:"inlay-callout-icon",height:"16",viewBox:"0 0 16 16",width:"16",children:sn("path",{d:Bm[r],fill:"none",stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"1.5"})}),zr("div",{className:"inlay-callout-body",children:[zr("span",{className:"inlay-hidden",children:[Kc[r],": "]}),n&&sn("div",{className:"inlay-callout-title",children:n}),sn("div",{className:"inlay-callout-message",children:t})]})]})}var Wc={type:"callout",description:"A short message that stands out, with a tone: info, good, warning or bad. Best for the one thing the reader must not miss.",schema:Jc,ownTitle:!0,Component:Vc,sample:Hc};import{Button as cf}from"@hermes/plugin-sdk";import{useId as lf,useLayoutEffect as uf,useMemo as pf,useRef as df,useState as Cr}from"react";import{useMemo as Hm,useState as Xc}from"react";function Ue(e){return e==null||typeof e=="string"&&e.trim()===""}var $r=e=>e.type==="number"||e.type==="currency"||e.type==="percent"?"end":"start",Um=new Intl.DateTimeFormat(void 0,{dateStyle:"medium",timeZone:"UTC"});function Gc(e,t,n="auto"){if(e.type==="date"){let r=new Date(`${t}T00:00:00Z`);return Number.isNaN(r.getTime())?String(t):Um.format(r)}return e.type==="text"||typeof t!="number"?String(t):We(t,e.type,e.currency,n)}var Km=new Intl.Collator(void 0,{numeric:!0,sensitivity:"base"});function Jm(e,t,n){return typeof t=="number"&&typeof n=="number"?t-n:e.type==="date"?String(t)<String(n)?-1:String(t)>String(n)?1:0:Km.compare(String(t),String(n))}function qc(e,t,n){let r=n==="ascending"?1:-1;return e.map((o,i)=>({row:o,i,value:o[t.key]})).sort((o,i)=>{let s=Number(Ue(o.value))-Number(Ue(i.value));return s||Ue(o.value)||Ue(i.value)?s||o.i-i.i:r*Jm(t,o.value,i.value)||o.i-i.i}).map(({row:o})=>o)}import{Fragment as Gm,jsx as U,jsxs as an}from"react/jsx-runtime";var Vm={ascending:"M6 10V2M2.5 5.5 6 2l3.5 3.5",descending:"M6 2v8M2.5 6.5 6 10l3.5-3.5"};function Wm({column:e,value:t}){let n=Ge();return Ue(t)?an(Gm,{children:[U("span",{"aria-hidden":"true",children:"\u2013"}),U("span",{className:"inlay-hidden",children:"No value"})]}):U("span",{className:"inlay-table-value",children:Gc(e,t,n)})}function cn({data:e}){let{columns:t,title:n}=e,[r,o]=Xc(null),[i,s]=Xc(!1),a=t.find(u=>u.key===r?.key),c=Hm(()=>{let u=e.rows.map((d,m)=>({row:d,i:m}));if(!a||!r)return u;let p=new Map(e.rows.map((d,m)=>[d,m]));return qc(e.rows,a,r.direction).map(d=>({row:d,i:p.get(d)??0}))},[e.rows,r,a]),l=u=>o(p=>({key:u,direction:p?.key===u&&p.direction==="ascending"?"descending":"ascending"}));return an("div",{className:"inlay-table",children:[U("div",{"aria-label":n??"Table",className:"inlay-table-scroll","data-scrolled":i||void 0,onScroll:u=>s(u.currentTarget.scrollLeft!==0),role:"region",tabIndex:0,children:an("table",{children:[U("thead",{children:U("tr",{children:t.map(u=>{let p=r?.key===u.key?r.direction:void 0;return U("th",{"aria-sort":p??"none","data-align":$r(u),scope:"col",children:an("button",{className:"inlay-table-sort",onClick:()=>l(u.key),type:"button",children:[U("span",{children:u.label}),U("svg",{"aria-hidden":"true",className:"inlay-table-arrow","data-direction":p,height:"12",viewBox:"0 0 12 12",width:"12",children:p&&U("path",{d:Vm[p],fill:"none",stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"1.75"})})]})},u.key)})})}),U("tbody",{children:c.map(({row:u,i:p})=>U("tr",{children:t.map((d,m)=>U(m===0?"th":"td",{"data-align":$r(d),"data-type":d.type,scope:m===0?"row":void 0,children:U(Wm,{column:d,value:u[d.key]})},d.key))},p))})]})}),U("div",{className:"inlay-hidden",role:"status",children:a&&r?`Sorted by ${a.label}, ${r.direction}`:""})]})}function qm(e){let t=10**Math.floor(Math.log10(e)),n=e/t;return(n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10)*t}var Sr=e=>Number(e.toPrecision(12));function Xm(e,t,n=4){let r=e.flat().filter(u=>u!==null&&Number.isFinite(u)),o=r.length?Math.min(...r):0,i=r.length?Math.max(...r):1;if(t==="bar"&&(o=Math.min(o,0),i=Math.max(i,0)),o===i){let u=o===0?1:Math.abs(o)/2;o!==0&&(o-=u),i+=u}let s=qm((i-o)/n),a=Math.floor(Sr(o/s)),c=Math.ceil(Sr(i/s)),l=Array.from({length:c-a+1},(u,p)=>Sr((a+p)*s));return{min:l[0],max:l[l.length-1],ticks:l}}function Ym(e,t="number",n,r="auto"){let o=Math.abs(e),i=o>0&&o<.01?{maximumSignificantDigits:2}:{minimumFractionDigits:0,maximumFractionDigits:2},s=t==="currency"&&n?{style:"currency",currency:n}:{};return mn(new Intl.NumberFormat(ft(),{notation:"compact",...s,...i}),e,r)+(t==="percent"?"%":"")}function el(e){let t="",n=!1;for(let r of e)r&&(t+=`${n?"L":"M"}${Z(r.x)} ${Z(r.y)}`),n=r!==null;return t}function tl(e,t){return e[t]!==null&&(e[t-1]??null)===null&&(e[t+1]??null)===null}var Z=e=>Math.round(e*100)/100,pt=(e,t,n)=>Math.min(Math.max(e,t),Math.max(t,n)),Qm=7.5,Pr=e=>e.length*Qm,Yc=14,ef=e=>e.length>Yc?`${e.slice(0,Yc-1).trimEnd()}\u2026`:e,Qc=220,tf=180,nf=360,rf=10,Nr=24,of=8,Ar=8,sf=12,Zr=8,af=28,nl=4;function rl(e,t,n="auto"){let{kind:r,labels:o,series:i,format:s,currency:a}=e,c=o.length,l=t<nf?tf:Qc,u=Xm(i.map(({values:L})=>L),r,l===Qc?4:3),p=u.ticks.map(L=>Ym(L,s,a,n)),d=Math.max(...p.map(Pr))+Ar+2,m=Math.max(d+1,t-of),f=rf,y=l-Nr,g=L=>Z(y-(L-u.min)/(u.max-u.min)*(y-f)),k=m-d,b=r==="bar"?k/c:(k-Zr*2)/Math.max(c-1,1),N=o.map((L,te)=>Z(r==="bar"?d+b*(te+.5):d+Zr+b*te)),S=o.map(ef),I=Math.max(...S.map(Pr)),A=Math.max(1,Math.ceil((I+sf)/b)),q=S.flatMap((L,te)=>{if(te%A)return[];let mt=Pr(L)/2;return[{i:te,text:L,x:Z(pt(N[te],mt,t-mt))}]}),Pe=Math.min(b*(b<12?.9:.72),af*i.length),Ve=Pe/i.length;return{width:t,height:l,left:d,right:m,top:f,bottom:y,axis:u,ticks:u.ticks.map((L,te)=>({value:L,y:g(L),text:p[te]})),xs:N,band:b,labels:q,bar:{offset:L=>Z(-Pe/2+Ve*L),width:Z(Ve)},y:g,nearest:L=>pt(r==="bar"?Math.floor((L-d)/b):Math.round((L-d-Zr)/b),0,c-1)}}import{jsx as _,jsxs as V}from"react/jsx-runtime";var mf=560,ff=120,ol=[void 0,"7 4","1.5 4.5","9 4 1.5 4"],Tr=["circle","square","triangle","diamond"],hf=16;function Er({shape:e,x:t,y:n,r,active:o}){let i={className:"inlay-chart-mark","data-active":o||void 0};if(e==="circle")return _("circle",{...i,cx:t,cy:n,r});if(e==="square")return _("rect",{...i,height:Z(r*1.8),width:Z(r*1.8),x:Z(t-r*.9),y:Z(n-r*.9)});let s=e==="triangle"?`M${t} ${Z(n-r*1.2)}L${Z(t+r*1.15)} ${Z(n+r*.85)}L${Z(t-r*1.15)} ${Z(n+r*.85)}Z`:`M${t} ${Z(n-r*1.3)}L${Z(t+r*1.3)} ${n}L${t} ${Z(n+r*1.3)}L${Z(t-r*1.3)} ${n}Z`;return _("path",{...i,d:s})}function yf({id:e}){return V("defs",{children:[V("pattern",{"data-series":"2",height:"6",id:`${e}-2`,patternTransform:"rotate(45)",patternUnits:"userSpaceOnUse",width:"6",children:[_("rect",{className:"inlay-chart-wash",height:"6",width:"6"}),_("rect",{className:"inlay-chart-ink",height:"6",width:"3"})]}),V("pattern",{"data-series":"3",height:"5",id:`${e}-3`,patternUnits:"userSpaceOnUse",width:"5",children:[_("rect",{className:"inlay-chart-wash",height:"5",width:"5"}),_("circle",{className:"inlay-chart-ink",cx:"2.5",cy:"2.5",r:"1.4"})]}),V("pattern",{"data-series":"4",height:"5",id:`${e}-4`,patternTransform:"rotate(-45)",patternUnits:"userSpaceOnUse",width:"5",children:[_("rect",{className:"inlay-chart-wash",height:"5",width:"5"}),_("rect",{className:"inlay-chart-ink",height:"5",width:"1.5"})]})]})}var Ir=(e,t)=>e.kind==="bar"&&t.bar.width<nl,il=(e,t)=>t?{fill:`url(#${e}-${t+1})`}:void 0;function sl({id:e,kind:t,plain:n,series:r}){return t==="bar"?_("svg",{"aria-hidden":"true",className:"inlay-chart-swatch","data-series":r+1,height:"10",viewBox:"0 0 10 10",width:"10",children:_("rect",{className:"inlay-chart-bar","data-filled":r&&!n?!0:void 0,height:"10",style:n?void 0:il(e,r),width:"10"})}):V("svg",{"aria-hidden":"true",className:"inlay-chart-swatch","data-series":r+1,height:"10",viewBox:"0 0 26 10",width:"26",children:[_("path",{className:"inlay-chart-line",d:"M1 5H25",strokeDasharray:ol[r]}),_(Er,{r:3,shape:Tr[r],x:13,y:5})]})}function gf(e){let[t,n]=Cr(mf);return uf(()=>{let r=e.current;if(!r)return;let o=()=>{r.clientWidth>0&&n(Math.max(ff,r.clientWidth))};if(o(),typeof ResizeObserver>"u")return;let i=new ResizeObserver(o);return i.observe(r),()=>i.disconnect()},[e]),t}var Or=12,bf=200;function kf(e,t,n=!1){let r=e<=t/2,o=Z((r?t-e:e)-Or);if(o>=bf)return r?{side:"after",style:{left:Z(e+Or),maxWidth:o}}:{side:"before",style:{right:Z(t-e+Or),maxWidth:o}};let i=Z(pt(e/t,0,1)*100),s={left:`${i}%`,maxWidth:"100%",transform:`translateX(-${i}%)`};return{side:"over",style:n?{...s,top:"auto",bottom:Nr}:s}}var vf="\u2013";function xf({data:e,id:t,point:n,shape:r}){let o=yt(),i=Ir(e,r),s=e.series.flatMap(({values:u})=>typeof u[n]=="number"?[r.y(u[n])]:[]),a=s.reduce((u,p)=>u+p,0)/s.length<(r.top+r.bottom)/2,{side:c,style:l}=kf(r.xs[n],r.width,a);return V("div",{"aria-hidden":"true",className:"inlay-chart-readout","data-side":c,style:l,children:[_("div",{className:"inlay-chart-readout-label",children:e.labels[n]}),e.series.map(({name:u,values:p},d)=>{let m=p[n]??null;return V("div",{className:"inlay-chart-readout-row",children:[_(sl,{id:t,kind:e.kind,plain:i,series:d}),_("span",{className:"inlay-chart-readout-name",children:u}),_("span",{className:"inlay-chart-readout-value",children:m===null?vf:o(m,e.format,e.currency)})]},d)})]})}function wf({labels:e,series:t,format:n,currency:r},o,i="auto"){let s=t.map(({name:a,values:c})=>{let l=c[o]??null;return`${a} ${l===null?"no value":We(l,n,r,i)}`});return`${e[o]}: ${s.join("; ")}`}function _f({data:e,shape:t}){let n=e.labels.length<=hf;return e.series.map(({values:r},o)=>V("g",{"data-series":o+1,children:[_("path",{className:"inlay-chart-line",d:el(r.map((i,s)=>i===null?null:{x:t.xs[s],y:t.y(i)})),strokeDasharray:ol[o]}),r.map((i,s)=>i!==null&&(n||tl(r,s))?_(Er,{r:n?3:2.5,shape:Tr[o],x:t.xs[s],y:t.y(i)},s):null)]},o))}function zf({data:e,id:t,shape:n}){let r=n.y(0),o=Ir(e,n);return e.series.map(({values:i},s)=>_("g",{"data-series":s+1,children:i.map((a,c)=>{if(a===null)return null;let l=n.y(a),u=Math.max(Math.abs(l-r),1);return _("rect",{className:"inlay-chart-bar","data-filled":s&&!o?!0:void 0,height:Z(u),style:o?void 0:il(t,s),width:n.bar.width,x:Z(n.xs[c]+n.bar.offset(s)),y:Z(a<0?r:r-u)},c)})},s))}function $f({data:e,id:t,shape:n}){let[r,o]=Cr(null),i=Ge(),s=e.labels.length-1,a=r===null?null:Math.min(r,s),{left:c,right:l,top:u,bottom:p,width:d,height:m,axis:f}=n,y=b=>o(n.nearest(b.clientX-b.currentTarget.getBoundingClientRect().left)),g=b=>{b.pointerType!=="touch"&&document.activeElement!==b.currentTarget&&o(null)},k=b=>{let N={ArrowRight:1,ArrowLeft:-1,Home:-s,End:s}[b.key];N!==void 0&&(b.preventDefault(),o(S=>pt(Math.min(S??0,s)+N,0,s)))};return V("div",{"aria-label":`${e.title??(e.kind==="bar"?"Bar chart":"Line chart")}: values at each point`,"aria-valuemax":s+1,"aria-valuemin":1,"aria-valuenow":(a??0)+1,"aria-valuetext":wf(e,a??0,i),className:"inlay-chart-frame",onBlur:()=>o(null),onFocus:()=>o(b=>b??0),onKeyDown:k,onPointerDown:y,onPointerLeave:g,onPointerMove:y,role:"slider",tabIndex:0,children:[V("svg",{"aria-hidden":"true",height:m,viewBox:`0 0 ${d} ${m}`,width:d,children:[e.kind==="bar"&&_(yf,{id:t}),n.ticks.map(({value:b,y:N,text:S})=>V("g",{children:[_("line",{className:"inlay-chart-grid","data-base":b===f.min||void 0,"data-zero":b===0&&f.min<0||void 0,x1:c,x2:l,y1:N,y2:N}),_("text",{className:"inlay-chart-tick",dy:"0.32em",textAnchor:"end",x:c-Ar,y:N,children:S})]},b)),a!==null&&(e.kind==="bar"?_("rect",{className:"inlay-chart-band",height:p-u,width:Z(n.band),x:Z(n.xs[a]-n.band/2),y:u}):_("line",{className:"inlay-chart-guide",x1:n.xs[a],x2:n.xs[a],y1:u,y2:p})),e.kind==="bar"?_(zf,{data:e,id:t,shape:n}):_(_f,{data:e,shape:n}),n.labels.map(({i:b,x:N,text:S})=>_("text",{className:"inlay-chart-label","data-active":b===a||void 0,textAnchor:"middle",x:N,y:m-6,children:S},b)),a!==null&&e.kind==="line"&&e.series.map(({values:b},N)=>{let S=b[a]??null;return S===null?null:_("g",{"data-series":N+1,children:_(Er,{active:!0,r:4.5,shape:Tr[N],x:n.xs[a],y:n.y(S)})},N)})]}),a!==null&&_(xf,{data:e,id:t,point:a,shape:n})]})}function Sf({data:e}){let{labels:t,series:n,format:r="number",currency:o,title:i}=e,s=[{key:"label",label:"Label",type:"text"},...n.map(({name:c},l)=>({key:`s${l}`,label:c,type:r,...o?{currency:o}:{}}))],a=t.map((c,l)=>Object.fromEntries([["label",c],...n.map(({values:u},p)=>[`s${p}`,u[l]??null])]));return _(cn,{data:{type:"table",title:`${i??"Chart"} data`,columns:s,rows:a}})}function al({data:e}){let[t,n]=Cr(!1),r=df(null),o=gf(r),i=Ge(),s=pf(()=>rl(e,o,i),[e,o,i]),a=`inlay-${lf().replace(/[^\w-]/g,"")}`;return V("div",{className:"inlay-chart","data-kind":e.kind,ref:r,children:[V("div",{className:"inlay-chart-head",children:[!t&&_("ul",{className:"inlay-chart-legend",children:e.series.map(({name:c},l)=>V("li",{children:[_(sl,{id:a,kind:e.kind,plain:Ir(e,s),series:l}),_("span",{children:c})]},l))}),_(cf,{className:"inlay-chart-toggle",onClick:()=>n(c=>!c),size:"sm",variant:"ghost",children:t?"Show chart":"Show data"})]}),t?_(Sf,{data:e}):_($f,{data:e,id:a,shape:s})]})}var cl=P({type:M("chart"),kind:H(["line","bar"]).describe("Use line for change over time and bar for comparing items."),title:w(120).optional(),labels:E(w(40)).min(2).max(60).describe("The label of each point, in order."),series:E(P({name:w(40),values:E(Fe().nullable()).min(2).max(60).describe("One value per label. Use null for a missing value.")})).min(1).max(4),format:on.optional(),currency:Be.optional()});function ll({labels:e,series:t,format:n,currency:r}){let o=[],i=new Set;return t.forEach(({name:s,values:a},c)=>{i.has(s)&&o.push({field:`series[${c}].name`,message:`repeats the series name "${s}"`}),i.add(s),a.length!==e.length&&o.push({field:`series[${c}].values`,message:`"${s}" has ${a.length} values but there are ${e.length} labels`})}),n==="currency"&&!r&&o.push({field:"currency",message:"is required when format is currency"}),o}var ul={type:"chart",kind:"line",title:"Revenue and cost",labels:["Jan","Feb","Mar","Apr","May","Jun"],series:[{name:"Revenue",values:[31e3,34500,33200,null,41800,48250]},{name:"Cost",values:[22e3,22400,24100,23800,25200,26100]}],format:"currency",currency:"USD"};var pl={type:"chart",description:"A line or bar chart with 2 to 60 points and up to four series. Best for trends and comparisons.",schema:cl,rules:ll,Component:al,isEmpty:e=>e.series.every(t=>t.values.every(n=>n===null)),sample:ul};import{useId as Pf,useState as Zf}from"react";var dl=2,ml=8,fl=P({type:M("choice"),title:w(120).optional(),question:w(200).describe("The question, in one sentence."),options:E(w(80)).min(dl).max(ml).describe(`${dl} to ${ml} options, each worded differently.`),multiple:tn().optional().describe("True lets the reader pick several options. Leave it out for exactly one.")});function hl({options:e}){let t=new Set;return e.flatMap((n,r)=>t.has(n)?[{field:`options[${r}]`,message:`repeats the option "${n}". Give each option its own wording.`}]:(t.add(n),[]))}var yl=(e,t)=>`${e.question}
Answer: ${t.map(n=>e.options[n]).join(", ")}`,gl={type:"choice",title:"Regions",question:"Which regions should the report cover?",options:["North","South","East","West"],multiple:!0};import{jsx as Ke,jsxs as Dr}from"react/jsx-runtime";function bl({data:e}){let t=Ze(),n=Pf(),[r,o]=Zf([]),{answer:i,locked:s,send:a}=t,c=i?i.value?.options:void 0,l=Array.isArray(c)?c:r,u=d=>o(m=>e.multiple?m.includes(d)?m.filter(f=>f!==d):[...m,d].sort((f,y)=>f-y):[d]);return Dr("form",{className:"inlay-choice inlay-answer",onSubmit:d=>{d.preventDefault(),r.length&&a({text:yl(e,r),value:{options:r}})},children:[Dr("fieldset",{"aria-describedby":`${n}-note`,className:"inlay-answer-set",disabled:s,children:[Ke("legend",{className:"inlay-answer-question",children:e.question}),e.options.map((d,m)=>Dr("label",{className:"inlay-option",children:[Ke("input",{checked:l.includes(m),name:n,onChange:()=>u(m),type:e.multiple?"checkbox":"radio"}),Ke("span",{children:d})]},m))]}),Ke("div",{className:"inlay-answer-row",children:Ke("button",{className:"inlay-button","data-kind":"send",disabled:s||!r.length,type:"submit",children:"Send"})}),Ke(Ne,{id:`${n}-note`,state:t})]})}var kl={type:"choice",description:"A question with two to eight options and a send button, for one pick or several. The answer comes back as the reader's reply in this chat. Best when the options are known and there are more than fit on buttons.",schema:fl,rules:hl,Component:bl,sample:gl};import{jsx as Rr}from"react/jsx-runtime";function vl({data:e,slot:t}){return Rr("div",{className:"inlay-columns",children:Rr("div",{className:"inlay-columns-row","data-count":e.columns.length,children:e.columns.map((n,r)=>Rr("div",{className:"inlay-column",children:t(`columns[${r}].blocks`)},r))})})}var xl=2,wl=4,_l=P({type:M("columns"),title:w(120).optional(),columns:E(P({blocks:je().describe("The blocks in this column, top to bottom.")})).min(xl).max(wl).describe(`${xl} to ${wl} columns of equal width, left to right. They stack in this order in a narrow chat.`)}),zl={type:"columns",title:"North and south",columns:[{blocks:[{type:"metrics",title:"North",metrics:[{label:"Revenue",value:48250,format:"currency",currency:"USD"}]}]},{blocks:[{type:"metrics",title:"South",metrics:[{label:"Revenue",value:39900,format:"currency",currency:"USD"}]}]}]};var $l={type:"columns",description:"Two to four equal columns of blocks, side by side. Best for things the reader compares; they stack in a narrow chat.",schema:_l,slots:["columns[].blocks"],Component:vl,sample:zl};import{useId as Af,useState as Tl}from"react";var Sl=8,Nf=["text","number","select","checkbox"],Pl=200,Zl=P({type:M("form"),title:w(120).describe("What the form is for. It is the first line of the message the form sends."),fields:E(P({label:w(60).describe("The name of the field. No two fields of one form may share a label."),type:H(Nf).describe("text for a short line, number, select for one of a list, checkbox for yes or no. There is no password or file field."),required:tn().optional().describe("True when the form cannot be sent without it."),options:E(w(80)).min(2).max(8).optional().describe("The list for a select field, 2 to 8 options. Leave it out for other types.")})).min(1).max(Sl).describe(`1 to ${Sl} fields. Ask for more than that in conversation.`)});function Nl({fields:e}){let t=new Set;return e.flatMap(({label:n,options:r,type:o},i)=>{let s=[];return t.has(n)&&s.push({field:`fields[${i}].label`,message:`repeats the label "${n}". Give each field its own label.`}),t.add(n),o==="select"&&!r&&s.push({field:`fields[${i}].options`,message:"is missing. A select field needs two to eight options."}),o!=="select"&&r&&s.push({field:`fields[${i}].options`,message:"is only for a select field."}),s})}function Al(e,t){if(e.type==="checkbox")return e.required&&t!==!0?`${e.label} must be ticked.`:"";let n=String(t).trim();return n?e.type==="number"&&!Number.isFinite(Number(n))?`${e.label} must be a number.`:"":e.required?`${e.label} is required.`:""}function Ol(e,t){let n=e.fields.map((r,o)=>{let i=t[o];return r.type==="checkbox"?`${r.label}: ${i===!0?"yes":"no"}`:`${r.label}: ${String(i??"").trim()||"(left blank)"}`});return[e.title,...n].join(`
`)}var Cl={type:"form",title:"Report settings",fields:[{label:"Region",type:"select",options:["North","South","East","West"],required:!0},{label:"Budget",type:"number"},{label:"Note for the team",type:"text"},{label:"Include last year",type:"checkbox"}]};import{Fragment as Of,jsx as ie,jsxs as Je}from"react/jsx-runtime";function El({data:e}){let t=Ze(),n=Af(),[r,o]=Tl(()=>e.fields.map(f=>f.type==="checkbox"?!1:"")),[i,s]=Tl([]),{answer:a,locked:c,send:l}=t,u=a?a.value?.fields:void 0,p=Array.isArray(u)?u:r,d=(f,y)=>{o(g=>g.map((k,b)=>b===f?y:k)),s(g=>g.map((k,b)=>b===f?"":k))};return Je("form",{className:"inlay-form inlay-answer",noValidate:!0,onSubmit:f=>{f.preventDefault();let y=e.fields.map((k,b)=>Al(k,r[b]));s(y);let g=y.findIndex(Boolean);if(g>=0){f.currentTarget.querySelector(`#${CSS.escape(`${n}-field-${g}`)}`)?.focus();return}l({text:Ol(e,r),value:{fields:r}})},children:[ie("fieldset",{"aria-describedby":`${n}-note`,"aria-label":e.title,className:"inlay-answer-set",disabled:c,children:e.fields.map((f,y)=>{let g=`${n}-field-${y}`,k=i[y],b={"aria-describedby":k?`${g}-problem`:void 0,"aria-invalid":k?!0:void 0,"aria-required":f.required||void 0,id:g},N=p[y];return Je("div",{className:"inlay-field","data-type":f.type,children:[f.type==="checkbox"?Je("label",{className:"inlay-option",children:[ie("input",{...b,checked:N===!0,onChange:S=>d(y,S.target.checked),type:"checkbox"}),ie("span",{children:f.label})]}):Je(Of,{children:[Je("label",{className:"inlay-field-label",htmlFor:g,children:[f.label,!f.required&&ie("span",{className:"inlay-note",children:" (optional)"})]}),f.type==="select"?Je("select",{...b,className:"inlay-input",onChange:S=>d(y,S.target.value),value:String(N??""),children:[ie("option",{value:"",children:"Choose\u2026"}),f.options?.map(S=>ie("option",{value:S,children:S},S))]}):ie("input",{...b,autoComplete:"off",className:"inlay-input",inputMode:f.type==="number"?"decimal":void 0,maxLength:Pl,onChange:S=>d(y,S.target.value),type:"text",value:String(N??"")})]}),k&&ie("div",{className:"inlay-field-problem",id:`${g}-problem`,children:k})]},y)})}),ie("div",{className:"inlay-answer-row",children:ie("button",{className:"inlay-button","data-kind":"send",disabled:c,type:"submit",children:"Send"})}),ie(Ne,{id:`${n}-note`,state:t})]})}var Il={type:"form",description:`One to eight labelled fields (text, number, select, checkbox) and a send button. The answer comes back as the reader's reply in this chat, one "Label: value" line per field. Best when you need several short answers at once.`,schema:Zl,rules:Nl,Component:El,sample:Cl};import{jsx as $e,jsxs as Mr}from"react/jsx-runtime";var Cf={up:"M6 10V2M2.5 5.5 6 2l3.5 3.5",down:"M6 2v8M2.5 6.5 6 10l3.5-3.5",flat:"M2 6h8"},Tf={up:"Up",down:"Down",flat:"Flat"};function Ef({change:e}){return Mr("div",{className:"inlay-change","data-meaning":e.meaning,children:[$e("svg",{"aria-hidden":"true",className:"inlay-change-arrow",height:"12",viewBox:"0 0 12 12",width:"12",children:$e("path",{d:Cf[e.direction],fill:"none",stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"1.75"})}),Mr("span",{className:"inlay-hidden",children:[Tf[e.direction],": "]}),$e("span",{children:e.value})]})}function Dl({data:e}){let t=yt();return $e("ul",{className:"inlay-metrics","data-count":e.metrics.length,children:e.metrics.map(({change:n,currency:r,format:o,label:i,value:s},a)=>Mr("li",{className:"inlay-metric",children:[$e("div",{className:"inlay-metric-label",children:i}),$e("div",{className:"inlay-metric-value",children:typeof s=="number"?t(s,o,r):s}),n&&$e(Ef,{change:n})]},a))})}var Rl=P({type:M("metrics"),title:w(120).optional(),metrics:E(P({label:w(60),value:_e([Fe(),w(40)]).describe('A number, or short text such as "On track".'),format:on.optional(),currency:Be.optional(),change:P({value:w(40).describe('The change as it should read, such as "12% vs last week".'),direction:H(["up","down","flat"]),meaning:H(["good","bad","neutral"]).describe("Whether this change is good news.")}).optional()})).min(1).max(6)});function Ml({metrics:e}){return e.flatMap((t,n)=>t.format==="currency"&&!t.currency?[{field:`metrics[${n}].currency`,message:"is required when format is currency"}]:[])}var Ll={type:"metrics",title:"This week",metrics:[{label:"Revenue",value:48250,format:"currency",currency:"USD",change:{value:"12% vs last week",direction:"up",meaning:"good"}},{label:"Open tickets",value:18,change:{value:"7 fewer",direction:"down",meaning:"good"}},{label:"Conversion",value:3.4,format:"percent",change:{value:"No change",direction:"flat",meaning:"neutral"}},{label:"Launch",value:"On track"}]};var Fl={type:"metrics",description:"One to six headline numbers, each with an optional change. Best for the answer at a glance.",schema:Rl,rules:Ml,Component:Dl,sample:Ll};var jl=P({type:M("section"),title:w(120).describe("Names the group. Shown above its blocks."),description:w(200).optional().describe("One line under the title."),children:je(0).describe("The blocks in the group, in reading order. At least one.")});function Bl({children:e}){return e.length?[]:[{field:"children",message:"is empty. A section needs at least one block."}]}var Ul={type:"section",title:"North region",description:"Week ending 14 December",children:[{type:"metrics",metrics:[{label:"Revenue",value:48250,format:"currency",currency:"USD"},{label:"New accounts",value:12}]},{type:"callout",tone:"good",message:"Renewals are ahead of plan."}]};import{useId as If}from"react";import{jsx as Kl,jsxs as Jl}from"react/jsx-runtime";function Hl({data:e,depth:t,slot:n}){let r=If();return Jl("div",{"aria-labelledby":r,className:"inlay-section",role:"group",children:[Jl("div",{className:"inlay-section-head",children:[Kl("div",{"aria-level":Math.min(4+t,6),className:"inlay-section-title",id:r,role:"heading",children:e.title}),e.description&&Kl("div",{className:"inlay-note",children:e.description})]}),n("children")]})}var Vl={type:"section",description:"A titled group of blocks with an optional one-line description. Best for splitting a long board into named parts.",schema:jl,rules:Bl,slots:["children"],ownTitle:!0,Component:Hl,sample:Ul};var Wl=P({type:M("table"),title:w(120).optional(),columns:E(P({key:ae().max(40).regex(/^[A-Za-z][A-Za-z0-9_]*$/,"must start with a letter and use only letters, digits and _"),label:w(60),type:H(["text","number","currency","percent","date"]).describe("For percent, 12.5 means 12.5%. Dates are written YYYY-MM-DD."),currency:Be.optional()})).min(1).max(8),rows:E(Pc(ae(),_e([Fe(),ae().max(500),$c()]))).max(100).describe("One object per row, keyed by column key. Use null for a missing value.")});function Df(e){if(!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(e)||e.startsWith("0000"))return!1;let t=new Date(`${e}T00:00:00Z`);return!Number.isNaN(t.getTime())&&t.toISOString().startsWith(e)}function Rf(e,t){return t==null||e.type==="text"?null:e.type==="date"?typeof t=="string"&&Df(t)?null:"must be a date written YYYY-MM-DD":typeof t=="number"?null:"must be a number"}function Gl({columns:e,rows:t}){let n=[],r=new Map;return e.forEach((o,i)=>{r.has(o.key)?n.push({field:`columns[${i}].key`,message:"repeats an earlier column key"}):r.set(o.key,o),o.type==="currency"&&!o.currency&&n.push({field:`columns[${i}].currency`,message:"is required when type is currency"})}),t.forEach((o,i)=>{for(let[s,a]of Object.entries(o)){let c=r.get(s),l=c?Rf(c,a):"does not match any column key";l&&n.push({field:`rows[${i}].${s}`,message:l})}}),n}var ql={type:"table",title:"Top accounts",columns:[{key:"account",label:"Account",type:"text"},{key:"revenue",label:"Revenue",type:"currency",currency:"USD"},{key:"growth",label:"Growth",type:"percent"},{key:"renewal",label:"Renewal",type:"date"}],rows:[{account:"Northwind",revenue:18400,growth:12.5,renewal:"2027-01-15"},{account:"Contoso",revenue:9200,growth:-3.1,renewal:null},{account:"Fabrikam",revenue:20650,growth:8,renewal:"2027-03-01"}]};var Xl={type:"table",description:"Rows and columns the reader can sort. Best for comparing or looking up several items.",schema:Wl,rules:Gl,Component:cn,isEmpty:e=>e.rows.length===0,sample:ql};var Yl=2,Ql=6,eu=P({type:M("tabs"),title:w(120).optional(),tabs:E(P({label:w(40).describe("A word or two. No two tabs of one block may share a label."),blocks:je().describe("The blocks shown when this tab is chosen.")})).min(Yl).max(Ql).describe(`${Yl} to ${Ql} tabs. The first is shown to begin with, and one at a time after that.`)});function tu({tabs:e}){let t=new Set;return e.flatMap(({label:n},r)=>t.has(n)?[{field:`tabs[${r}].label`,message:`repeats the label "${n}". Give each tab its own label.`}]:(t.add(n),[]))}var nu={type:"tabs",title:"Plans",tabs:[{label:"Starter",blocks:[{type:"metrics",metrics:[{label:"Price per month",value:12,format:"currency",currency:"USD"}]}]},{label:"Team",blocks:[{type:"metrics",metrics:[{label:"Price per month",value:40,format:"currency",currency:"USD"}]}]}]};import{useId as Mf,useRef as Lf,useState as Ff}from"react";import{jsx as Lr,jsxs as jf}from"react/jsx-runtime";function ru({data:e,slot:t}){let n=Mf(),[r,o]=Ff(0),i=Lf(null),s=e.tabs.length-1,a=Math.min(r,s);return jf("div",{className:"inlay-tabs",children:[Lr("div",{className:"inlay-tab-row",onKeyDown:l=>{let u=i.current&&getComputedStyle(i.current).direction==="rtl"?"ArrowLeft":"ArrowRight",p=u==="ArrowLeft"?"ArrowRight":"ArrowLeft",d={[u]:a===s?0:a+1,[p]:a===0?s:a-1,Home:0,End:s}[l.key];d===void 0||l.altKey||l.ctrlKey||l.metaKey||(l.preventDefault(),o(d),i.current?.querySelectorAll('[role="tab"]')[d]?.focus())},ref:i,role:"tablist",children:e.tabs.map(({label:l},u)=>Lr("button",{"aria-controls":`${n}-panel-${u}`,"aria-selected":u===a,className:"inlay-tab",id:`${n}-tab-${u}`,onClick:()=>o(u),role:"tab",tabIndex:u===a?0:-1,type:"button",children:l},u))}),e.tabs.map((l,u)=>Lr("div",{"aria-labelledby":`${n}-tab-${u}`,className:"inlay-tab-panel",hidden:u!==a,id:`${n}-panel-${u}`,role:"tabpanel",tabIndex:0,children:t(`tabs[${u}].blocks`)},u))]})}var ou={type:"tabs",description:"Two to six labelled panels of blocks, shown one at a time. Best for alternatives the reader looks at one by one.",schema:eu,rules:tu,slots:["tabs[].blocks"],Component:ru,sample:nu};var Fr=2e3,iu=P({type:M("text"),title:w(120).optional(),text:ae().regex(/\S/,"must not be blank").describe(`Plain text of up to ${Fr} characters. A blank line starts a new paragraph and line breaks are kept. Markdown and HTML are shown as written. Put longer prose in the reply itself.`)});function su({text:e}){let t=[...e].length;return t>Fr?[{field:"text",message:`has ${t} characters, the limit is ${Fr}. Put long prose in the reply itself.`}]:[]}function au(e){return e.replace(/\r\n?/g,`
`).split(/\n\s*\n/).map(t=>t.replace(/^\n+|\s+$/g,"")).filter(t=>/\S/.test(t))}var cu={type:"text",title:"What changed",text:`Revenue rose for the third week in a row, led by renewals in the north region.

Two things to watch:
support tickets are up 9%
the launch moved to March`};import{jsx as lu}from"react/jsx-runtime";function uu({data:e}){return lu("div",{className:"inlay-text",children:au(e.text).map((t,n)=>lu("p",{className:"inlay-paragraph",children:t},n))})}var pu={type:"text",description:"One or more paragraphs of plain text. Best for a short explanation beside the data; longer prose belongs in the reply.",schema:iu,rules:su,Component:uu,sample:cu};ze.push(Fl,Xl,pl);ze.push(pu,Wc);ze.push(Vl,$l,ou);ze.push(Uc,kl,Il);var Se=ze,du=e=>Se.find(t=>t.type===e);import{jsx as ve,jsxs as jr}from"react/jsx-runtime";var Kf={metrics:3,table:4,chart:1},Jf="container";function mu({shapes:e=""}){let t=e.split(",").slice(0,fe).flatMap(n=>{let r=Se.find(o=>o.type===n);return r?[r.slots?Jf:n]:[]});return jr("div",{"aria-busy":"true",role:"status",children:[ve("span",{className:"inlay-hidden",children:"Loading board"}),(t.length?t:["metrics"]).map((n,r)=>ve("div",{"aria-hidden":"true",className:"inlay-block",children:ve("div",{className:"inlay-loading","data-shape":n,children:Array.from({length:Kf[n]??1},(o,i)=>ve(Uf,{},i))})},r))]})}function fu(){return ve("div",{className:"inlay-note",children:"There is nothing to show here yet."})}function xe({title:e,children:t,onRetry:n}){return jr("div",{className:"inlay-problem",role:"alert",children:[jr("div",{className:"inlay-problem-text",children:[ve("div",{className:"inlay-problem-title",children:e}),t&&ve("div",{className:"inlay-note",children:t})]}),n&&ve(Bf,{onClick:n,size:"sm",variant:"outline",children:"Try again"})]})}import{jsx as ee,jsxs as Gf}from"react/jsx-runtime";var Br=class extends Hf{state={failed:!1};static getDerivedStateFromError(){return{failed:!0}}render(){return this.state.failed?this.props.fallback:this.props.children}};function Vf({blocks:e,depth:t,path:n}){return ee("div",{className:"inlay-slot",children:e.map((r,o)=>ee(Ur,{block:r,depth:t,path:`${n}[${o}]`},o))})}function Wf({block:e,depth:t,path:n}){let r=`This ${e.definition?.type??"block"} could not be drawn`;if(e.problems){let[c]=e.problems;return ee(xe,{title:r,children:c&&`${c.field||"data"} ${c.message}`})}let{data:o,definition:i}=e,{Component:s,isEmpty:a}=i;return s?a?.(o)?ee(fu,{}):ee(Br,{fallback:ee(xe,{title:r,children:"Something went wrong while drawing it."}),children:ee(s,{data:o,depth:t,slot:c=>ee(Vf,{blocks:e.slots?.[c]??[],depth:t+1,path:`${n}.${c}`})})}):ee(xe,{title:r,children:"This version of Hermes Inlay has no drawing for it yet."})}function Ur({block:e,depth:t=0,path:n=""}){let r=e.problems||e.definition.ownTitle?void 0:e.data.title;return Gf("div",{className:"inlay-block",children:[r&&ee("div",{"aria-level":Math.min(4+t,6),className:"inlay-title",role:"heading",children:r}),ee(gn.Provider,{value:n,children:ee(Wf,{block:e,depth:t,path:n})})]})}var qf=["title","blocks"],hu=e=>typeof e=="object"&&e!==null&&!Array.isArray(e);function yu(e,t,n){n.count+=1;let r=hu(e)?du(e.type):void 0;if(!r)return{problems:[{field:"type",message:`must be one of: ${Se.map(s=>s.type).join(", ")}`}]};if(!r.slots){let s=_r(r,e);return s.ok?{definition:r,data:s.data}:{definition:r,problems:s.problems}}if(t>=nn)return{definition:r,problems:[{field:"",message:`is nested more than ${nn} containers deep`}]};let o=_r(r,e),i=Object.fromEntries(Ic(r.slots,e).map(({name:s,blocks:a})=>[s,a.map(c=>yu(c,t+1,n))]));return o.ok?{definition:r,data:o.data,slots:i}:{definition:r,problems:o.problems,slots:i}}function gu(e,t=""){let n=(e.problems??[]).map(({field:o,message:i})=>({field:t&&o?`${t}.${o}`:t||o,message:i})),r=Object.entries(e.slots??{}).flatMap(([o,i])=>i.flatMap((s,a)=>gu(s,`${t&&`${t}.`}${o}[${a}]`)));return[...n,...r]}function bu(e){if(!hu(e)||!Array.isArray(e.blocks)||e.blocks.length<1||e.blocks.length>fe)return{blocks:[],problems:[{block:0,field:"blocks",message:`must be a list of 1 to ${fe} blocks`}]};let t=w(120).optional().safeParse(e.title),n={count:0},r=e.blocks.map(i=>yu(i,0,n)),o=t.success?[]:[{block:0,field:"title",message:"must be text of up to 120 characters"}];for(let i of Object.keys(e))qf.includes(i)||o.push({block:0,field:i,message:"is not a field of a board"});if(n.count>fe){let i=`holds ${n.count} blocks counting those inside containers, the limit is ${fe}`;o.push({block:0,field:"blocks",message:i})}return r.forEach((i,s)=>gu(i).forEach(a=>o.push({block:s+1,...a}))),{title:t.data,blocks:r,problems:o}}var ku=/^[0-9a-f]{24}$/;var He=class extends Error{retry;constructor(t,n){super(t),this.retry=n}};function Xf(e){let t=e instanceof Error?e.message:String(e),n=Number(/^(\d{3}):/.exec(t)?.[1]??0);return n===404&&t.includes("board not found")?new He("This board was not found for the active agent. It may belong to another agent.",!1):n===404?new He("Hermes Inlay is not running for this agent. Switch it on in Capabilities, then restart the gateway.",!0):n?new He(`Hermes could not load this board (error ${n}).`,!0):new He("Hermes is not answering, so this board could not be loaded.",!0)}function vu(e){let t=new Map;return{rest:e.rest,cached:n=>t.get(n),answered(n,r,o){let i=t.get(n);if(typeof i!="object"||i===null)return;let s=i;t.set(n,{...s,answers:{...s.answers,[r]:o}})},async load(n){if(t.has(n))return t.get(n);try{let r=await e.rest(`/boards/${n}`,{timeoutMs:2e4});return t.set(n,r),t.size>50&&t.delete(t.keys().next().value),r}catch(r){throw Xf(r)}}}}import{Fragment as Qf,jsx as se,jsxs as eh}from"react/jsx-runtime";function Jr({board:e}){let{title:t,blocks:n}=xu(()=>bu(e),[e]);return n.length?eh(Qf,{children:[t&&se("div",{"aria-level":3,className:"inlay-heading",role:"heading",children:t}),n.map((r,o)=>se(Ur,{block:r,path:`blocks[${o}]`},o))]}):se("div",{className:"inlay-block",children:se(xe,{title:"This board could not be drawn",children:"Its saved data is damaged."})})}function wu({attrs:e,choices:t,loader:n,sessionId:r=null,streaming:o}){let i=e.id??"",s=ku.test(i),[a,c]=Kr(0),[l,u]=Kr(()=>{let k=n.cached(i);return k===void 0?null:{board:k}});Yf(()=>{if(!s)return;let k=!0;return n.load(i).then(b=>k&&u({board:b}),b=>k&&u({error:b})),()=>{k=!1}},[a,i,n,s]);let[p,d]=Kr({}),m=l&&"board"in l?l.board:void 0,f=xu(()=>{let k=null;return o?k="The agent is still working. You can answer when its reply is finished.":r||(k="This board is not in an open chat, so it cannot send an answer."),{answers:{...bn(m),...p},blocked:k,async send(b,N){if(!r)return;let S=await io(n.rest,i,r,b,N);n.answered(i,b,S),d(I=>({...I,[b]:S}))}}},[m,i,n,p,r,o]),y=()=>{u(null),c(k=>k+1)},g;return!s&&!o?g=se(xe,{title:"This board was not found",children:"Its tag is incomplete."}):l&&"error"in l&&(g=se(xe,{onRetry:l.error.retry?y:void 0,title:"This board could not be loaded",children:l.error.message})),se(vt,{choices:t,"data-inlay-board":i,children:g?se("div",{className:"inlay-block",children:g}):l&&"board"in l?se(yn.Provider,{value:f,children:se(Jr,{board:l.board})}):se(mu,{shapes:e.blocks})})}var dt="hermes-inlay";import{Button as pn}from"@hermes/plugin-sdk";import{useEffect as nh,useId as Pu,useMemo as rh,useRef as Su,useState as dn,useSyncExternalStore as oh}from"react";var ln=["hermes","ocean-breeze","lavender","claymorphism","dark-matter","graphite","solar-dusk","sage-garden","mono","northern-lights","classic-corporate","mono-bold","deep-tech"],Hr={hermes:"Hermes","ocean-breeze":"Ocean Breeze",lavender:"Lavender",claymorphism:"Claymorphism","dark-matter":"Dark Matter",graphite:"Graphite","solar-dusk":"Solar Dusk","sage-garden":"Sage Garden",mono:"Mono","northern-lights":"Northern Lights","classic-corporate":"Classic Corporate","mono-bold":"Mono Bold","deep-tech":"Deep Tech"},_u={hermes:"Follows the Hermes app theme","ocean-breeze":"Fresh green on white or slate",lavender:"Soft purple with small corners",claymorphism:"Rounded, with soft deep shadows","dark-matter":"Monospaced, with burnt orange",graphite:"Neutral greys and no color","solar-dusk":"Warm cream and amber","sage-garden":"Muted sage green, calm and quiet",mono:"Monospaced, square and grey","northern-lights":"Aurora green on white or grey","classic-corporate":"Business blue, wide round corners","mono-bold":"Black and white, full contrast","deep-tech":"Deep green on white or near-black"};var qr=["compact","regular","roomy"],Xr=["auto","comma-dot","dot-comma","space-comma"],un=Object.freeze({theme:"hermes",accent:null,spacing:"regular",numbers:"auto"}),Vr="look",Wr=(e,t,n)=>e.includes(t)?t:n;function Gr(e){let t=typeof e=="object"&&e!==null?e:{};return{theme:Wr(ln,t.theme,un.theme),accent:typeof t.accent=="string"&&/^#[0-9a-f]{6}$/i.test(t.accent)?t.accent.toLowerCase():null,spacing:Wr(qr,t.spacing,un.spacing),numbers:Wr(Xr,t.numbers,un.numbers)}}var th=(e,t)=>e.theme===t.theme&&e.accent===t.accent&&e.spacing===t.spacing&&e.numbers===t.numbers;function zu(e){let t=new Set,n=()=>{try{return e.storage.get(Vr,null)}catch{return null}},r=Gr(n()),o=s=>{th(s,r)||(r=s,t.forEach(a=>a()))},i=()=>o(Gr(n()));return window.addEventListener("storage",i),e.onDispose(()=>{window.removeEventListener("storage",i),t.clear()}),{get:()=>r,set(s){let a=Gr({...r,...s});try{e.storage.set(Vr,a)}catch{}o(a)},reset(){try{e.storage.remove(Vr)}catch{}o({...un})},subscribe(s){return t.add(s),()=>{t.delete(s)}}}}function $u(){return{title:"Sample board",blocks:[{type:"metrics",metrics:[{label:"Orders",value:1234.5},{label:"Revenue",value:48250.75,format:"currency",currency:"USD",change:{value:"12% vs last week",direction:"up",meaning:"good"}},{label:"Refunds",value:3.25,format:"percent",change:{value:"0.4 points",direction:"up",meaning:"bad"}}]},...Se.filter(e=>e.Component).map(e=>e.sample)]}}import{jsx as $,jsxs as K}from"react/jsx-runtime";var ih={compact:"Compact",regular:"Regular",roomy:"Roomy"},sh={auto:"Automatic, by the app's language","comma-dot":"1,234.5","dot-comma":"1.234,5","space-comma":"1 234,5"},ah=/^#?([0-9a-f]{6})$/i;function ch(){let e=document.documentElement.getAttribute("data-hermes-mode");return e==="light"||e==="dark"?e:typeof matchMedia=="function"&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}function Yr({columns:e,label:t,names:n,notes:r,onChange:o,value:i,values:s}){let a=Pu();return K("fieldset",{className:"inlay-settings-group",children:[$("legend",{children:t}),$("div",{className:"inlay-settings-options","data-columns":e||void 0,children:s.map(c=>r?K("label",{className:"inlay-settings-option","data-noted":!0,children:[$("input",{"aria-describedby":`${a}-${c}-note`,"aria-labelledby":`${a}-${c}-name`,checked:c===i,name:a,onChange:()=>o(c),type:"radio",value:c}),K("span",{className:"inlay-settings-option-text",children:[$("span",{id:`${a}-${c}-name`,children:n[c]}),$("span",{className:"inlay-settings-option-note",id:`${a}-${c}-note`,children:r[c]})]})]},c):K("label",{className:"inlay-settings-option",children:[$("input",{checked:c===i,name:a,onChange:()=>o(c),type:"radio",value:c}),$("span",{children:n[c]})]},c))})]})}function lh({choices:e,look:t}){let n=Pu(),[r,o]=dn(null),[i,s]=dn(null),a=kt(t),c=t.accent&&!a?bt(t.accent,t.theme):null,l=(m,f,y,g)=>`${m} is too faint on the ${f} version of ${Hr[t.theme]}: its contrast with the board is ${y.toFixed(1)} to 1 and it needs ${fn} to 1. ${g}`,u=m=>{let f=bt(m,t.theme);if(f){o(l(m,f.mode,f.ratio,a?`The accent stays ${a}.`:"The theme's own accent stays."));return}o(null),s(null),e.set({accent:m})},p=m=>{s(m);let f=ah.exec(m.trim());f?u(`#${f[1].toLowerCase()}`):o(null)},d=()=>{o(null),s(null),e.set({accent:null})};return K("fieldset",{className:"inlay-settings-group",children:[$("legend",{children:"Accent color"}),K("div",{className:"inlay-settings-accent",children:[K("label",{className:"inlay-settings-field",children:[$("span",{children:"Pick a color"}),$("input",{"aria-describedby":n,onChange:m=>u(m.target.value.toLowerCase()),type:"color",value:a??gt[t.theme][ch()].accent})]}),K("label",{className:"inlay-settings-field",children:[$("span",{children:"Or type it, such as #3b6fd4"}),$("input",{"aria-describedby":n,autoCapitalize:"off",autoComplete:"off",maxLength:7,onChange:m=>p(m.target.value),placeholder:"The theme's own",spellCheck:!1,type:"text",value:i??a??""})]}),$(pn,{disabled:!t.accent,onClick:d,size:"sm",variant:"outline",children:"Use the theme's accent"})]}),$("p",{className:"inlay-settings-note",id:n,children:"The accent has to be readable on the board in both light and dark, so a pale or very dark color is refused."}),r?$("p",{className:"inlay-settings-problem",role:"alert",children:r}):c&&$("p",{className:"inlay-settings-problem",role:"status",children:l(t.accent,c.mode,c.ratio,"Boards use the theme's own accent while this theme is chosen.")})]})}function uh({choices:e}){let[t,n]=dn(!1),[r,o]=dn(!1),i=Su(null),s=Su(!1);nh(()=>{s.current&&i.current?.querySelector("button")?.focus(),s.current=!1},[t]);let a=c=>{s.current=!0,n(c)};return K("div",{className:"inlay-settings-group",children:[$("div",{className:"inlay-settings-reset",ref:i,children:t?K("div",{"aria-label":"Reset to defaults",role:"group",children:[$("p",{children:"Return the theme, accent, spacing and number format to their defaults?"}),$(pn,{onClick:()=>{e.reset(),o(!0),a(!1)},size:"sm",children:"Reset"})," ",$(pn,{onClick:()=>a(!1),size:"sm",variant:"outline",children:"Cancel"})]}):$(pn,{onClick:()=>{o(!1),a(!0)},size:"sm",variant:"outline",children:"Reset to defaults"})}),$("p",{className:"inlay-settings-note",role:"status",children:r&&!t?"Every choice is back to its default.":""})]})}function Zu({choices:e}){let t=oh(e.subscribe,e.get),n=rh($u,[]);return K("div",{className:"inlay-settings",children:[$("p",{className:"inlay-settings-note",children:"These choices change how every board looks, at once and without a restart. They are stored on this device only, and they do not change the text version of a board shown in places that cannot draw one."}),K("div",{className:"inlay-settings-columns",children:[K("div",{className:"inlay-settings-controls",children:[$(Yr,{columns:!0,label:"Theme",names:Hr,notes:_u,onChange:r=>e.set({theme:r}),value:t.theme,values:ln}),$(lh,{choices:e,look:t}),$(Yr,{label:"Spacing",names:ih,onChange:r=>e.set({spacing:r}),value:t.spacing,values:qr}),$(Yr,{label:"Number format",names:sh,onChange:r=>e.set({numbers:r}),value:t.numbers,values:Xr}),$(uh,{choices:e})]}),$("section",{"aria-label":"Preview",className:"inlay-settings-preview",children:K(vt,{choices:e,children:[$(Jr,{board:n}),K("div",{className:"inlay-block inlay-sample-accent",children:[$("span",{"aria-hidden":"true",className:"inlay-sample-accent-mark"}),$("span",{children:"Accent"})]})]})})]})]})}var Nu=`.inlay.inlay.inlay {
  .inlay-callout {
    display: flex;
    align-items: flex-start;
    gap: var(--inlay-space-2);
    min-width: 0;
    padding: var(--inlay-space-3);
    border-inline-start: calc(var(--inlay-border-width) * 3) solid var(--inlay-accent);
    border-radius: var(--inlay-corner-small);
    background: var(--inlay-surface-soft);
  }

  /* The icon is as tall as one line of text, so it lines up with the first line whatever the type size. */
  .inlay-callout-icon {
    flex: none;
    height: 1lh;
    color: var(--inlay-accent);
  }

  .inlay-callout[data-tone='good'] {
    border-inline-start-color: var(--inlay-good);
  }

  .inlay-callout[data-tone='good'] .inlay-callout-icon {
    color: var(--inlay-good);
  }

  .inlay-callout[data-tone='warning'] {
    border-inline-start-color: var(--inlay-warn);
  }

  .inlay-callout[data-tone='warning'] .inlay-callout-icon {
    color: var(--inlay-warn);
  }

  .inlay-callout[data-tone='bad'] {
    border-inline-start-color: var(--inlay-bad);
  }

  .inlay-callout[data-tone='bad'] .inlay-callout-icon {
    color: var(--inlay-bad);
  }

  .inlay-callout-body {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .inlay-callout-title {
    font-family: var(--inlay-font-heading, inherit);
    font-weight: var(--inlay-heading-weight);
    text-transform: var(--inlay-heading-case);
  }

  .inlay-callout-message {
    white-space: pre-wrap;
  }

  .inlay-loading[data-shape='callout'] > * {
    height: 3.25rem;
  }
}
`;var Au=`.inlay.inlay.inlay {
  .inlay-chart {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--inlay-space-3);
    min-width: 0;
  }

  .inlay-chart-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--inlay-space-2) var(--inlay-space-4);
    min-width: 0;
  }

  .inlay-chart-legend {
    display: flex;
    flex-wrap: wrap;
    gap: var(--inlay-space-1) var(--inlay-space-4);
    min-width: 0;
    margin: 0;
    padding: 0;
    color: var(--inlay-ink-soft);
    font-size: var(--inlay-size-small);
    list-style: none;
  }

  .inlay-chart-legend li {
    display: flex;
    align-items: center;
    gap: var(--inlay-space-2);
    min-width: 0;
    margin: 0;
    padding: 0;
    overflow-wrap: anywhere;
  }

  /* Stays at the end of the row whether or not the legend is there, so it does not move when used. */
  .inlay-chart-toggle {
    margin-inline-start: auto;
  }

  /* Sideways drags read values, and up and down drags still scroll the chat. */
  .inlay-chart-frame {
    position: relative;
    min-width: 0;
    border-radius: var(--inlay-corner-small);
    touch-action: pan-y;
  }

  .inlay-chart-frame:focus-visible {
    outline: calc(var(--inlay-border-width) * 2) solid var(--inlay-focus);
    outline-offset: var(--inlay-border-width);
  }

  .inlay-chart-frame > svg {
    display: block;
    overflow: visible;
    font-size: var(--inlay-size-small);
    font-variant-numeric: tabular-nums;
  }

  .inlay-chart-swatch {
    flex: none;
    overflow: visible;
  }

  /* Each series takes its color from here, and every part of it draws in that color. */
  .inlay-chart [data-series='1'] {
    color: var(--inlay-series-1);
  }

  .inlay-chart [data-series='2'] {
    color: var(--inlay-series-2);
  }

  .inlay-chart [data-series='3'] {
    color: var(--inlay-series-3);
  }

  .inlay-chart [data-series='4'] {
    color: var(--inlay-series-4);
  }

  .inlay-chart-grid {
    stroke: var(--inlay-line);
    stroke-width: var(--inlay-border-width);
  }

  .inlay-chart-grid[data-base] {
    stroke: var(--inlay-line-strong);
  }

  /* Zero stands out when values go below it. */
  .inlay-chart-grid[data-zero] {
    stroke: var(--inlay-ink-soft);
  }

  .inlay-chart-tick,
  .inlay-chart-label {
    fill: var(--inlay-ink-soft);
  }

  .inlay-chart-label[data-active] {
    fill: var(--inlay-ink);
  }

  .inlay-chart-line {
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .inlay-chart-mark {
    fill: currentColor;
    stroke: var(--inlay-surface);
    stroke-width: 1;
  }

  .inlay-chart-mark[data-active] {
    stroke-width: 2;
  }

  .inlay-chart-bar,
  .inlay-chart-ink {
    fill: currentColor;
  }

  .inlay-chart-wash {
    fill: currentColor;
    opacity: 0.28;
  }

  /* A patterned bar gets an edge, so its shape stays clear. */
  .inlay-chart-bar[data-filled] {
    stroke: currentColor;
    stroke-width: var(--inlay-border-width);
  }

  .inlay-chart-guide {
    stroke: var(--inlay-ink-soft);
    stroke-width: var(--inlay-border-width);
  }

  .inlay-chart-band {
    fill: var(--inlay-hover);
  }

  /* Its place and widest width are set on the element, from the room the point leaves it. */
  .inlay-chart-readout {
    position: absolute;
    top: 0;
    z-index: 1;
    display: grid;
    gap: var(--inlay-space-1);
    width: max-content;
    padding: var(--inlay-space-2) var(--inlay-space-3);
    border: var(--inlay-border-width) solid var(--inlay-line-strong);
    border-radius: var(--inlay-corner-small);
    background: var(--inlay-surface);
    box-shadow: var(--inlay-shadow);
    color: var(--inlay-ink);
    font-size: var(--inlay-size-small);
    pointer-events: none;
  }

  .inlay-chart-readout-label {
    font-weight: var(--inlay-weight-strong);
    overflow-wrap: anywhere;
  }

  .inlay-chart-readout-row {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--inlay-space-2);
  }

  /* The label and the values are always whole. A name too long for its row is shortened, since the
     legend has it in full, and that keeps the readout from growing taller than the chart. */
  .inlay-chart-readout-name {
    overflow: hidden;
    color: var(--inlay-ink-soft);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .inlay-chart-readout-value {
    margin-inline-start: var(--inlay-space-2);
    font-family: var(--inlay-font-number, inherit);
    font-variant-numeric: tabular-nums;
    text-align: end;
    white-space: nowrap;
  }
}
`;var Ou=`.inlay.inlay.inlay {
  .inlay-columns {
    min-width: 0;
    container: inlay-columns / inline-size;
  }

  /* Stacked is the starting point, so a browser that cannot measure the block still shows every column. */
  .inlay-columns-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--inlay-space-4);
    min-width: 0;
  }

  .inlay-column {
    min-width: 0;
  }

  /* Side by side once each column gets about 12rem (192px at the usual type size): the widths below
     are 12rem a column plus the gaps. Below that every column stacks, in the order given. */
  @container inlay-columns (min-width: 25rem) {
    .inlay-columns-row[data-count='2'] {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @container inlay-columns (min-width: 38rem) {
    .inlay-columns-row[data-count='3'] {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @container inlay-columns (min-width: 51rem) {
    .inlay-columns-row[data-count='4'] {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
}
`;var Cu=`.inlay.inlay.inlay {
  .inlay-metrics {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--inlay-space-5) var(--inlay-space-4);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .inlay-metrics[data-count='1'] {
    grid-template-columns: minmax(0, 1fr);
  }

  .inlay-metric {
    min-width: 0;
    margin: 0;
    padding: 0;
    overflow-wrap: anywhere;
  }

  .inlay-metric-label {
    color: var(--inlay-ink-soft);
    font-size: var(--inlay-size-small);
  }

  .inlay-metric-value {
    margin-top: var(--inlay-space-1);
    font-family: var(--inlay-font-number, inherit);
    font-size: var(--inlay-size-number);
    font-weight: var(--inlay-weight-strong);
    line-height: 1.2;
    letter-spacing: var(--inlay-number-tracking);
  }

  .inlay-change {
    display: flex;
    align-items: baseline;
    gap: var(--inlay-space-1);
    margin-top: var(--inlay-space-1);
    color: var(--inlay-ink-soft);
    font-size: var(--inlay-size-small);
  }

  .inlay-change-arrow {
    flex: none;
    align-self: center;
  }

  .inlay-change[data-meaning='good'] .inlay-change-arrow {
    color: var(--inlay-good);
  }

  .inlay-change[data-meaning='bad'] .inlay-change-arrow {
    color: var(--inlay-bad);
  }

  @container inlay (min-width: 28rem) {
    .inlay-metrics:is([data-count='3'], [data-count='5'], [data-count='6']) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @container inlay (min-width: 36rem) {
    .inlay-metrics[data-count='4'] {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
}
`;var Tu=`.inlay.inlay.inlay {
  .inlay-section {
    display: grid;
    gap: var(--inlay-space-3);
    min-width: 0;
  }

  .inlay-section-head {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .inlay-section-title {
    font-family: var(--inlay-font-heading, inherit);
    font-size: var(--inlay-size-title);
    font-weight: var(--inlay-heading-weight);
    text-transform: var(--inlay-heading-case);
  }

  /* A section inside another container is one step quieter, so the outer title stays the largest. */
  .inlay-slot .inlay-section-title {
    font-size: var(--inlay-size-body);
  }
}
`;var Eu=`.inlay.inlay.inlay {
  .inlay-table {
    position: relative;
    min-width: 0;
  }

  /* A table wider than the board scrolls sideways here, inside its block. */
  .inlay-table-scroll {
    max-width: 100%;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    border-radius: var(--inlay-corner-small);
  }

  .inlay-table-scroll:focus-visible,
  .inlay-table-sort:focus-visible {
    outline: calc(var(--inlay-border-width) * 2) solid var(--inlay-focus);
    outline-offset: var(--inlay-border-width);
  }

  /* Drawn inside the heading, because the scrolling area would cut off an outline around it. */
  .inlay-table-sort:focus-visible {
    outline-offset: calc(var(--inlay-border-width) * -2);
  }

  /* Separate borders, because a collapsed border does not travel with a cell that stays in place. */
  .inlay-table table {
    width: max-content;
    min-width: 100%;
    margin: 0;
    border: 0;
    border-collapse: separate;
    border-spacing: 0;
    font-size: var(--inlay-size-body);
  }

  .inlay-table :is(th, td) {
    margin: 0;
    padding: var(--inlay-space-2) var(--inlay-space-3);
    border: 0;
    border-bottom: var(--inlay-border-width) solid var(--inlay-line);
    background: none;
    color: var(--inlay-ink);
    font-weight: inherit;
    text-align: start;
    vertical-align: top;
  }

  .inlay-table tbody tr:last-child > * {
    border-bottom: 0;
  }

  .inlay-table [data-align='end'] {
    text-align: end;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }

  .inlay-table [data-type='date'] {
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }

  /* Long text wraps inside a column that is never wider than this. */
  .inlay-table-value {
    display: block;
    max-width: 18rem;
    overflow-wrap: anywhere;
  }

  .inlay-table thead th {
    padding: 0;
    border-bottom-color: var(--inlay-line-strong);
    background-color: var(--inlay-surface);
    background-image: linear-gradient(var(--inlay-surface-soft), var(--inlay-surface-soft));
    color: var(--inlay-ink-soft);
    font-size: var(--inlay-size-small);
    white-space: nowrap;
  }

  .inlay-table-sort {
    display: flex;
    align-items: center;
    gap: var(--inlay-space-1);
    width: 100%;
    margin: 0;
    padding: var(--inlay-space-2) var(--inlay-space-3);
    border: 0;
    border-radius: var(--inlay-corner-small);
    background: none;
    color: inherit;
    font: inherit;
    letter-spacing: inherit;
    text-align: inherit;
    cursor: pointer;
    appearance: none;
    transition: color var(--inlay-motion);
  }

  /* The arrow sits on the outer side of the label, so a number heading still ends where its digits end. */
  [data-align='end'] > .inlay-table-sort {
    flex-direction: row-reverse;
  }

  .inlay-table-sort:hover,
  [aria-sort]:not([aria-sort='none']) > .inlay-table-sort {
    color: var(--inlay-ink);
  }

  .inlay-table-arrow {
    flex: none;
  }

  /* The first column stays in view while the others scroll under it. */
  .inlay-table tr > :first-child {
    position: sticky;
    inset-inline-start: 0;
    z-index: 1;
    background-color: var(--inlay-surface);
  }

  /* A line down its edge, shown once something has scrolled under it. */
  .inlay-table tr > :first-child::after {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0;
    width: var(--inlay-border-width);
    background: var(--inlay-line-strong);
    content: '';
    opacity: 0;
    transition: opacity var(--inlay-motion);
  }

  .inlay-table-scroll[data-scrolled] tr > :first-child::after {
    opacity: 1;
  }

  /* In a narrow board the first column gives the others room. */
  .inlay-table tr > :first-child .inlay-table-value {
    max-width: min(18rem, 40cqi);
  }
}
`;var Iu=`.inlay.inlay.inlay {
  .inlay-tabs {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--inlay-space-3);
    min-width: 0;
  }

  /* The row scrolls sideways inside the block when the labels do not fit, so the chat never does. */
  .inlay-tab-row {
    display: flex;
    gap: var(--inlay-space-1);
    min-width: 0;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scrollbar-width: thin;
    border-bottom: var(--inlay-border-width) solid var(--inlay-line);
  }

  .inlay-tab {
    flex: none;
    appearance: none;
    margin: 0;
    padding: var(--inlay-space-2) var(--inlay-space-3);
    border: 0;
    border-bottom: calc(var(--inlay-border-width) * 2) solid transparent;
    border-radius: var(--inlay-corner-small) var(--inlay-corner-small) 0 0;
    background: none;
    color: var(--inlay-ink-soft);
    font: inherit;
    letter-spacing: inherit;
    white-space: nowrap;
    cursor: pointer;
    transition:
      color var(--inlay-motion),
      background-color var(--inlay-motion),
      border-color var(--inlay-motion);
  }

  .inlay-tab:hover {
    background: var(--inlay-hover);
    color: var(--inlay-ink);
  }

  /* The chosen tab is marked by its weight and its underline, not by color alone. */
  .inlay-tab[aria-selected='true'] {
    border-bottom-color: var(--inlay-accent);
    color: var(--inlay-ink);
    font-weight: var(--inlay-weight-strong);
  }

  /* Drawn inside the tab, because the scrolling row would cut off an outline outside it. */
  .inlay-tab:focus-visible {
    outline: calc(var(--inlay-border-width) * 2) solid var(--inlay-focus);
    outline-offset: calc(var(--inlay-border-width) * -2);
  }

  .inlay-tab-panel {
    min-width: 0;
  }

  .inlay-tab-panel[hidden] {
    display: none;
  }

  .inlay-tab-panel:focus-visible {
    outline: calc(var(--inlay-border-width) * 2) solid var(--inlay-focus);
    outline-offset: var(--inlay-space-1);
    border-radius: var(--inlay-corner-small);
  }
}
`;var Du=`.inlay.inlay.inlay {
  .inlay-text {
    display: grid;
    gap: var(--inlay-space-3);
    min-width: 0;
  }

  /* pre-wrap keeps the line breaks the agent wrote. */
  .inlay-paragraph {
    margin: 0;
    padding: 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .inlay-loading[data-shape='text'] > * {
    height: 3.25rem;
  }
}
`;var Ru=`/* The settings page. It sits in Hermes's own Settings view, outside any board, so it takes its
   colors from the app's variables and leaves the board variables to the sample board. */
.inlay-settings {
  container: inlay-settings / inline-size;
  color: var(--ui-text-primary);
  font-size: 0.8125rem;
  line-height: 1.45;

  .inlay-settings-columns {
    display: grid;
    gap: 1.5rem;
    align-items: start;
  }

  @container inlay-settings (min-width: 46rem) {
    .inlay-settings-columns {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    }

    .inlay-settings-preview {
      position: sticky;
      top: 1rem;
    }
  }

  .inlay-settings-controls {
    display: grid;
    gap: 1.25rem;
    min-width: 0;
  }

  .inlay-settings-group {
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }

  .inlay-settings-group > legend {
    margin-bottom: 0.5rem;
    padding: 0;
    font-weight: 600;
  }

  .inlay-settings-options {
    display: grid;
    gap: 0.125rem 0.75rem;
  }

  .inlay-settings-options[data-columns] {
    grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
  }

  .inlay-settings-option {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 1.75rem;
    padding: 0.125rem 0.375rem;
    border-radius: 0.375rem;
    cursor: pointer;
  }

  /* A choice with a line under its name: the button sits beside the name. */
  .inlay-settings-option[data-noted] {
    align-items: start;
    padding-block: 0.3125rem;
  }

  .inlay-settings-option[data-noted] input {
    margin-top: 0.1875rem;
  }

  .inlay-settings-option-text {
    display: grid;
    min-width: 0;
  }

  .inlay-settings-option-note {
    color: var(--ui-text-secondary);
    font-size: 0.75rem;
  }

  .inlay-settings-option:hover {
    background: var(--ui-control-hover-background);
  }

  .inlay-settings-option:has(:focus-visible) {
    outline: 2px solid var(--ui-accent);
    outline-offset: 1px;
  }

  .inlay-settings-option input {
    margin: 0;
    accent-color: var(--ui-accent);
  }

  .inlay-settings-accent {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: 0.75rem;
  }

  .inlay-settings-field {
    display: grid;
    gap: 0.25rem;
    color: var(--ui-text-secondary);
    font-size: 0.75rem;
  }

  .inlay-settings-field input[type='text'] {
    width: 9rem;
    height: 1.75rem;
    padding: 0 0.5rem;
    border: 1px solid var(--ui-stroke-secondary);
    border-radius: 0.375rem;
    background: transparent;
    color: var(--ui-text-primary);
    font: inherit;
    font-size: 0.8125rem;
  }

  .inlay-settings-field input[type='color'] {
    width: 3rem;
    height: 1.75rem;
    padding: 0;
    border: 1px solid var(--ui-stroke-secondary);
    border-radius: 0.375rem;
    background: transparent;
    cursor: pointer;
  }

  .inlay-settings-field input:focus-visible {
    outline: 2px solid var(--ui-accent);
    outline-offset: 1px;
  }

  .inlay-settings-note {
    margin: 0.5rem 0 0;
    color: var(--ui-text-secondary);
  }

  > .inlay-settings-note {
    margin: 0 0 1.25rem;
    max-width: 44rem;
  }

  .inlay-settings-note:empty {
    display: none;
  }

  .inlay-settings-problem {
    margin: 0.5rem 0 0;
    color: var(--ui-red);
  }

  .inlay-settings-reset p {
    margin: 0 0 0.5rem;
  }

  .inlay-settings-preview {
    min-width: 0;
  }

  /* The sample board has no chat around it, so it needs no gap above. */
  .inlay-settings-preview > .inlay.inlay.inlay {
    margin-top: 0;
  }
}

/* A line on the sample board that shows the accent, for boards whose blocks do not use it. */
.inlay.inlay.inlay .inlay-sample-accent {
  display: flex;
  align-items: center;
  gap: var(--inlay-space-2);
  color: var(--inlay-ink-soft);
  font-size: var(--inlay-size-small);
}

.inlay.inlay.inlay .inlay-sample-accent-mark {
  width: var(--inlay-space-5);
  height: var(--inlay-space-3);
  border-radius: var(--inlay-corner-small);
  background: var(--inlay-accent);
}
`;var Mu=`/* The blocks a reader answers: actions, choice and form. Native controls, styled with the theme's variables. */
.inlay.inlay.inlay {
  .inlay-answer {
    display: grid;
    gap: var(--inlay-space-3);
    min-width: 0;
    margin: 0;
  }

  /* The line under the controls takes no room while it has nothing to say. */
  .inlay-answer > .inlay-note:empty {
    display: none;
  }

  .inlay-answer-question {
    padding: 0;
    font-weight: var(--inlay-weight-strong);
    overflow-wrap: anywhere;
  }

  .inlay-answer-row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--inlay-space-2);
    min-width: 0;
  }

  .inlay-answer-set {
    display: grid;
    gap: var(--inlay-space-2);
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }

  .inlay-answer-set > legend {
    margin-bottom: var(--inlay-space-2);
  }

  .inlay-button {
    appearance: none;
    max-width: 100%;
    margin: 0;
    padding: var(--inlay-space-2) var(--inlay-space-3);
    border: var(--inlay-border-width) solid var(--inlay-line-strong);
    border-radius: var(--inlay-corner-small);
    background: var(--inlay-surface);
    color: var(--inlay-ink);
    font: inherit;
    font-weight: var(--inlay-weight-strong);
    letter-spacing: inherit;
    overflow-wrap: anywhere;
    cursor: pointer;
    transition:
      background-color var(--inlay-motion),
      border-color var(--inlay-motion);
  }

  .inlay-button:hover:not(:disabled) {
    border-color: var(--inlay-accent);
    background: var(--inlay-hover);
  }

  .inlay-button[data-kind='send'] {
    border-color: var(--inlay-accent);
  }

  .inlay-button:disabled {
    color: var(--inlay-ink-soft);
    cursor: default;
  }

  /* The chosen button keeps its full ink and a thicker edge, so it is told apart without color. */
  .inlay-button[aria-pressed='true'] {
    border-width: calc(var(--inlay-border-width) * 2);
    border-color: var(--inlay-accent);
    background: var(--inlay-surface-soft);
    color: var(--inlay-ink);
  }

  .inlay-option {
    display: flex;
    align-items: flex-start;
    gap: var(--inlay-space-2);
    min-width: 0;
    overflow-wrap: anywhere;
    cursor: pointer;
  }

  .inlay-option > input {
    flex: none;
    height: 1lh;
    margin: 0;
    accent-color: var(--inlay-accent);
  }

  .inlay-answer-set:disabled .inlay-option {
    cursor: default;
  }

  .inlay-field {
    display: grid;
    gap: var(--inlay-space-1);
    min-width: 0;
  }

  .inlay-field-label {
    overflow-wrap: anywhere;
  }

  .inlay-input {
    width: 100%;
    max-width: 24rem;
    min-width: 0;
    margin: 0;
    padding: var(--inlay-space-2);
    border: var(--inlay-border-width) solid var(--inlay-line-strong);
    border-radius: var(--inlay-corner-small);
    background: var(--inlay-surface);
    color: var(--inlay-ink);
    font: inherit;
    letter-spacing: inherit;
  }

  .inlay-input:disabled {
    background: var(--inlay-surface-soft);
    color: var(--inlay-ink-soft);
  }

  .inlay-input[aria-invalid='true'] {
    border-color: var(--inlay-bad);
  }

  .inlay-field-problem,
  .inlay-answer-error {
    color: var(--inlay-bad);
    overflow-wrap: anywhere;
  }

  .inlay-answer-error {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--inlay-space-2) var(--inlay-space-3);
  }

  .inlay-button:focus-visible,
  .inlay-input:focus-visible,
  .inlay-option > input:focus-visible {
    outline: calc(var(--inlay-border-width) * 2) solid var(--inlay-focus);
    outline-offset: var(--inlay-space-1);
  }
}
`;var Lu=`.inlay.inlay.inlay {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  margin: var(--inlay-space-3) 0;
  border: var(--inlay-border-width) solid var(--inlay-line-strong);
  border-radius: var(--inlay-corner);
  background: var(--inlay-surface);
  box-shadow: var(--inlay-shadow);
  color: var(--inlay-ink);
  /* An unset font or spacing variable falls back to what the Hermes chat uses. */
  font-family: var(--inlay-font-text, inherit);
  font-size: var(--inlay-size-body);
  letter-spacing: var(--inlay-tracking, inherit);
  line-height: 1.45;
  container: inlay / inline-size;

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  .inlay-heading {
    padding: var(--inlay-space-4) var(--inlay-space-4) 0;
    font-family: var(--inlay-font-heading, inherit);
    font-size: var(--inlay-size-title);
    font-weight: var(--inlay-heading-weight);
    text-transform: var(--inlay-heading-case);
    overflow-wrap: anywhere;
  }

  .inlay-block {
    min-width: 0;
    padding: var(--inlay-space-4);
  }

  .inlay-block + .inlay-block {
    border-top: var(--inlay-border-width) solid var(--inlay-line);
  }

  .inlay-slot {
    display: grid;
    gap: var(--inlay-space-4);
    min-width: 0;
  }

  .inlay-slot > .inlay-block {
    padding: 0;
  }

  .inlay-slot > .inlay-block + .inlay-block {
    border-top: 0;
  }

  .inlay-title {
    margin-bottom: var(--inlay-space-3);
    font-family: var(--inlay-font-heading, inherit);
    font-weight: var(--inlay-heading-weight);
    text-transform: var(--inlay-heading-case);
    overflow-wrap: anywhere;
  }

  .inlay-note {
    color: var(--inlay-ink-soft);
    overflow-wrap: anywhere;
  }

  .inlay-problem {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--inlay-space-2) var(--inlay-space-3);
  }

  .inlay-problem-text {
    flex: 1 1 12rem;
    min-width: 0;
  }

  .inlay-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .inlay-loading {
    display: grid;
    gap: var(--inlay-space-2);
  }

  .inlay-loading[data-shape='metrics'] {
    grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr));
    gap: var(--inlay-space-4);
  }

  .inlay-loading[data-shape='metrics'] > * {
    height: 3.25rem;
  }

  .inlay-loading[data-shape='table'] > * {
    height: 1.25rem;
  }

  .inlay-loading[data-shape='chart'] > * {
    height: 12rem;
  }

  .inlay-loading[data-shape='container'] > * {
    height: 8rem;
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation: none !important;
      transition: none !important;
    }
  }
}
`;var Fu=`/* The reader's spacing choice, from the settings page. Regular sets nothing and keeps the default
   scale in tokens.css. A theme never sets the scale, so the choice works the same in every theme. */
.inlay.inlay.inlay[data-inlay-spacing='compact'] {
  --inlay-space-scale: 0.75;
}

.inlay.inlay.inlay[data-inlay-spacing='roomy'] {
  --inlay-space-scale: 1.25;
}
`;var ju=`:root:root .inlay.inlay.inlay[data-inlay-theme='classic-corporate'] {
  --inlay-accent: oklch(0.6513 0.1606 244.9955);
  --inlay-bad: oklch(0.6188 0.2376 25.7658);
  --inlay-corner: 1.3rem;
  --inlay-corner-small: 0.52rem;
  --inlay-focus: var(--inlay-accent);
  --inlay-font-heading: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --inlay-font-number: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  --inlay-font-text: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --inlay-good: oklch(0.61 0.15 150);
  --inlay-hover: oklch(0.9392 0.0166 250.8453);
  --inlay-ink: oklch(0.1884 0.0128 248.5103);
  --inlay-ink-soft: oklch(0.1884 0.0128 248.5103);
  --inlay-line: oklch(0.9317 0.0118 231.6594);
  --inlay-line-strong: oklch(0.9317 0.0118 231.6594);
  --inlay-series-1: oklch(0.6513 0.1606 244.9955);
  --inlay-series-2: oklch(0.6297 0.1554 160.3454);
  --inlay-series-3: oklch(0.6554 0.1600 82.5337);
  --inlay-series-4: oklch(0.6304 0.1822 151.7125);
  --inlay-series-5: oklch(0.5919 0.2186 10.5826);
  --inlay-series-6: oklch(0.35 0.17 300);
  --inlay-series-7: oklch(0.35 0.17 135);
  --inlay-series-8: oklch(0.35 0.17 30);
  --inlay-shadow: 0px 2px 0px 0px hsl(202.8169 89.1213% 53.1373% / 0.00), 0px 1px 2px -1px hsl(202.8169 89.1213% 53.1373% / 0.00);
  --inlay-surface: oklch(0.9784 0.0011 197.1387);
  --inlay-surface-soft: color-mix(in srgb, var(--inlay-ink) 4%, transparent);
  --inlay-warn: oklch(0.63 0.14 75);
}

:root:root[data-hermes-mode='dark'] .inlay.inlay.inlay[data-inlay-theme='classic-corporate'] {
  --inlay-accent: oklch(0.6692 0.1607 245.0110);
  --inlay-good: oklch(0.70 0.15 150);
  --inlay-hover: oklch(0.1928 0.0331 242.5459);
  --inlay-ink: oklch(0.8853 0 0);
  --inlay-ink-soft: oklch(0.5997 0.0078 247.9662);
  --inlay-line: oklch(0.2674 0.0047 248.0045);
  --inlay-line-strong: oklch(0.2674 0.0047 248.0045);
  --inlay-series-1: oklch(0.6723 0.1606 244.9955);
  --inlay-series-2: oklch(0.6907 0.1554 160.3454);
  --inlay-series-3: oklch(0.8214 0.1600 82.5337);
  --inlay-series-4: oklch(0.7064 0.1822 151.7125);
  --inlay-series-6: oklch(0.85 0.17 330);
  --inlay-series-7: oklch(0.90 0.17 195);
  --inlay-series-8: oklch(0.55 0.17 90);
  --inlay-surface: oklch(0.2097 0.0080 274.5332);
  --inlay-warn: oklch(0.70 0.14 75);
}

@media (prefers-color-scheme: dark) {
  :root:root:not([data-hermes-mode]) .inlay.inlay.inlay[data-inlay-theme='classic-corporate'] {
    --inlay-accent: oklch(0.6692 0.1607 245.0110);
    --inlay-good: oklch(0.70 0.15 150);
    --inlay-hover: oklch(0.1928 0.0331 242.5459);
    --inlay-ink: oklch(0.8853 0 0);
    --inlay-ink-soft: oklch(0.5997 0.0078 247.9662);
    --inlay-line: oklch(0.2674 0.0047 248.0045);
    --inlay-line-strong: oklch(0.2674 0.0047 248.0045);
    --inlay-series-1: oklch(0.6723 0.1606 244.9955);
    --inlay-series-2: oklch(0.6907 0.1554 160.3454);
    --inlay-series-3: oklch(0.8214 0.1600 82.5337);
    --inlay-series-4: oklch(0.7064 0.1822 151.7125);
    --inlay-series-6: oklch(0.85 0.17 330);
    --inlay-series-7: oklch(0.90 0.17 195);
    --inlay-series-8: oklch(0.55 0.17 90);
    --inlay-surface: oklch(0.2097 0.0080 274.5332);
    --inlay-warn: oklch(0.70 0.14 75);
  }
}
`;var Bu=`:root:root .inlay.inlay.inlay[data-inlay-theme='claymorphism'] {
  --inlay-accent: oklch(0.5854 0.2041 277.1173);
  --inlay-bad: oklch(0.6368 0.2078 25.3313);
  --inlay-corner: 1.25rem;
  --inlay-corner-small: 0.5rem;
  --inlay-focus: var(--inlay-accent);
  --inlay-font-heading: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --inlay-font-number: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  --inlay-font-text: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --inlay-good: oklch(0.60 0.15 150);
  --inlay-hover: oklch(0.9376 0.0260 321.9388);
  --inlay-ink: oklch(0.2795 0.0368 260.0310);
  --inlay-ink-soft: oklch(0.5450 0.0234 264.3637);
  --inlay-line: oklch(0.8687 0.0043 56.3660);
  --inlay-line-strong: oklch(0.8687 0.0043 56.3660);
  --inlay-series-1: oklch(0.5854 0.2041 277.1173);
  --inlay-series-2: oklch(0.5106 0.2301 276.9656);
  --inlay-series-3: oklch(0.4568 0.2146 277.0229);
  --inlay-series-4: oklch(0.3984 0.1773 277.3662);
  --inlay-series-5: oklch(0.3588 0.1354 278.6973);
  --inlay-series-6: oklch(0.60 0.17 135);
  --inlay-series-7: oklch(0.65 0.17 15);
  --inlay-series-8: oklch(0.40 0.17 30);
  --inlay-shadow: 2px 2px 10px 4px hsl(240 4% 60% / 0.18), 2px 1px 2px 3px hsl(240 4% 60% / 0.18);
  --inlay-surface: oklch(0.9699 0.0013 106.4238);
  --inlay-surface-soft: color-mix(in srgb, var(--inlay-ink) 4%, transparent);
  --inlay-warn: oklch(0.62 0.14 75);
}

:root:root[data-hermes-mode='dark'] .inlay.inlay.inlay[data-inlay-theme='claymorphism'] {
  --inlay-accent: oklch(0.6801 0.1583 276.9349);
  --inlay-good: oklch(0.70 0.15 150);
  --inlay-hover: oklch(0.3896 0.0074 59.4734);
  --inlay-ink: oklch(0.9288 0.0126 255.5078);
  --inlay-ink-soft: oklch(0.7137 0.0192 261.3246);
  --inlay-line: oklch(0.3359 0.0077 59.4197);
  --inlay-line-strong: oklch(0.3359 0.0077 59.4197);
  --inlay-series-1: oklch(0.6801 0.1583 276.9349);
  --inlay-series-2: oklch(0.5854 0.2041 277.1173);
  --inlay-series-3: oklch(0.5696 0.2301 276.9656);
  --inlay-series-4: oklch(0.5668 0.2146 277.0229);
  --inlay-series-5: oklch(0.5614 0.1773 277.3662);
  --inlay-series-6: oklch(0.90 0.17 105);
  --inlay-series-7: oklch(0.60 0.17 135);
  --inlay-series-8: oklch(0.65 0.17 30);
  --inlay-shadow: 2px 2px 10px 4px hsl(0 0% 0% / 0.18), 2px 1px 2px 3px hsl(0 0% 0% / 0.18);
  --inlay-surface: oklch(0.2801 0.0080 59.3379);
  --inlay-warn: oklch(0.70 0.14 75);
}

@media (prefers-color-scheme: dark) {
  :root:root:not([data-hermes-mode]) .inlay.inlay.inlay[data-inlay-theme='claymorphism'] {
    --inlay-accent: oklch(0.6801 0.1583 276.9349);
    --inlay-good: oklch(0.70 0.15 150);
    --inlay-hover: oklch(0.3896 0.0074 59.4734);
    --inlay-ink: oklch(0.9288 0.0126 255.5078);
    --inlay-ink-soft: oklch(0.7137 0.0192 261.3246);
    --inlay-line: oklch(0.3359 0.0077 59.4197);
    --inlay-line-strong: oklch(0.3359 0.0077 59.4197);
    --inlay-series-1: oklch(0.6801 0.1583 276.9349);
    --inlay-series-2: oklch(0.5854 0.2041 277.1173);
    --inlay-series-3: oklch(0.5696 0.2301 276.9656);
    --inlay-series-4: oklch(0.5668 0.2146 277.0229);
    --inlay-series-5: oklch(0.5614 0.1773 277.3662);
    --inlay-series-6: oklch(0.90 0.17 105);
    --inlay-series-7: oklch(0.60 0.17 135);
    --inlay-series-8: oklch(0.65 0.17 30);
    --inlay-shadow: 2px 2px 10px 4px hsl(0 0% 0% / 0.18), 2px 1px 2px 3px hsl(0 0% 0% / 0.18);
    --inlay-surface: oklch(0.2801 0.0080 59.3379);
    --inlay-warn: oklch(0.70 0.14 75);
  }
}
`;var Uu=`:root:root .inlay.inlay.inlay[data-inlay-theme='dark-matter'] {
  --inlay-accent: oklch(0.6716 0.1368 48.5130);
  --inlay-bad: oklch(0.6368 0.2078 25.3313);
  --inlay-corner: 0.75rem;
  --inlay-corner-small: 0.3rem;
  --inlay-focus: var(--inlay-accent);
  --inlay-font-heading: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  --inlay-font-number: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  --inlay-font-text: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  --inlay-good: oklch(0.62 0.15 150);
  --inlay-hover: oklch(0.9491 0 0);
  --inlay-ink: oklch(0.2101 0.0318 264.6645);
  --inlay-ink-soft: oklch(0.5510 0.0234 264.3637);
  --inlay-line: oklch(0.9276 0.0058 264.5313);
  --inlay-line-strong: oklch(0.9276 0.0058 264.5313);
  --inlay-series-1: oklch(0.5940 0.0443 196.0233);
  --inlay-series-2: oklch(0.6804 0.1337 49.9802);
  --inlay-series-3: oklch(0.6731 0.0864 68.5474);
  --inlay-series-4: oklch(0.6268 0 0);
  --inlay-series-5: oklch(0.6680 0 0);
  --inlay-series-6: oklch(0.35 0.13 15);
  --inlay-series-7: oklch(0.40 0.13 255);
  --inlay-series-8: oklch(0.40 0.13 135);
  --inlay-shadow: 0px 1px 4px 0px hsl(0 0% 0% / 0.05), 0px 1px 2px -1px hsl(0 0% 0% / 0.05);
  --inlay-surface: oklch(1.0000 0 0);
  --inlay-surface-soft: color-mix(in srgb, var(--inlay-ink) 4%, transparent);
  --inlay-warn: oklch(0.65 0.14 75);
}

:root:root[data-hermes-mode='dark'] .inlay.inlay.inlay[data-inlay-theme='dark-matter'] {
  --inlay-accent: oklch(0.7214 0.1337 49.9802);
  --inlay-bad: oklch(0.5940 0.0443 196.0233);
  --inlay-good: oklch(0.70 0.15 150);
  --inlay-hover: oklch(0.3211 0 0);
  --inlay-ink: oklch(0.8109 0 0);
  --inlay-ink-soft: oklch(0.6268 0 0);
  --inlay-line: oklch(0.2520 0 0);
  --inlay-line-strong: oklch(0.2520 0 0);
  --inlay-series-2: oklch(0.7214 0.1337 49.9802);
  --inlay-series-3: oklch(0.8721 0.0864 68.5474);
  --inlay-series-5: oklch(0.6830 0 0);
  --inlay-series-6: oklch(0.85 0.13 210);
  --inlay-series-7: oklch(0.80 0.13 330);
  --inlay-series-8: oklch(0.55 0.13 0);
  --inlay-surface: oklch(0.1822 0 0);
  --inlay-warn: oklch(0.70 0.14 75);
}

@media (prefers-color-scheme: dark) {
  :root:root:not([data-hermes-mode]) .inlay.inlay.inlay[data-inlay-theme='dark-matter'] {
    --inlay-accent: oklch(0.7214 0.1337 49.9802);
    --inlay-bad: oklch(0.5940 0.0443 196.0233);
    --inlay-good: oklch(0.70 0.15 150);
    --inlay-hover: oklch(0.3211 0 0);
    --inlay-ink: oklch(0.8109 0 0);
    --inlay-ink-soft: oklch(0.6268 0 0);
    --inlay-line: oklch(0.2520 0 0);
    --inlay-line-strong: oklch(0.2520 0 0);
    --inlay-series-2: oklch(0.7214 0.1337 49.9802);
    --inlay-series-3: oklch(0.8721 0.0864 68.5474);
    --inlay-series-5: oklch(0.6830 0 0);
    --inlay-series-6: oklch(0.85 0.13 210);
    --inlay-series-7: oklch(0.80 0.13 330);
    --inlay-series-8: oklch(0.55 0.13 0);
    --inlay-surface: oklch(0.1822 0 0);
    --inlay-warn: oklch(0.70 0.14 75);
  }
}
`;var Ku=`:root:root .inlay.inlay.inlay[data-inlay-theme='deep-tech'] {
  --inlay-accent: oklch(0.6478 0.1302 160.9080);
  --inlay-bad: oklch(0.5523 0.1927 32.7272);
  --inlay-corner: 0.5rem;
  --inlay-corner-small: 0.2rem;
  --inlay-focus: var(--inlay-accent);
  --inlay-font-heading: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --inlay-font-number: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  --inlay-font-text: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --inlay-good: oklch(0.62 0.15 150);
  --inlay-hover: oklch(0.9461 0 0);
  --inlay-ink: oklch(0.2046 0 0);
  --inlay-ink-soft: oklch(0.2435 0 0);
  --inlay-line: oklch(0.9037 0 0);
  --inlay-line-strong: oklch(0.9037 0 0);
  --inlay-series-1: oklch(0.6478 0.1302 160.9080);
  --inlay-series-2: oklch(0.6231 0.1880 259.8145);
  --inlay-series-3: oklch(0.6056 0.2189 292.7172);
  --inlay-series-4: oklch(0.6696 0.1647 70.0804);
  --inlay-series-5: oklch(0.6409 0.1491 162.4796);
  --inlay-series-6: oklch(0.35 0.17 60);
  --inlay-series-7: oklch(0.35 0.17 270);
  --inlay-series-8: oklch(0.40 0.17 150);
  --inlay-shadow: 0px 1px 3px 0px hsl(0 0% 0% / 0.17), 0px 1px 2px -1px hsl(0 0% 0% / 0.17);
  --inlay-surface: oklch(0.9911 0 0);
  --inlay-surface-soft: color-mix(in srgb, var(--inlay-ink) 4%, transparent);
  --inlay-warn: oklch(0.64 0.14 75);
}

:root:root[data-hermes-mode='dark'] .inlay.inlay.inlay[data-inlay-theme='deep-tech'] {
  --inlay-accent: oklch(0.4905 0.1044 156.7556);
  --inlay-bad: oklch(0.5113 0.0852 29.7877);
  --inlay-good: oklch(0.70 0.15 150);
  --inlay-hover: oklch(0.3132 0 0);
  --inlay-ink: oklch(0.9288 0.0126 255.5078);
  --inlay-ink-soft: oklch(0.7122 0 0);
  --inlay-line: oklch(0.2809 0 0);
  --inlay-line-strong: oklch(0.2809 0 0);
  --inlay-series-1: oklch(0.8003 0.1821 151.7110);
  --inlay-series-2: oklch(0.7137 0.1434 254.6240);
  --inlay-series-3: oklch(0.7090 0.1592 293.5412);
  --inlay-series-4: oklch(0.8369 0.1644 84.4286);
  --inlay-series-5: oklch(0.7845 0.1325 181.9120);
  --inlay-series-6: oklch(0.55 0.17 45);
  --inlay-series-7: oklch(0.55 0.17 150);
  --inlay-series-8: oklch(0.75 0.17 15);
  --inlay-surface: oklch(0.2046 0 0);
  --inlay-warn: oklch(0.70 0.14 75);
}

@media (prefers-color-scheme: dark) {
  :root:root:not([data-hermes-mode]) .inlay.inlay.inlay[data-inlay-theme='deep-tech'] {
    --inlay-accent: oklch(0.4905 0.1044 156.7556);
    --inlay-bad: oklch(0.5113 0.0852 29.7877);
    --inlay-good: oklch(0.70 0.15 150);
    --inlay-hover: oklch(0.3132 0 0);
    --inlay-ink: oklch(0.9288 0.0126 255.5078);
    --inlay-ink-soft: oklch(0.7122 0 0);
    --inlay-line: oklch(0.2809 0 0);
    --inlay-line-strong: oklch(0.2809 0 0);
    --inlay-series-1: oklch(0.8003 0.1821 151.7110);
    --inlay-series-2: oklch(0.7137 0.1434 254.6240);
    --inlay-series-3: oklch(0.7090 0.1592 293.5412);
    --inlay-series-4: oklch(0.8369 0.1644 84.4286);
    --inlay-series-5: oklch(0.7845 0.1325 181.9120);
    --inlay-series-6: oklch(0.55 0.17 45);
    --inlay-series-7: oklch(0.55 0.17 150);
    --inlay-series-8: oklch(0.75 0.17 15);
    --inlay-surface: oklch(0.2046 0 0);
    --inlay-warn: oklch(0.70 0.14 75);
  }
}
`;var Ju=`:root:root .inlay.inlay.inlay[data-inlay-theme='graphite'] {
  --inlay-accent: oklch(0.4891 0 0);
  --inlay-bad: oklch(0.5594 0.1900 25.8625);
  --inlay-corner: 0.35rem;
  --inlay-corner-small: 0.14rem;
  --inlay-focus: var(--inlay-accent);
  --inlay-font-heading: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --inlay-font-number: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  --inlay-font-text: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --inlay-good: oklch(0.60 0.15 150);
  --inlay-hover: oklch(0.8078 0 0);
  --inlay-ink: oklch(0.3211 0 0);
  --inlay-ink-soft: oklch(0.5103 0 0);
  --inlay-line: oklch(0.8576 0 0);
  --inlay-line-strong: oklch(0.8576 0 0);
  --inlay-series-1: oklch(0.4891 0 0);
  --inlay-series-2: oklch(0.4863 0.0361 196.0278);
  --inlay-series-3: oklch(0.6474 0 0);
  --inlay-series-4: oklch(0.6476 0 0);
  --inlay-series-5: oklch(0.6478 0 0);
  --inlay-series-6: oklch(0.35 0.08 330);
  --inlay-series-7: oklch(0.35 0.08 120);
  --inlay-series-8: oklch(0.35 0.08 225);
  --inlay-shadow: 0px 2px 0px 0px hsl(0 0% 20% / 0.15), 0px 1px 2px -1px hsl(0 0% 20% / 0.15);
  --inlay-surface: oklch(0.9702 0 0);
  --inlay-surface-soft: color-mix(in srgb, var(--inlay-ink) 4%, transparent);
  --inlay-warn: oklch(0.62 0.14 75);
}

:root:root[data-hermes-mode='dark'] .inlay.inlay.inlay[data-inlay-theme='graphite'] {
  --inlay-accent: oklch(0.7058 0 0);
  --inlay-bad: oklch(0.6591 0.1530 22.1703);
  --inlay-good: oklch(0.70 0.15 150);
  --inlay-hover: oklch(0.3715 0 0);
  --inlay-ink: oklch(0.8853 0 0);
  --inlay-ink-soft: oklch(0.6219 0 0);
  --inlay-line: oklch(0.3290 0 0);
  --inlay-line-strong: oklch(0.3290 0 0);
  --inlay-series-1: oklch(0.7058 0 0);
  --inlay-series-2: oklch(0.6714 0.0339 206.3482);
  --inlay-series-3: oklch(0.5452 0 0);
  --inlay-series-4: oklch(0.5234 0 0);
  --inlay-series-5: oklch(0.5235 0 0);
  --inlay-series-6: oklch(0.90 0.08 135);
  --inlay-series-7: oklch(0.85 0.08 315);
  --inlay-series-8: oklch(0.80 0.08 60);
  --inlay-surface: oklch(0.2435 0 0);
  --inlay-warn: oklch(0.70 0.14 75);
}

@media (prefers-color-scheme: dark) {
  :root:root:not([data-hermes-mode]) .inlay.inlay.inlay[data-inlay-theme='graphite'] {
    --inlay-accent: oklch(0.7058 0 0);
    --inlay-bad: oklch(0.6591 0.1530 22.1703);
    --inlay-good: oklch(0.70 0.15 150);
    --inlay-hover: oklch(0.3715 0 0);
    --inlay-ink: oklch(0.8853 0 0);
    --inlay-ink-soft: oklch(0.6219 0 0);
    --inlay-line: oklch(0.3290 0 0);
    --inlay-line-strong: oklch(0.3290 0 0);
    --inlay-series-1: oklch(0.7058 0 0);
    --inlay-series-2: oklch(0.6714 0.0339 206.3482);
    --inlay-series-3: oklch(0.5452 0 0);
    --inlay-series-4: oklch(0.5234 0 0);
    --inlay-series-5: oklch(0.5235 0 0);
    --inlay-series-6: oklch(0.90 0.08 135);
    --inlay-series-7: oklch(0.85 0.08 315);
    --inlay-series-8: oklch(0.80 0.08 60);
    --inlay-surface: oklch(0.2435 0 0);
    --inlay-warn: oklch(0.70 0.14 75);
  }
}
`;var Hu=`:root:root .inlay.inlay.inlay[data-inlay-theme='lavender'] {
  --inlay-accent: oklch(0.5547 0.2253 284.0156);
  --inlay-bad: oklch(0.5505 0.2155 27.8095);
  --inlay-corner: 0.35rem;
  --inlay-corner-small: 0.14rem;
  --inlay-focus: var(--inlay-accent);
  --inlay-font-heading: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --inlay-font-number: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  --inlay-font-text: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --inlay-good: oklch(0.62 0.15 150);
  --inlay-hover: oklch(0.7970 0.1376 203.3822);
  --inlay-ink: oklch(0.4355 0.0494 301.3250);
  --inlay-ink-soft: oklch(0.5471 0.0394 301.0837);
  --inlay-line: oklch(0.8083 0.0200 293.1982);
  --inlay-line-strong: oklch(0.8083 0.0200 293.1982);
  --inlay-series-1: oklch(0.5547 0.2253 284.0156);
  --inlay-series-2: oklch(0.6440 0.1376 203.3822);
  --inlay-series-3: oklch(0.6250 0.1683 154.4448);
  --inlay-series-4: oklch(0.6830 0.1939 56.4293);
  --inlay-series-5: oklch(0.6781 0.0993 47.0967);
  --inlay-series-6: oklch(0.35 0.17 90);
  --inlay-series-7: oklch(0.35 0.17 255);
  --inlay-series-8: oklch(0.50 0.17 0);
  --inlay-shadow: 0px 4px 6px 0px hsl(240 30% 25% / 0.12), 0px 1px 2px -1px hsl(240 30% 25% / 0.12);
  --inlay-surface: oklch(1.0000 0 0);
  --inlay-surface-soft: color-mix(in srgb, var(--inlay-ink) 4%, transparent);
  --inlay-warn: oklch(0.65 0.14 75);
}

:root:root[data-hermes-mode='dark'] .inlay.inlay.inlay[data-inlay-theme='lavender'] {
  --inlay-accent: oklch(0.7871 0.1068 291.7693);
  --inlay-bad: oklch(0.7556 0.1297 10.7642);
  --inlay-good: oklch(0.70 0.15 150);
  --inlay-hover: oklch(0.4677 0.0791 178.2545);
  --inlay-ink: oklch(0.8787 0.0490 294.2767);
  --inlay-ink-soft: oklch(0.7510 0.0455 295.9320);
  --inlay-line: oklch(0.3240 0.0367 303.9784);
  --inlay-line-strong: oklch(0.3240 0.0367 303.9784);
  --inlay-series-1: oklch(0.7871 0.1068 291.7693);
  --inlay-series-2: oklch(0.8467 0.0791 178.2545);
  --inlay-series-3: oklch(0.8577 0.1037 156.7153);
  --inlay-series-4: oklch(0.8237 0.0964 66.6294);
  --inlay-series-5: oklch(0.9226 0.0274 52.4919);
  --inlay-series-6: oklch(0.55 0.12 135);
  --inlay-series-7: oklch(0.55 0.12 300);
  --inlay-series-8: oklch(0.65 0.12 30);
  --inlay-surface: oklch(0.2429 0.0350 305.9110);
  --inlay-warn: oklch(0.70 0.14 75);
}

@media (prefers-color-scheme: dark) {
  :root:root:not([data-hermes-mode]) .inlay.inlay.inlay[data-inlay-theme='lavender'] {
    --inlay-accent: oklch(0.7871 0.1068 291.7693);
    --inlay-bad: oklch(0.7556 0.1297 10.7642);
    --inlay-good: oklch(0.70 0.15 150);
    --inlay-hover: oklch(0.4677 0.0791 178.2545);
    --inlay-ink: oklch(0.8787 0.0490 294.2767);
    --inlay-ink-soft: oklch(0.7510 0.0455 295.9320);
    --inlay-line: oklch(0.3240 0.0367 303.9784);
    --inlay-line-strong: oklch(0.3240 0.0367 303.9784);
    --inlay-series-1: oklch(0.7871 0.1068 291.7693);
    --inlay-series-2: oklch(0.8467 0.0791 178.2545);
    --inlay-series-3: oklch(0.8577 0.1037 156.7153);
    --inlay-series-4: oklch(0.8237 0.0964 66.6294);
    --inlay-series-5: oklch(0.9226 0.0274 52.4919);
    --inlay-series-6: oklch(0.55 0.12 135);
    --inlay-series-7: oklch(0.55 0.12 300);
    --inlay-series-8: oklch(0.65 0.12 30);
    --inlay-surface: oklch(0.2429 0.0350 305.9110);
    --inlay-warn: oklch(0.70 0.14 75);
  }
}
`;var Vu=`:root:root .inlay.inlay.inlay[data-inlay-theme='mono'] {
  --inlay-accent: oklch(0.5555 0 0);
  --inlay-bad: oklch(0.5830 0.2387 28.4765);
  --inlay-corner: 0rem;
  --inlay-corner-small: 0rem;
  --inlay-focus: var(--inlay-accent);
  --inlay-font-heading: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  --inlay-font-number: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  --inlay-font-text: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  --inlay-good: oklch(0.62 0.15 150);
  --inlay-hover: oklch(0.9702 0 0);
  --inlay-ink: oklch(0.1448 0 0);
  --inlay-ink-soft: oklch(0.5486 0 0);
  --inlay-line: oklch(0.9219 0 0);
  --inlay-line-strong: oklch(0.9219 0 0);
  --inlay-series-1: oklch(0.5555 0 0);
  --inlay-series-2: oklch(0.5555 0 0);
  --inlay-series-3: oklch(0.5555 0 0);
  --inlay-series-4: oklch(0.5555 0 0);
  --inlay-series-5: oklch(0.5555 0 0);
  --inlay-series-6: oklch(0.35 0.00 0);
  --inlay-series-7: oklch(0.45 0.00 0);
  --inlay-series-8: oklch(0.65 0.00 0);
  --inlay-shadow: 0px 1px 0px 0px hsl(0 0% 0% / 0.00), 0px 1px 2px -1px hsl(0 0% 0% / 0.00);
  --inlay-surface: oklch(1.0000 0 0);
  --inlay-surface-soft: color-mix(in srgb, var(--inlay-ink) 4%, transparent);
  --inlay-warn: oklch(0.65 0.14 75);
}

:root:root[data-hermes-mode='dark'] .inlay.inlay.inlay[data-inlay-theme='mono'] {
  --inlay-bad: oklch(0.7022 0.1892 22.2279);
  --inlay-good: oklch(0.70 0.15 150);
  --inlay-hover: oklch(0.3715 0 0);
  --inlay-ink: oklch(0.9851 0 0);
  --inlay-ink-soft: oklch(0.7090 0 0);
  --inlay-line: oklch(0.3407 0 0);
  --inlay-line-strong: oklch(0.3407 0 0);
  --inlay-series-6: oklch(0.90 0.00 0);
  --inlay-series-7: oklch(0.75 0.00 0);
  --inlay-surface: oklch(0.2134 0 0);
  --inlay-warn: oklch(0.70 0.14 75);
}

@media (prefers-color-scheme: dark) {
  :root:root:not([data-hermes-mode]) .inlay.inlay.inlay[data-inlay-theme='mono'] {
    --inlay-bad: oklch(0.7022 0.1892 22.2279);
    --inlay-good: oklch(0.70 0.15 150);
    --inlay-hover: oklch(0.3715 0 0);
    --inlay-ink: oklch(0.9851 0 0);
    --inlay-ink-soft: oklch(0.7090 0 0);
    --inlay-line: oklch(0.3407 0 0);
    --inlay-line-strong: oklch(0.3407 0 0);
    --inlay-series-6: oklch(0.90 0.00 0);
    --inlay-series-7: oklch(0.75 0.00 0);
    --inlay-surface: oklch(0.2134 0 0);
    --inlay-warn: oklch(0.70 0.14 75);
  }
}
`;var Wu=`:root:root .inlay.inlay.inlay[data-inlay-theme='mono-bold'] {
  --inlay-accent: oklch(0 0 0);
  --inlay-bad: oklch(0.6300 0.1900 23.0300);
  --inlay-corner: 0.5rem;
  --inlay-corner-small: 0.2rem;
  --inlay-focus: var(--inlay-accent);
  --inlay-font-heading: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --inlay-font-number: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  --inlay-font-text: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --inlay-good: oklch(0.62 0.15 150);
  --inlay-hover: oklch(0.9400 0 0);
  --inlay-ink: oklch(0 0 0);
  --inlay-ink-soft: oklch(0.4400 0 0);
  --inlay-line: oklch(0.9200 0 0);
  --inlay-line-strong: oklch(0.9200 0 0);
  --inlay-series-1: oklch(0.6750 0.1700 75.3500);
  --inlay-series-2: oklch(0.5500 0.2200 264.5300);
  --inlay-series-3: oklch(0.6680 0 0);
  --inlay-series-4: oklch(0.6680 0 0);
  --inlay-series-5: oklch(0.5600 0 0);
  --inlay-series-6: oklch(0.35 0.17 315);
  --inlay-series-7: oklch(0.35 0.17 135);
  --inlay-series-8: oklch(0.40 0.17 30);
  --inlay-shadow: 0px 1px 2px 0px hsl(0 0% 0% / 0.18), 0px 1px 2px -1px hsl(0 0% 0% / 0.18);
  --inlay-surface: oklch(1 0 0);
  --inlay-surface-soft: color-mix(in srgb, var(--inlay-ink) 4%, transparent);
  --inlay-warn: oklch(0.65 0.14 75);
}

:root:root[data-hermes-mode='dark'] .inlay.inlay.inlay[data-inlay-theme='mono-bold'] {
  --inlay-accent: oklch(1 0 0);
  --inlay-bad: oklch(0.6900 0.2000 23.9100);
  --inlay-good: oklch(0.70 0.15 150);
  --inlay-hover: oklch(0.3200 0 0);
  --inlay-ink: oklch(1 0 0);
  --inlay-ink-soft: oklch(0.7200 0 0);
  --inlay-line: oklch(0.2600 0 0);
  --inlay-line-strong: oklch(0.2600 0 0);
  --inlay-series-1: oklch(0.8100 0.1700 75.3500);
  --inlay-series-2: oklch(0.5800 0.2100 260.8400);
  --inlay-series-3: oklch(0.5600 0 0);
  --inlay-series-4: oklch(0.4770 0 0);
  --inlay-series-5: oklch(0.9200 0 0);
  --inlay-series-6: oklch(0.75 0.17 330);
  --inlay-series-7: oklch(0.75 0.17 165);
  --inlay-series-8: oklch(0.65 0.17 30);
  --inlay-surface: oklch(0.1400 0 0);
  --inlay-warn: oklch(0.70 0.14 75);
}

@media (prefers-color-scheme: dark) {
  :root:root:not([data-hermes-mode]) .inlay.inlay.inlay[data-inlay-theme='mono-bold'] {
    --inlay-accent: oklch(1 0 0);
    --inlay-bad: oklch(0.6900 0.2000 23.9100);
    --inlay-good: oklch(0.70 0.15 150);
    --inlay-hover: oklch(0.3200 0 0);
    --inlay-ink: oklch(1 0 0);
    --inlay-ink-soft: oklch(0.7200 0 0);
    --inlay-line: oklch(0.2600 0 0);
    --inlay-line-strong: oklch(0.2600 0 0);
    --inlay-series-1: oklch(0.8100 0.1700 75.3500);
    --inlay-series-2: oklch(0.5800 0.2100 260.8400);
    --inlay-series-3: oklch(0.5600 0 0);
    --inlay-series-4: oklch(0.4770 0 0);
    --inlay-series-5: oklch(0.9200 0 0);
    --inlay-series-6: oklch(0.75 0.17 330);
    --inlay-series-7: oklch(0.75 0.17 165);
    --inlay-series-8: oklch(0.65 0.17 30);
    --inlay-surface: oklch(0.1400 0 0);
    --inlay-warn: oklch(0.70 0.14 75);
  }
}
`;var Gu=`:root:root .inlay.inlay.inlay[data-inlay-theme='northern-lights'] {
  --inlay-accent: oklch(0.6487 0.1538 150.3071);
  --inlay-bad: oklch(0.6368 0.2078 25.3313);
  --inlay-corner: 0.5rem;
  --inlay-corner-small: 0.2rem;
  --inlay-focus: var(--inlay-accent);
  --inlay-font-heading: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --inlay-font-number: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  --inlay-font-text: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --inlay-good: oklch(0.62 0.15 150);
  --inlay-hover: oklch(0.8269 0.1080 211.9627);
  --inlay-ink: oklch(0.3211 0 0);
  --inlay-ink-soft: oklch(0.5382 0 0);
  --inlay-line: oklch(0.8699 0 0);
  --inlay-line-strong: oklch(0.8699 0 0);
  --inlay-series-1: oklch(0.6487 0.1538 150.3071);
  --inlay-series-2: oklch(0.6726 0.1414 261.3380);
  --inlay-series-3: oklch(0.6599 0.1080 211.9627);
  --inlay-series-4: oklch(0.5880 0.0993 245.7394);
  --inlay-series-5: oklch(0.5905 0.1608 148.2409);
  --inlay-series-6: oklch(0.35 0.16 45);
  --inlay-series-7: oklch(0.65 0.16 30);
  --inlay-series-8: oklch(0.35 0.16 270);
  --inlay-shadow: 0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 1px 2px -1px hsl(0 0% 0% / 0.10);
  --inlay-surface: oklch(1.0000 0 0);
  --inlay-surface-soft: color-mix(in srgb, var(--inlay-ink) 4%, transparent);
  --inlay-warn: oklch(0.65 0.14 75);
}

:root:root[data-hermes-mode='dark'] .inlay.inlay.inlay[data-inlay-theme='northern-lights'] {
  --inlay-good: oklch(0.70 0.15 150);
  --inlay-hover: oklch(0.5166 0.1414 261.3380);
  --inlay-ink: oklch(0.9219 0 0);
  --inlay-ink-soft: oklch(0.7155 0 0);
  --inlay-line: oklch(0.3867 0 0);
  --inlay-line-strong: oklch(0.3867 0 0);
  --inlay-series-2: oklch(0.5880 0.0993 245.7394);
  --inlay-series-3: oklch(0.6746 0.1414 261.3380);
  --inlay-series-4: oklch(0.8269 0.1080 211.9627);
  --inlay-series-6: oklch(0.75 0.16 30);
  --inlay-series-7: oklch(0.90 0.16 105);
  --inlay-series-8: oklch(0.90 0.16 315);
  --inlay-surface: oklch(0.3210 0.0078 223.6661);
  --inlay-warn: oklch(0.70 0.14 75);
}

@media (prefers-color-scheme: dark) {
  :root:root:not([data-hermes-mode]) .inlay.inlay.inlay[data-inlay-theme='northern-lights'] {
    --inlay-good: oklch(0.70 0.15 150);
    --inlay-hover: oklch(0.5166 0.1414 261.3380);
    --inlay-ink: oklch(0.9219 0 0);
    --inlay-ink-soft: oklch(0.7155 0 0);
    --inlay-line: oklch(0.3867 0 0);
    --inlay-line-strong: oklch(0.3867 0 0);
    --inlay-series-2: oklch(0.5880 0.0993 245.7394);
    --inlay-series-3: oklch(0.6746 0.1414 261.3380);
    --inlay-series-4: oklch(0.8269 0.1080 211.9627);
    --inlay-series-6: oklch(0.75 0.16 30);
    --inlay-series-7: oklch(0.90 0.16 105);
    --inlay-series-8: oklch(0.90 0.16 315);
    --inlay-surface: oklch(0.3210 0.0078 223.6661);
    --inlay-warn: oklch(0.70 0.14 75);
  }
}
`;var qu=`:root:root .inlay.inlay.inlay[data-inlay-theme='ocean-breeze'] {
  --inlay-accent: oklch(0.6467 0.1920 149.5793);
  --inlay-bad: oklch(0.6368 0.2078 25.3313);
  --inlay-corner: 0.5rem;
  --inlay-corner-small: 0.2rem;
  --inlay-focus: var(--inlay-accent);
  --inlay-font-heading: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --inlay-font-number: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  --inlay-font-text: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --inlay-good: oklch(0.62 0.15 150);
  --inlay-hover: oklch(0.9505 0.0507 163.0508);
  --inlay-ink: oklch(0.3729 0.0306 259.7328);
  --inlay-ink-soft: oklch(0.5510 0.0234 264.3637);
  --inlay-line: oklch(0.9276 0.0058 264.5313);
  --inlay-line-strong: oklch(0.9276 0.0058 264.5313);
  --inlay-series-1: oklch(0.6467 0.1920 149.5793);
  --inlay-series-2: oklch(0.6499 0.1491 162.4796);
  --inlay-series-3: oklch(0.5960 0.1274 163.2254);
  --inlay-series-4: oklch(0.5081 0.1049 165.6121);
  --inlay-series-5: oklch(0.4318 0.0865 166.9128);
  --inlay-series-6: oklch(0.65 0.17 345);
  --inlay-series-7: oklch(0.35 0.17 315);
  --inlay-series-8: oklch(0.45 0.17 30);
  --inlay-shadow: 0px 4px 8px -1px hsl(0 0% 0% / 0.10), 0px 1px 2px -2px hsl(0 0% 0% / 0.10);
  --inlay-surface: oklch(1.0000 0 0);
  --inlay-surface-soft: color-mix(in srgb, var(--inlay-ink) 4%, transparent);
  --inlay-warn: oklch(0.65 0.14 75);
}

:root:root[data-hermes-mode='dark'] .inlay.inlay.inlay[data-inlay-theme='ocean-breeze'] {
  --inlay-accent: oklch(0.7729 0.1535 163.2231);
  --inlay-good: oklch(0.70 0.15 150);
  --inlay-hover: oklch(0.3729 0.0306 259.7328);
  --inlay-ink: oklch(0.8717 0.0093 258.3382);
  --inlay-ink-soft: oklch(0.6490 0.0234 264.3637);
  --inlay-line: oklch(0.4461 0.0263 256.8018);
  --inlay-line-strong: oklch(0.4461 0.0263 256.8018);
  --inlay-series-1: oklch(0.7729 0.1535 163.2231);
  --inlay-series-2: oklch(0.7845 0.1325 181.9120);
  --inlay-series-3: oklch(0.7227 0.1920 149.5793);
  --inlay-series-4: oklch(0.6959 0.1491 162.4796);
  --inlay-series-5: oklch(0.5960 0.1274 163.2254);
  --inlay-series-6: oklch(0.70 0.17 0);
  --inlay-series-7: oklch(0.65 0.17 270);
  --inlay-series-8: oklch(0.80 0.17 75);
  --inlay-surface: oklch(0.2795 0.0368 260.0310);
  --inlay-warn: oklch(0.70 0.14 75);
}

@media (prefers-color-scheme: dark) {
  :root:root:not([data-hermes-mode]) .inlay.inlay.inlay[data-inlay-theme='ocean-breeze'] {
    --inlay-accent: oklch(0.7729 0.1535 163.2231);
    --inlay-good: oklch(0.70 0.15 150);
    --inlay-hover: oklch(0.3729 0.0306 259.7328);
    --inlay-ink: oklch(0.8717 0.0093 258.3382);
    --inlay-ink-soft: oklch(0.6490 0.0234 264.3637);
    --inlay-line: oklch(0.4461 0.0263 256.8018);
    --inlay-line-strong: oklch(0.4461 0.0263 256.8018);
    --inlay-series-1: oklch(0.7729 0.1535 163.2231);
    --inlay-series-2: oklch(0.7845 0.1325 181.9120);
    --inlay-series-3: oklch(0.7227 0.1920 149.5793);
    --inlay-series-4: oklch(0.6959 0.1491 162.4796);
    --inlay-series-5: oklch(0.5960 0.1274 163.2254);
    --inlay-series-6: oklch(0.70 0.17 0);
    --inlay-series-7: oklch(0.65 0.17 270);
    --inlay-series-8: oklch(0.80 0.17 75);
    --inlay-surface: oklch(0.2795 0.0368 260.0310);
    --inlay-warn: oklch(0.70 0.14 75);
  }
}
`;var Xu=`:root:root .inlay.inlay.inlay[data-inlay-theme='sage-garden'] {
  --inlay-accent: oklch(0.6333 0.0309 154.9039);
  --inlay-bad: oklch(0.5624 0.1743 26.1433);
  --inlay-corner: 0.35rem;
  --inlay-corner-small: 0.14rem;
  --inlay-focus: var(--inlay-accent);
  --inlay-font-heading: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --inlay-font-number: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  --inlay-font-text: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --inlay-good: oklch(0.62 0.15 150);
  --inlay-hover: oklch(0.8242 0.0221 136.6092);
  --inlay-ink: oklch(0.2417 0.0298 269.8827);
  --inlay-ink-soft: oklch(0.5510 0.0234 264.3637);
  --inlay-line: oklch(0.9251 0.0071 88.6450);
  --inlay-line-strong: oklch(0.9251 0.0071 88.6450);
  --inlay-series-1: oklch(0.6333 0.0309 154.9039);
  --inlay-series-2: oklch(0.6659 0.0489 120.9474);
  --inlay-series-3: oklch(0.6654 0.0427 136.0110);
  --inlay-series-4: oklch(0.5510 0.0234 264.3637);
  --inlay-series-5: oklch(0.6681 0.0071 88.6450);
  --inlay-series-6: oklch(0.35 0.08 120);
  --inlay-series-7: oklch(0.40 0.08 315);
  --inlay-series-8: oklch(0.45 0.08 60);
  --inlay-shadow: 0px 1px 2px 0px hsl(225 27.7778% 14.1176% / 0.04), 0px 1px 2px -1px hsl(225 27.7778% 14.1176% / 0.04);
  --inlay-surface: oklch(1.0000 0 0);
  --inlay-surface-soft: color-mix(in srgb, var(--inlay-ink) 4%, transparent);
  --inlay-warn: oklch(0.65 0.14 75);
}

:root:root[data-hermes-mode='dark'] .inlay.inlay.inlay[data-inlay-theme='sage-garden'] {
  --inlay-bad: oklch(0.6368 0.2078 25.3313);
  --inlay-good: oklch(0.70 0.15 150);
  --inlay-hover: oklch(0.3709 0.0248 153.9823);
  --inlay-ink: oklch(0.9702 0 0);
  --inlay-ink-soft: oklch(0.7058 0 0);
  --inlay-line: oklch(0.2850 0 0);
  --inlay-line-strong: oklch(0.2850 0 0);
  --inlay-series-2: oklch(0.7209 0.0489 120.9474);
  --inlay-series-3: oklch(0.6744 0.0427 136.0110);
  --inlay-series-5: oklch(0.5096 0.0289 152.3460);
  --inlay-series-6: oklch(0.90 0.08 330);
  --inlay-series-7: oklch(0.90 0.08 150);
  --inlay-series-8: oklch(0.80 0.08 255);
  --inlay-shadow: 0px 1px 2px 0px hsl(0 0% 0% / 0.04), 0px 1px 2px -1px hsl(0 0% 0% / 0.04);
  --inlay-surface: oklch(0.1822 0 0);
  --inlay-warn: oklch(0.70 0.14 75);
}

@media (prefers-color-scheme: dark) {
  :root:root:not([data-hermes-mode]) .inlay.inlay.inlay[data-inlay-theme='sage-garden'] {
    --inlay-bad: oklch(0.6368 0.2078 25.3313);
    --inlay-good: oklch(0.70 0.15 150);
    --inlay-hover: oklch(0.3709 0.0248 153.9823);
    --inlay-ink: oklch(0.9702 0 0);
    --inlay-ink-soft: oklch(0.7058 0 0);
    --inlay-line: oklch(0.2850 0 0);
    --inlay-line-strong: oklch(0.2850 0 0);
    --inlay-series-2: oklch(0.7209 0.0489 120.9474);
    --inlay-series-3: oklch(0.6744 0.0427 136.0110);
    --inlay-series-5: oklch(0.5096 0.0289 152.3460);
    --inlay-series-6: oklch(0.90 0.08 330);
    --inlay-series-7: oklch(0.90 0.08 150);
    --inlay-series-8: oklch(0.80 0.08 255);
    --inlay-shadow: 0px 1px 2px 0px hsl(0 0% 0% / 0.04), 0px 1px 2px -1px hsl(0 0% 0% / 0.04);
    --inlay-surface: oklch(0.1822 0 0);
    --inlay-warn: oklch(0.70 0.14 75);
  }
}
`;var Yu=`:root:root .inlay.inlay.inlay[data-inlay-theme='solar-dusk'] {
  --inlay-accent: oklch(0.5553 0.1455 48.9975);
  --inlay-bad: oklch(0.4437 0.1613 26.8994);
  --inlay-corner: 0.3rem;
  --inlay-corner-small: 0.12rem;
  --inlay-focus: var(--inlay-accent);
  --inlay-font-heading: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --inlay-font-number: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  --inlay-font-text: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --inlay-good: oklch(0.60 0.15 150);
  --inlay-hover: oklch(0.9000 0.0500 74.9889);
  --inlay-ink: oklch(0.3660 0.0251 49.6085);
  --inlay-ink-soft: oklch(0.5474 0.0116 58.0708);
  --inlay-line: oklch(0.8866 0.0404 89.6994);
  --inlay-line-strong: oklch(0.8866 0.0404 89.6994);
  --inlay-series-1: oklch(0.5553 0.1455 48.9975);
  --inlay-series-2: oklch(0.5534 0.0116 58.0708);
  --inlay-series-3: oklch(0.5538 0.1207 66.4416);
  --inlay-series-4: oklch(0.5534 0.0116 58.0708);
  --inlay-series-5: oklch(0.6516 0.1423 75.8340);
  --inlay-series-6: oklch(0.35 0.15 270);
  --inlay-series-7: oklch(0.35 0.15 135);
  --inlay-series-8: oklch(0.35 0.15 15);
  --inlay-shadow: 0px 2px 3px 0px hsl(28 18% 25% / 0.18), 0px 1px 2px -1px hsl(28 18% 25% / 0.18);
  --inlay-surface: oklch(0.9686 0.0091 78.2818);
  --inlay-surface-soft: color-mix(in srgb, var(--inlay-ink) 4%, transparent);
  --inlay-warn: oklch(0.62 0.14 75);
}

:root:root[data-hermes-mode='dark'] .inlay.inlay.inlay[data-inlay-theme='solar-dusk'] {
  --inlay-accent: oklch(0.7049 0.1867 47.6044);
  --inlay-bad: oklch(0.5771 0.2152 27.3250);
  --inlay-good: oklch(0.70 0.15 150);
  --inlay-hover: oklch(0.3598 0.0497 229.3202);
  --inlay-ink: oklch(0.9699 0.0013 106.4238);
  --inlay-ink-soft: oklch(0.7161 0.0091 56.2590);
  --inlay-line: oklch(0.3741 0.0087 67.5582);
  --inlay-line-strong: oklch(0.3741 0.0087 67.5582);
  --inlay-series-1: oklch(0.7049 0.1867 47.6044);
  --inlay-series-2: oklch(0.6847 0.1479 237.3225);
  --inlay-series-3: oklch(0.7952 0.1617 86.0468);
  --inlay-series-4: oklch(0.7161 0.0091 56.2590);
  --inlay-series-5: oklch(0.5534 0.0116 58.0708);
  --inlay-series-6: oklch(0.90 0.17 195);
  --inlay-series-7: oklch(0.85 0.17 330);
  --inlay-series-8: oklch(0.65 0.17 315);
  --inlay-shadow: 0px 2px 3px 0px hsl(0 0% 5% / 0.18), 0px 1px 2px -1px hsl(0 0% 5% / 0.18);
  --inlay-surface: oklch(0.2685 0.0063 34.2976);
  --inlay-warn: oklch(0.70 0.14 75);
}

@media (prefers-color-scheme: dark) {
  :root:root:not([data-hermes-mode]) .inlay.inlay.inlay[data-inlay-theme='solar-dusk'] {
    --inlay-accent: oklch(0.7049 0.1867 47.6044);
    --inlay-bad: oklch(0.5771 0.2152 27.3250);
    --inlay-good: oklch(0.70 0.15 150);
    --inlay-hover: oklch(0.3598 0.0497 229.3202);
    --inlay-ink: oklch(0.9699 0.0013 106.4238);
    --inlay-ink-soft: oklch(0.7161 0.0091 56.2590);
    --inlay-line: oklch(0.3741 0.0087 67.5582);
    --inlay-line-strong: oklch(0.3741 0.0087 67.5582);
    --inlay-series-1: oklch(0.7049 0.1867 47.6044);
    --inlay-series-2: oklch(0.6847 0.1479 237.3225);
    --inlay-series-3: oklch(0.7952 0.1617 86.0468);
    --inlay-series-4: oklch(0.7161 0.0091 56.2590);
    --inlay-series-5: oklch(0.5534 0.0116 58.0708);
    --inlay-series-6: oklch(0.90 0.17 195);
    --inlay-series-7: oklch(0.85 0.17 330);
    --inlay-series-8: oklch(0.65 0.17 315);
    --inlay-shadow: 0px 2px 3px 0px hsl(0 0% 5% / 0.18), 0px 1px 2px -1px hsl(0 0% 5% / 0.18);
    --inlay-surface: oklch(0.2685 0.0063 34.2976);
    --inlay-warn: oklch(0.70 0.14 75);
  }
}
`;var Qu=[ju,Bu,Uu,Ku,Ju,Hu,Vu,Wu,Gu,qu,Xu,Yu].join(`
`);var ep=`/* Every design value. A theme changes the look of every block by setting these and nothing else.
   With no theme chosen they read the active Hermes theme, so boards change with it.
   Each variable is described in docs/style-variables.md, and a test keeps that list complete.
   \`.inlay\` is repeated here and in the other files to outrank Hermes's own chat styles. */
.inlay.inlay.inlay {
  --inlay-ink: var(--ui-text-primary);
  --inlay-ink-soft: var(--ui-text-secondary);
  --inlay-line: var(--ui-stroke-tertiary);
  --inlay-line-strong: var(--ui-stroke-secondary);
  --inlay-surface: var(--ui-widget-surface-background);
  --inlay-surface-soft: color-mix(in srgb, var(--ui-text-primary) 4%, transparent);
  --inlay-hover: var(--ui-control-hover-background);
  --inlay-accent: var(--ui-accent);
  --inlay-focus: var(--ui-accent);
  --inlay-good: var(--ui-green);
  --inlay-bad: var(--ui-red);
  /* Something to watch. Hermes has no color for it, so it has a light value here and a dark value below. */
  --inlay-warn: #a16207;

  /* Chart series, in the order a chart uses them. These are the light values, and the dark values
     are at the end of this file. \`npm run check:palette\` checks both sets. */
  --inlay-series-1: #2457fc;
  --inlay-series-2: #e75e70;
  --inlay-series-3: #9f3501;
  --inlay-series-4: #2a9b7c;
  --inlay-series-5: #770fbb;
  --inlay-series-6: #b08505;
  --inlay-series-7: #d719ad;
  --inlay-series-8: #0a693c;

  /* The three font variables and the letter spacing are left unset, so text keeps the font and
     spacing of the Hermes chat. Fonts are system font stacks only. */
  --inlay-font-text: initial;
  --inlay-font-heading: initial;
  --inlay-font-number: initial;
  --inlay-tracking: initial;
  --inlay-number-tracking: -0.015em;

  --inlay-size-small: 0.75rem;
  --inlay-size-body: 0.8125rem;
  --inlay-size-title: 0.875rem;
  --inlay-size-number: 1.5rem;
  --inlay-weight-strong: 600;
  --inlay-heading-weight: var(--inlay-weight-strong);
  --inlay-heading-case: none;

  /* Every spacing step is multiplied by the scale. The reader's spacing choice sets it, in look.css. */
  --inlay-space-scale: 1;
  --inlay-space-1: calc(0.25rem * var(--inlay-space-scale));
  --inlay-space-2: calc(0.5rem * var(--inlay-space-scale));
  --inlay-space-3: calc(0.75rem * var(--inlay-space-scale));
  --inlay-space-4: calc(1rem * var(--inlay-space-scale));
  --inlay-space-5: calc(1.25rem * var(--inlay-space-scale));

  --inlay-border-width: 1px;
  --inlay-corner: 0.625rem;
  --inlay-corner-small: 0.25rem;
  --inlay-shadow: none;
  --inlay-motion: 140ms ease-out;
}

/* Hermes marks its dark mode with a \`dark\` class on the page. */
:root.dark .inlay.inlay.inlay {
  --inlay-series-1: #4790d8;
  --inlay-series-2: #f8907f;
  --inlay-series-3: #d05320;
  --inlay-series-4: #4ae6d6;
  --inlay-series-5: #ab4afb;
  --inlay-series-6: #fec84b;
  --inlay-series-7: #bf6aa5;
  --inlay-series-8: #6db53c;
  --inlay-warn: #eab308;
}
`;function tp(e){let t=document.createElement("style");t.dataset.plugin=dt,t.textContent=[ep,Qu,Lu,Cu,Eu,Au,Du,Nu,Tu,Ou,Iu,Mu].join(`
`),t.textContent+=`
${Fu}
${Ru}`,document.head.append(t),e.onDispose(()=>t.remove())}import{jsx as np}from"react/jsx-runtime";var Rh={id:dt,name:"Hermes Inlay",description:"Generative UI for Hermes",register(e){let t=vu(e),n=zu(e);tp(e),e.registerMany([{id:"board",area:Dh,data:{name:dt,render:({attrs:r,sessionId:o,streaming:i})=>np(wu,{attrs:r,choices:n,loader:t,sessionId:o,streaming:i},r.id)}}]),typeof e.registerSettingsPage=="function"&&e.onDispose(e.registerSettingsPage({id:"look",title:"Hermes Inlay",icon:"symbol-color",render:()=>np(Zu,{choices:n})}))}},n1=Rh;export{n1 as default};

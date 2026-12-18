window.__ModuleLoader__.load({ id: "dsh-teamspace", factory: (require) => { var module = {exports: {}}; var exports = module.exports;
var xe=Object.defineProperty;var sa=Object.getOwnPropertyDescriptor;var oa=Object.getOwnPropertyNames;var ra=Object.prototype.hasOwnProperty;var la=(e,a)=>{for(var n in a)xe(e,n,{get:a[n],enumerable:!0})},ca=(e,a,n,s)=>{if(a&&typeof a=="object"||typeof a=="function")for(let t of oa(a))!ra.call(e,t)&&t!==n&&xe(e,t,{get:()=>a[t],enumerable:!(s=
sa(a,t))||s.enumerable});return e};var da=e=>ca(xe({},"__esModule",{value:!0}),e);var Pa={};la(Pa,{apply:()=>Ra,inject:()=>Ea});module.exports=da(Pa);var U=require("react");var he=require("react");var ee={backlog:"待规划",todo:"待开始",in_progress:"进行中",blocked:"受阻",done:"已完成"},de={draft:"构思中",testing:"验证中",validated:"已验证",dropped:"已搁置",converted:"已\
转任务"},se={urgent:"紧急",high:"高",medium:"中",low:"低"};var i=require("@deepseek-ai/dsh-client-ui-primitives/client"),O=require("react/jsx-runtime");var pe={none:"无权限",view:"可查看",comment:"可评论",edit:"可编辑",owner:"所有者"},ye={doc:"文档",idea:"方案",project:"项目",issue:"任务"};var Ie={doc:"资料库",idea:"创新工坊",issue:"项目管理",inbox:"收件箱"},me=e=>e==="edit"||e==="owner",we=e=>me(e)||e==="comment",A=(e,a)=>a?e.members.find(n=>n.id===a)?.name||"已离开成员":
"未指派",le=e=>Object.fromEntries(e.map(a=>[a.id,a.name??a.title])),Z=e=>new Date(e).toLocaleString("zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",hour12:!1}),pa=e=>Object.entries(
e).map(([a,n])=>({value:a,label:n})),Se=()=>{let e=new Date;return new Date(+e-e.getTimezoneOffset()*6e4).toISOString().slice(0,10)};async function z(e,a={},n){let s=await fetch(new URL("./api/teamspa\
ce",document.baseURI),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...a,op:e}),signal:n,cache:"no-store"}),t=await s.json().catch(()=>null);if(!s.ok||!t)throw Object.
assign(Error(t?.error||"无法连接本机插件，请重新打开 DSH"),{code:t?.code,status:s.status});return t}function _(){let[e,a]=(0,he.useState)(!1),[n,s]=(0,he.useState)(),t=(0,he.useRef)(!1);
async function d(l){if(!t.current){t.current=!0,a(!0),s();try{return await l()}catch(p){s(p)}finally{t.current=!1,a(!1)}}}return{busy:e,error:n,setError:s,run:d}}function R({error:e}){return e?(0,O.jsx)(
"div",{className:"ye-error",role:"alert",children:e.message||String(e)}):null}function K({name:e,hint:a,children:n}){return(0,O.jsxs)("label",{className:"ye-field",children:[(0,O.jsx)("span",{children:e}),
n,a&&(0,O.jsx)("small",{children:a})]})}function P({label:e,items:a,value:n,onChange:s,className:t="",...d}){return(0,O.jsx)("select",{className:"ye-select "+t,"aria-label":e,value:n??"",onChange:l=>s(
l.target.value),...d,children:Object.entries(a).map(([l,p])=>(0,O.jsx)("option",{value:l,children:p},l))})}function fe({label:e,items:a,value:n,onChange:s,id:t}){return(0,O.jsx)(i.SegmentedControl,{label:e,
id:"ye-"+t,value:n,onChange:s,options:pa(a)})}function I({icon:e,label:a,children:n,...s}){return(0,O.jsx)(i.Button,{size:"sm","aria-label":a,title:a,icon:e&&(0,O.jsx)(e,{size:16}),...s,children:n})}function be({
status:e}){let a={in_progress:"info",testing:"info",done:"success",validated:"success",blocked:"danger",dropped:"warning",converted:"success"}[e]||"neutral";return(0,O.jsx)(i.Tag,{tone:a,children:ee[e]||
de[e]||e})}function $({name:e}){return(0,O.jsx)("span",{"aria-hidden":"true",className:"ye-avatar",children:[...e][0]?.toUpperCase()})}function ue({icon:e,title:a,description:n,children:s}){return(0,O.jsxs)(
"div",{className:"ye-empty",children:[(0,O.jsx)("div",{className:"ye-empty-icon",children:(0,O.jsx)(e,{size:26})}),(0,O.jsx)("h2",{children:a}),n&&(0,O.jsx)("p",{children:n}),s&&(0,O.jsx)("div",{className:"\
ye-row ye-center",children:s})]})}function ae({title:e,children:a,close:n,footer:s,wide:t=!1,busy:d=!1,tone:l}){return(0,O.jsx)(i.Modal,{open:!0,onClose:d?()=>{}:n,closeLabel:"关闭",title:e,tone:l,className:"\
ye-dialog"+(t?" ye-wide":""),contentClassName:"ye-dialog-scroll",footer:s,children:a})}function ce({title:e,description:a,submit:n,close:s,act:t}){let{busy:d,error:l,run:p}=_();return(0,O.jsx)(ae,{title:e,
close:s,busy:d,tone:"warning",footer:(0,O.jsxs)(O.Fragment,{children:[(0,O.jsx)(i.Button,{onClick:s,children:"取消"}),(0,O.jsx)(i.Button,{variant:"primary",disabled:d,onClick:()=>p(async()=>{await t(),
s()}),children:n})]}),children:(0,O.jsxs)("div",{className:"ye-stack",children:[(0,O.jsx)("div",{children:a}),(0,O.jsx)(R,{error:l})]})})}async function ze(e){let a=await e("overview");if(!a.more)return a;let n=new Map(a.items.map(l=>[l.id,l])),s=new Set(a.libraries.map(l=>l.id)),t=a,d=t.items.length;for(;t.more;){t=await e("search",{limit:1e3,
offset:d});let l=n.size;for(let p of t.items)s.has(p.libraryId)&&n.set(p.id,p);if(n.size===l)break;d+=t.items.length}return{...a,items:[...n.values()],more:!1}}var V=require("react");var m=require("react/jsx-runtime");function De({status:e,host:a,setHost:n,port:s,setPort:t}){let d=e.addresses.map(l=>[l,l==="127.0.0.1"?l+" · 仅本机":l+" · 内网"]);return(0,m.jsxs)("div",{className:"\
ye-host-fields",children:[(0,m.jsx)(K,{name:"主机地址",children:e.connected&&!e.hosting?(0,m.jsx)(i.Input,{"aria-label":"主机地址",value:a,onChange:l=>n(l.target.value)}):(0,m.jsx)(P,{label:"主\
机地址",items:Object.fromEntries(d),value:a,onChange:n})}),(0,m.jsx)(K,{name:"端口",children:(0,m.jsx)(i.Input,{type:"number","aria-label":"端口",min:"1024",max:"65535",required:!0,value:s,onChange:l=>t(
l.target.value)})})]})}function Le({status:e,onReady:a}){let[n,s]=(0,V.useState)("create"),[t,d]=(0,V.useState)(e.addresses.find(D=>D!=="127.0.0.1")||"127.0.0.1"),[l,p]=(0,V.useState)(47821),[h,c]=(0,V.useState)(
""),[g,u]=(0,V.useState)(""),[v,b]=(0,V.useState)(""),[f,k]=(0,V.useState)(""),{busy:N,error:T,setError:E,run:q}=_(),j=n==="create",C=!j&&h.trim().endsWith("~D");return(0,m.jsx)("section",{className:"\
ye-welcome",children:(0,m.jsxs)("div",{className:"ye-onboard",children:[(0,m.jsx)("div",{className:"ye-mark",children:(0,m.jsx)(i.IconUsersOutlineRegular,{size:27})}),(0,m.jsx)("h1",{children:j?"创建团队空\
间":"配对团队空间"}),(0,m.jsx)("p",{children:j?"把文档、创新方案和项目留在团队内网。":"向管理员获取配对码，或从自己的设备中生成。"}),(0,m.jsx)(fe,{label:"\
连接方式",id:"join",value:n,onChange:D=>{s(D),E()},items:{create:"在本机创建",join:"配对已有空间"}}),(0,m.jsxs)("form",{onSubmit:D=>{D.preventDefault(),q(async()=>{let B=j?{host:t,port:Number(
l),team:g,name:v,label:f}:{invite:h,name:v,label:f};await a(await z(n,B))})},className:"ye-stack",children:[j?(0,m.jsx)(K,{name:"空间名称",children:(0,m.jsx)(i.Input,{"aria-label":"空间名称",placeholder:"\
例如，产品研发组",value:g,required:!0,maxLength:60,onChange:D=>u(D.target.value)})}):(0,m.jsx)(K,{name:"配对码",children:(0,m.jsx)("textarea",{"aria-label":"配对码",className:"ye-area ye\
-code",rows:3,required:!0,value:h,spellCheck:!1,onChange:D=>c(D.target.value),placeholder:"粘贴完整配对码"})}),(0,m.jsxs)("div",{className:"ye-pair",children:[!C&&(0,m.jsx)(K,{name:"成员名",
children:(0,m.jsx)(i.Input,{"aria-label":"成员名",placeholder:"同事用它 @ 你",value:v,required:!0,maxLength:32,onChange:D=>b(D.target.value)})}),(0,m.jsx)(K,{name:"设备名",children:(0,m.jsx)(
i.Input,{"aria-label":"设备名",value:f,placeholder:"例如，办公电脑",maxLength:50,onChange:D=>k(D.target.value)})})]}),j&&(0,m.jsx)(De,{status:e,host:t,setHost:d,port:l,setPort:p}),(0,m.jsx)(
R,{error:T}),(0,m.jsx)(i.Button,{type:"submit",variant:"primary",disabled:N,children:N?"正在连接…":j?"创建空间":C?"配对我的设备":"加入空间"})]}),(0,m.jsxs)("div",{className:"ye-not\
e ye-row",children:[(0,m.jsx)(i.IconShieldOutlineRegular,{size:15}),j?t==="127.0.0.1"?"仅本机可用，之后可切换内网地址。":"加密连接 · 其他成员连接时，请保持 DSH 运行。":
"仅使用来自可信成员的一次性配对码。"]})]})})}function ke({status:e,onReady:a,refresh:n,error:s,lastMemberDevice:t=!1}){let[d,l]=(0,V.useState)(e.hosting&&!e.addresses.includes(e.host)?
e.addresses[0]:e.host),[p,h]=(0,V.useState)(e.port),c=_(),[g,u]=(0,V.useState)(!1);return(0,m.jsxs)("div",{className:"ye-stack",children:[(0,m.jsx)(R,{error:s}),(0,m.jsx)(De,{status:e,host:d,setHost:l,
port:p,setPort:h}),(0,m.jsx)("div",{className:"ye-note",children:e.hosting?"更换主机地址后，请通知成员更新连接。":"更换地址时会核验原主机证书。"}),(0,m.jsxs)("div",{className:"\
ye-row ye-wrap",children:[n&&(0,m.jsx)(i.Button,{variant:"outline",onClick:n,icon:(0,m.jsx)(i.IconRefreshOutlineRegular,{size:15}),children:"重试"}),!e.hosting&&(0,m.jsx)(i.Button,{onClick:()=>u(!0),
children:"解除配对"}),(0,m.jsx)("span",{className:"ye-grow"}),(0,m.jsx)(i.Button,{variant:"primary",disabled:c.busy,onClick:()=>c.run(async()=>a(await z("relocate",{host:d,port:Number(p)}))),children:"\
更新连接"})]}),(0,m.jsx)(R,{error:c.error}),g&&(0,m.jsx)(ce,{title:"解除这台设备的配对？",submit:"解除配对",close:()=>u(!1),description:s?"本机会话关联将被清除。若主机离线，请让管理员撤销本机的访问权。":
t?"这是你的最后一台设备。解除后将退出团队，重新加入需要重新授权。换机请先配对新设备。":"本机关联会被清除。再次连接需要新的配对码。",act:async()=>a(
await z("leave",{forget:!!s}))})]})}function ya({team:e,status:a,refresh:n}){let{run:s,error:t,busy:d}=_(),[l,p]=(0,V.useState)(),[h,c]=(0,V.useState)(),g=(0,V.useRef)(),u=N=>s(async()=>{p();let T=await z(
"invite",{personal:N});p({...T,personal:N}),await n()}),v=async()=>{try{await navigator.clipboard.writeText(l.invite),c(l.id)}catch{g.current?.value===l.invite&&g.current.select()}},b=N=>s(async()=>{await z(
"cancelInvite",{id:N}),l?.id===N&&p(),await n()}),f=!d&&l&&e.invites.some(N=>N.id===l.id),k=f&&l.id===h;return(0,m.jsxs)("div",{className:"ye-stack",children:[a.host==="127.0.0.1"&&(0,m.jsx)("div",{className:"\
ye-note",children:"当前仅本机可连接。跨电脑协作请先在「连接」选择内网地址。"}),(0,m.jsxs)("div",{className:"ye-row ye-wrap",children:[e.me.role==="owner"&&(0,m.jsx)(i.Button,
{variant:"primary",disabled:d,onClick:()=>u(!1),icon:(0,m.jsx)(i.IconUsersOutlineRegular,{size:16}),children:"邀请新成员"}),(0,m.jsx)(i.Button,{variant:"outline",disabled:d,onClick:()=>u(!0),children:"\
配对我的其他设备"})]}),d&&(0,m.jsx)("span",{className:"ye-note",role:"status",children:"正在更新配对码…"}),f&&(0,m.jsxs)("div",{className:"ye-panel ye-stack",children:[(0,m.jsxs)("div",
{className:"ye-between",children:[(0,m.jsx)("strong",{children:l.personal?"仅限本人使用":"新成员配对码"}),(0,m.jsx)(I,{variant:"outline",icon:k?i.IconCheckOutlineRegular:i.IconCopyOutlineRegular,
onClick:v,children:k?"已复制":"复制配对码"})]}),(0,m.jsx)("textarea",{"aria-label":"一次性配对码",className:"ye-area ye-code",ref:g,spellCheck:!1,rows:3,value:l.invite,readOnly:!0,onClick:N=>N.
currentTarget.select()}),(0,m.jsxs)("div",{className:"ye-note",children:[l.personal?"持码者将以你的身份访问空间，请勿转发。":"请通过可信渠道发给一位成员。","10 分钟内有效，仅\
可用一次。"]})]}),(0,m.jsx)(R,{error:t}),e.invites.length>0&&(0,m.jsxs)("div",{children:[(0,m.jsx)("h3",{children:"待使用的配对码"}),e.invites.map(N=>(0,m.jsxs)("div",{className:"ye-line",
children:[(0,m.jsxs)("span",{children:[N.asMember?"本人设备":"新成员"," · ",Z(N.expires)," 到期"]}),(0,m.jsx)(I,{label:"撤销配对码",disabled:d,onClick:()=>b(N.id),children:"撤销"})]},
N.id))]})]})}function Oe({team:e,status:a,close:n,refresh:s,onReady:t,initial:d="invite"}){let[l,p]=(0,V.useState)(d),[h,c]=(0,V.useState)(),g=e.me.role==="owner",u=b=>e.devices.filter(f=>f.memberId===
b).length===1,v=async()=>{await z(h.device?"revokeDevice":"revoke",h.device?{id:h.id}:{memberId:h.id}),await s()};return(0,m.jsxs)(ae,{title:"成员与连接",close:n,children:[(0,m.jsxs)("div",{className:"\
ye-stack",children:[(0,m.jsx)(fe,{id:"manage",label:"管理空间",value:l,onChange:p,items:{invite:"配对",members:"成员",devices:"设备",connection:"连接"}}),l==="invite"&&(0,m.jsx)(ya,{team:e,
status:a,refresh:s}),l==="members"&&(0,m.jsx)("div",{children:e.members.map(b=>(0,m.jsxs)("div",{className:"ye-line",children:[(0,m.jsxs)("div",{className:"ye-row",children:[(0,m.jsx)($,{name:b.name}),
"@",b.name,b.id===e.me.id&&"（我）"]}),b.role==="owner"?(0,m.jsx)(i.Tag,{tone:"info",children:"管理员"}):g?(0,m.jsx)(I,{onClick:()=>c(b),children:"移出团队"}):(0,m.jsx)(i.Tag,{children:"成员"})]},
b.id))}),l==="devices"&&(0,m.jsx)("div",{children:e.devices.map(b=>(0,m.jsxs)("div",{className:"ye-line",children:[(0,m.jsxs)("div",{children:[(0,m.jsx)("strong",{children:b.label}),(0,m.jsxs)("div",{
className:"ye-note",children:[A(e,b.memberId)," · ",Z(b.joined)," 加入"]})]}),b.id===e.me.deviceId?(0,m.jsx)(i.Tag,{tone:"success",children:"本机"}):b.hosting?(0,m.jsx)(i.Tag,{children:"托管主机"}):
u(b.memberId)?(0,m.jsx)("span",{className:"ye-note",children:"最后一台设备 · 请从成员页移出"}):(0,m.jsx)(I,{onClick:()=>c({...b,device:!0}),children:"撤销设备"})]},b.id))}),l==="conn\
ection"&&(0,m.jsxs)(m.Fragment,{children:[(0,m.jsxs)("div",{className:"ye-row",children:[(0,m.jsx)(i.IconDatabaseOutlineRegular,{size:16}),e.team,(0,m.jsx)(i.Tag,{tone:"success",children:a.hosting?"本机\
托管":"已加密连接"})]}),(0,m.jsx)(ke,{lastMemberDevice:!g&&u(e.me.id),status:a,onReady:async b=>{await t(b),n()}})]})]}),h&&(0,m.jsx)(ce,{title:h.device?"撤销「"+h.label+"」的访问权？":
"将 @"+h.name+" 移出团队？",description:h.device?"该设备需重新配对，成员的其他设备仍可使用。":"此人的所有设备将失去访问权。请先让对方移交资料库，否则原有的共享权限将被冻结。",
submit:h.device?"撤销":"移出团队",act:v,close:()=>c()})]})}var te=require("react");var y=require("react/jsx-runtime"),je=Object.fromEntries(Object.entries(pe).filter(([e])=>e!=="owner"));function Ne({busy:e,close:a,submit:n,form:s="ye-edit",error:t}){return(0,y.jsxs)("div",{className:"\
ye-between ye-footer",children:[(0,y.jsx)(R,{error:t}),(0,y.jsx)("span",{className:"ye-grow"}),(0,y.jsx)(i.Button,{disabled:e,onClick:a,children:"取消"}),(0,y.jsx)(i.Button,{variant:"primary",form:s,
type:"submit",disabled:e,children:e?"保存中…":n})]})}function Re({team:e,initial:a,close:n,refresh:s,navigate:t}){let[d,l]=(0,te.useState)(a?.title||""),[p,h]=(0,te.useState)(a?.teamRole||"none"),
[c,g]=(0,te.useState)(a?.grants||{}),[u,v]=(0,te.useState)(""),[b,f]=(0,te.useState)(!1),{run:k,error:N,busy:T}=_(),E=e.members.filter(C=>C.id!==e.me.id),q=E.filter(C=>a?.editors.includes(C.id));return(0,y.jsxs)(
ae,{title:a?"管理资料库权限":"新建资料库",busy:T,close:n,footer:(0,y.jsx)(Ne,{busy:T,close:n,error:N,submit:a?"保存权限":"创建资料库"}),children:[(0,y.jsxs)("form",{className:"ye-\
stack",id:"ye-edit",onSubmit:C=>{C.preventDefault(),k(async()=>{let L=Object.fromEntries(E.filter(B=>c[B.id]).map(B=>[B.id,c[B.id]])),D=await z(a?"library.share":"library.create",{title:d,teamRole:p,grants:L,
id:a?.id,version:a?.version});await s(),t("doc",D.id)})},children:[(0,y.jsx)(K,{name:"资料库名称",children:(0,y.jsx)(i.Input,{required:!0,"data-modal-autofocus":!0,maxLength:80,value:d,"aria-labe\
l":"资料库名称",onChange:C=>l(C.target.value),placeholder:"例如，产品设计资料"})}),(0,y.jsx)(K,{name:"团队默认权限",hint:"文档、方案和项目共用这些权限。单独设置优先。",
children:(0,y.jsx)(P,{label:"团队默认权限",items:{...je,none:"仅自己和指定成员"},value:p,onChange:h})}),(0,y.jsxs)("div",{children:[(0,y.jsx)("h3",{children:"指定成员"}),(0,y.jsxs)("\
div",{className:"ye-line",children:[(0,y.jsxs)("span",{className:"ye-row",children:[(0,y.jsx)($,{name:e.me.name}),e.me.name,"（我）"]}),(0,y.jsx)(i.Tag,{children:"所有者"})]}),E.map(C=>(0,y.jsxs)(
"div",{className:"ye-line",children:[(0,y.jsxs)("span",{className:"ye-row",children:[(0,y.jsx)($,{name:C.name}),C.name]}),(0,y.jsx)(P,{label:C.name+" 的权限",items:{"":"跟随团队 · "+pe[p],...je},
value:c[C.id],onChange:L=>g({...c,[C.id]:L})})]},C.id))]}),a&&(0,y.jsxs)("details",{className:"ye-choice",children:[(0,y.jsx)("summary",{children:"移交资料库"}),q.length?(0,y.jsxs)("div",{className:"\
ye-stack",children:[(0,y.jsx)("span",{className:"ye-note",children:"仅可移交给已保存的编辑者。请先保存权限变更。"}),(0,y.jsxs)("div",{className:"ye-row",children:[(0,y.jsx)(P,{label:"\
新所有者",items:{"":"选择编辑者",...le(q)},value:u,onChange:v}),(0,y.jsx)(I,{variant:"outline",disabled:!u,onClick:()=>f(!0),children:"移交"})]})]}):(0,y.jsx)("span",{className:"ye-note",children:"\
请先授予其他成员编辑权限并保存。"})]})]}),b&&(0,y.jsx)(ce,{title:"将资料库移交给 @"+A(e,u)+"？",description:"你将保留编辑权限。新所有者可以更改所有成员的权限。未保存的修改会丢失。",
submit:"确认移交",close:()=>f(!1),act:async()=>{await z("library.transfer",{id:a.id,version:a.version,memberId:u}),await s(),n()}})]})}function Te({rows:e,values:a,change:n,label:s}){return e.length?
(0,y.jsxs)("details",{className:"ye-choice",children:[(0,y.jsxs)("summary",{children:[s," · 已选 ",a.length," 项"]}),(0,y.jsx)("div",{children:e.map(t=>(0,y.jsxs)("label",{className:"ye-row",children:[
(0,y.jsx)("input",{type:"checkbox",checked:a.includes(t.id),onChange:d=>n(d.target.checked?[...a,t.id]:a.filter(l=>l!==t.id))}),t.identifier&&(0,y.jsx)("span",{className:"ye-note",children:t.identifier}),
(0,y.jsx)("span",{children:t.title})]},t.id))})]}):null}var ma=["assignee","priority","due"];function Be({team:e,lib:a,form:n,update:s}){return(0,y.jsxs)("div",{className:"ye-three",children:[(0,y.jsx)(
K,{name:"负责人",children:(0,y.jsx)(P,{label:"负责人",items:{"":"未指派",...le(e.members.filter(t=>a.editors.includes(t.id)))},value:n.assignee,onChange:t=>s("assignee",t)})}),(0,y.jsx)(K,{name:"\
优先级",children:(0,y.jsx)(P,{label:"优先级",items:se,value:n.priority,onChange:t=>s("priority",t)})}),(0,y.jsx)(K,{name:"截止日期",children:(0,y.jsx)(i.Input,{type:"date","aria-label":"截止日期",
value:n.due,onChange:t=>s("due",t.target.value)})})]})}function Fe({item:e,team:a,lib:n,projects:s,selected:t,close:d,saved:l,create:p}){let{run:h,error:c,busy:g}=_(),[u,v]=(0,te.useState)({projectId:t?.
id,priority:"medium",assignee:"",due:""}),b=(k,N)=>v(T=>({...T,[k]:N})),f=k=>{k.preventDefault(),h(async()=>l(await z("idea.convert",{...u,id:e.id,version:e.version})))};return(0,y.jsx)(ae,{title:"转为项\
目任务",close:d,busy:g,wide:!0,footer:s.length>0&&(0,y.jsx)(Ne,{busy:g,close:d,error:c,submit:"创建关联任务"}),children:(0,y.jsxs)("form",{id:"ye-edit",onSubmit:f,className:"ye-stack",children:[
(0,y.jsx)("strong",{children:e.title}),s.length>0?(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(K,{name:"目标项目",children:(0,y.jsx)(P,{label:"目标项目",items:le(s),value:u.projectId,onChange:k=>b(
"projectId",k)})}),(0,y.jsx)(Be,{team:a,lib:n,form:u,update:b}),(0,y.jsx)("div",{className:"ye-note",children:"任务会保留验证记录，并链接回这条方案。"})]}):(0,y.jsxs)(y.Fragment,{children:[
(0,y.jsx)("span",{children:"请先在当前资料库中创建项目。"}),(0,y.jsx)(i.Button,{variant:"primary",onClick:()=>p("project",{thenConvert:e}),children:"新建项目"})]})]})})}var Ae=[["hyp\
othesis","改进假设","你预计什么改变会带来改善？"],["experiment","验证方法","对照方案、样本和步骤"],["criteria","验收标准","可观察或量化的目标"],["outcome","\
验证结果","实测数据、结论和下一步"]],Pe=[["impact","影响力"],["confidence","把握程度"],["ease","可行性"]];function ua({form:e,update:a,rows:n}){let s={1:"1",2:"2",3:"3",4:"4",
5:"5"};return(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)("div",{className:"ye-pair",children:Ae.map(([t,d,l])=>(0,y.jsx)(K,{name:d,children:(0,y.jsx)("textarea",{"aria-label":d,className:"ye-area",rows:3,
maxLength:3e4,required:t==="outcome"&&e.status==="validated",placeholder:l,value:e[t],onChange:p=>a(t,p.target.value)})},t))}),(0,y.jsx)(Te,{label:"引用文档",rows:n.filter(t=>t.kind==="doc"),values:e.
sourceIds,change:t=>a("sourceIds",t)}),(0,y.jsx)("div",{className:"ye-three",children:Pe.map(([t,d])=>(0,y.jsx)(K,{name:d,children:(0,y.jsx)(P,{label:d,value:e[t],items:s,onChange:l=>a(t,Number(l))})},
t))}),(0,y.jsxs)("span",{className:"ye-note",children:["三项评分相乘，当前为 ",e.impact*e.confidence*e.ease," / 125 分。"]})]})}function Ee(e,a,n,s){let t=e?.details??{};return{title:e?.title??
"",body:e?.body??"",key:e?.identifier??"",version:e?.version,status:t.status??(a==="idea"?"draft":"todo"),projectId:e?.projectId??s?.id,assignee:t.assignee??"",priority:t.priority??"medium",due:t.due??
"",dependsOn:t.dependsOn??[],hypothesis:t.hypothesis??"",experiment:t.experiment??"",criteria:t.criteria??"",outcome:t.outcome??"",sourceIds:t.sources?.map(d=>d.id)??[],impact:t.impact??3,confidence:t.
confidence??3,ease:t.ease??3,...n}}function va({item:e,team:a,available:n}){let s=e.details,t=l=>{let p=n.find(h=>h.id===l);return p?.identifier||p?.title||"已归档"},d=[];return e.kind==="issue"&&(d=
[["状态",ee[s.status]],["负责人",A(a,s.assignee)],["优先级",se[s.priority]],["截止日期",s.due||"未设置"],["前置任务",s.dependsOn.map(t).join("、")||"无"]]),e.kind==="idea"&&(d=[["\
阶段",de[s.status]],...Pe.map(([l,p])=>[p,s[l]]),["引用文档",s.sources.map(l=>t(l.id)+" · v"+l.version).join("、")||"无"],...Ae.map(([l,p])=>[p,s[l]||"未填写"])]),(0,y.jsxs)("div",{className:"\
ye-comparison",children:[(0,y.jsx)("strong",{children:e.title}),d.map(([l,p])=>(0,y.jsxs)("div",{children:[l," · ",p]},l)),(0,y.jsx)("div",{children:e.body})]})}function Ue({team:e,item:a,selected:n,
lib:s,kind:t,seed:d,close:l,saved:p,available:h,thenConvert:c,setDialog:g,refresh:u}){let{run:v,error:b,busy:f,setError:k}=_(),[N,T]=(0,te.useState)(()=>Ee(a,t,d,n)),[E,q]=(0,te.useState)(),j=(0,te.useRef)(
N),C=(0,te.useRef)(),L=S=>{let G=Ee(E,t,void 0,n),x={...G};if(S)for(let[J,ne]of Object.entries(N)){let ge=j.current[J];(Array.isArray(ne)?ne.length!==ge.length||ne.some((ia,na)=>ia!==ge[na]):ne!==ge)&&
J!=="version"&&(x[J]=ne)}j.current=G,T(x),q(),k()},D=(S,G)=>T(x=>({...x,[S]:G})),B=t==="doc",M=t==="idea",oe=t==="project",F=t==="issue",W=d?.source?.name||a?.details?.file?.name,Q=M?"待解决的问题":
B?W?"协作笔记":"正文":oe?"项目目标":"任务描述",ve=()=>v(async()=>{let S=await z("get",{id:a.id});q(S),C.current?.scrollIntoView({block:"start"})}),ie=S=>{S.preventDefault(),!E&&v(async()=>{
let G=B?[]:oe?["key"]:F?["projectId","status","dependsOn",...ma]:["status","sourceIds","hypothesis","experiment","criteria","outcome","impact","confidence","ease"],x={id:a?.id,version:N.version,title:N.
title,body:N.body};!a&&B&&d?.source&&(x.source=d.source),!a&&!F&&(x.libraryId=s.id);for(let ne of G)x[ne]=N[ne];let J=await z(t+".save",x);c?(await u(),g({type:"convert",item:c,selected:J,libraryId:c.
libraryId})):await p(J)})},re=(a?"编辑":"新建")+ye[t];return(0,y.jsx)(ae,{title:re,close:l,busy:f,wide:!0,footer:b?.code==="conflict"?(0,y.jsxs)("div",{className:"ye-footer ye-between",children:[(0,y.jsx)(
R,{error:b}),(0,y.jsx)(i.Button,{onClick:ve,variant:"outline",children:"对比最新版"})]}):E?(0,y.jsxs)("div",{className:"ye-footer ye-between",children:[(0,y.jsx)("span",{className:"ye-note",children:"\
保留草稿时，未改动的字段会自动更新。"}),(0,y.jsx)(i.Button,{onClick:l,children:"取消"})]}):(0,y.jsx)(Ne,{busy:f,close:l,error:b,submit:"保存"+ye[t]}),children:(0,y.jsxs)("form",{
ref:C,id:"ye-edit",className:"ye-stack",onSubmit:ie,children:[E&&(0,y.jsxs)("section",{className:"ye-panel ye-stack",children:[(0,y.jsxs)("strong",{children:[A(e,E.updatedBy)," 在 ",Z(E.updatedAt)," \
保存了 v",E.version]}),(0,y.jsx)(va,{item:E,team:e,available:h}),(0,y.jsxs)("div",{className:"ye-row ye-wrap",children:[(0,y.jsx)(I,{type:"button",onClick:()=>L(!1),children:"采用最新版"}),(0,y.jsx)(
I,{type:"button",variant:"outline",onClick:()=>L(!0),children:"保留我的草稿继续编辑"})]})]}),(0,y.jsxs)("div",{className:"ye-note",children:[s.title," ",F&&" / "+n?.title," ",a&&" · v"+N.version]}),
W&&(0,y.jsxs)("div",{className:"ye-panel",children:["原件 · ",W,(0,y.jsx)("p",{className:"ye-note",children:"协作笔记可编辑，原件将保留。"})]}),(0,y.jsxs)("div",{className:"ye-row ye-\
topfields",children:[(0,y.jsx)(K,{name:"标题",children:(0,y.jsx)(i.Input,{"aria-label":"标题",placeholder:"输入"+ye[t]+"标题","data-modal-autofocus":!0,required:!0,maxLength:180,value:N.title,
onChange:S=>D("title",S.target.value)})}),oe&&(0,y.jsx)(K,{name:"项目代号",children:(0,y.jsx)(i.Input,{"aria-label":"项目代号",placeholder:"例如 QC",required:!0,disabled:!!a,minLength:2,maxLength:10,
value:N.key,onChange:S=>D("key",S.target.value.toUpperCase())})}),(M||F)&&(0,y.jsx)(K,{name:"状态",children:(0,y.jsx)(P,{label:"状态",value:N.status,items:M?Object.fromEntries(Object.entries(de).filter(
([S])=>S!=="converted")):ee,onChange:S=>D("status",S)})})]}),(0,y.jsx)(K,{name:Q,children:(0,y.jsx)("textarea",{"aria-label":Q,value:N.body,maxLength:5e5,className:"ye-area"+(B?" ye-document":""),rows:B?
14:M?2:5,placeholder:B?"支持 Markdown，按 ⌘ / Ctrl + Enter 保存":"补充背景、目标或约束…",onChange:S=>D("body",S.target.value),onKeyDown:S=>{(S.metaKey||S.ctrlKey)&&S.key==="Enter"&&
(S.preventDefault(),S.currentTarget.form.requestSubmit())}})}),M&&(0,y.jsx)(ua,{form:N,update:D,rows:h}),F&&(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(Be,{team:e,lib:s,form:N,update:D}),(0,y.jsx)(Te,{
rows:h.filter(S=>S.kind==="issue"&&S.projectId===N.projectId&&S.id!==a?.id),label:"前置任务",values:N.dependsOn,change:S=>D("dependsOn",S)})]})]})})}var qe=require("react");var H=require("react/jsx-runtime");async function Me(e){let a=e.name.replace(/\.[^.]+$/,"").slice(0,180);if(/\.(pdf|docx|xlsx|pptx)$/i.test(e.name)){if(e.size>8*1024*1024)throw Error("原件不能超过 8 MB。");
let s=await new Promise((t,d)=>{let l=new FileReader;l.onerror=()=>d(Error("无法读取原件")),l.onload=()=>t(l.result.split(",")[1]),l.readAsDataURL(e)});return{title:a,source:{name:e.name,data:s}}}
if(e.size>2e6||!/\.(md|txt|markdown|csv)$/i.test(e.name))throw Error("请选择文本、PDF、DOCX、XLSX 或 PPTX 文件。");let n;try{n=new TextDecoder("utf-8",{fatal:!0}).decode(await e.arrayBuffer())}catch{
throw Error("请将文本保存为 UTF-8 编码再导入。")}if(n.length>5e5||n.includes("\0"))throw Error("请导入不超过 50 万字的 UTF-8 文本。");return{title:a,body:n}}function He({item:e}){
let{run:a,error:n,busy:s}=_(),[t,d]=(0,qe.useState)(),l=e.details.file,p=()=>a(async()=>{let{data:c}=await z("file.read",{id:e.id}),g=Uint8Array.from(atob(c),v=>v.charCodeAt(0)),u=document.createElement(
"a");u.href=URL.createObjectURL(new Blob([g],{type:"application/octet-stream"})),u.download=l.name,u.click(),setTimeout(()=>URL.revokeObjectURL(u.href),4e3)}),h=c=>a(async()=>{let g=await z("file.prev\
iew",{id:e.id,page:c});d({...g,page:c})});return(0,H.jsxs)(H.Fragment,{children:[(0,H.jsxs)("div",{className:"ye-original ye-panel ye-between ye-wrap",children:[(0,H.jsxs)("div",{className:"ye-row",children:[
(0,H.jsx)(i.IconFolderOpenOutlineRegular,{size:18}),(0,H.jsxs)("span",{children:[l.name," ",(0,H.jsxs)("span",{className:"ye-note",children:[" · ",Math.ceil(l.size/1024)," KB"]})]})]}),(0,H.jsxs)("di\
v",{className:"ye-row",children:[(0,H.jsx)(I,{disabled:s,onClick:()=>h(1),variant:"outline",children:s?"正在读取…":"预览原件"}),(0,H.jsx)(I,{disabled:s,onClick:p,icon:i.IconDownloadOutlineRegular,
children:"下载原件"})]}),(0,H.jsx)(R,{error:n})]}),t&&(0,H.jsxs)(ae,{title:l.name,wide:!0,close:()=>d(),footer:(0,H.jsxs)("div",{className:"ye-footer ye-between",children:[(0,H.jsx)(I,{disabled:s||
t.page===1,icon:i.IconChevronLeftOutlineRegular,onClick:()=>h(t.page-1),children:"上一页"}),(0,H.jsxs)("span",{children:[t.page," / ",t.pages]}),(0,H.jsx)(I,{disabled:s||t.page>=t.pages,icon:i.IconChevronRightOutlineRegular,
onClick:()=>h(t.page+1),children:"下一页"})]}),children:[(0,H.jsx)(R,{error:n}),(0,H.jsx)("div",{className:"ye-preview",children:t.images.map((c,g)=>(0,H.jsx)("img",{alt:c.name,src:"data:image/png;\
base64,"+c.png},g))},t.page)]})]})}var X=require("react");var r=require("react/jsx-runtime");function Ke({team:e,jump:a,refresh:n,navigate:s}){let[t,d]=(0,X.useState)(!1),{error:l,run:p}=_(),h=e.notifications.filter(g=>!t||!g.readAt),c=g=>p(async()=>{let u=await z(
"get",{id:g.itemId});g.readAt||await z("read",{id:g.id}),await n(),a(u)});return(0,r.jsxs)("section",{className:"ye-stack",children:[(0,r.jsxs)("div",{className:"ye-between",children:[(0,r.jsxs)("h2",
{children:["收件箱 · ",e.unread," 条未读"]}),(0,r.jsxs)("label",{className:"ye-row ye-note",children:[(0,r.jsx)("input",{type:"checkbox",checked:t,onChange:g=>d(g.target.checked)}),"只看未读"]})]}),
(0,r.jsx)(R,{error:l}),h.length?(0,r.jsx)("div",{className:"ye-list",children:h.map(g=>(0,r.jsxs)("button",{className:"ye-notification",onClick:()=>c(g),children:[(0,r.jsx)("span",{className:"ye-dot "+
(g.readAt?"ye-read":"ye-new")}),(0,r.jsx)($,{name:A(e,g.byId)}),(0,r.jsxs)("span",{className:"ye-grow",children:[(0,r.jsxs)("span",{className:"ye-note",children:[A(e,g.byId)," ",g.kind==="assignment"?
"将任务指派给你":"提到了你"," · ",g.identifier," ",g.title]}),(0,r.jsx)("span",{className:"ye-snippet",children:g.body||g.title})]}),(0,r.jsx)("span",{className:"ye-note",children:Z(g.createdAt)}),
(0,r.jsx)(i.IconChevronRightOutlineRegular,{size:16})]},g.id))}):(0,r.jsx)(ue,{icon:i.IconSendOutlineRegular,title:t?"未读消息已处理完":"暂无消息",description:"同事 @ 你或指派任务后，消息会出现在这里。"})]})}
function We({page:e,search:a,setSearch:n}){let s={doc:"搜索标题或正文",idea:"搜索方案和验证结果",issue:"搜索任务或编号"}[e];return(0,r.jsx)(i.Input,{className:"ye-search",type:"\
search",icon:(0,r.jsx)(i.IconSearchOutlineRegular,{size:16}),"aria-label":s,placeholder:s,value:a,onChange:t=>n(t.target.value),maxLength:200})}function ga({create:e}){let a=(0,X.useRef)(),{error:n,run:s}=_();
return(0,r.jsxs)(r.Fragment,{children:[n&&(0,r.jsx)(R,{error:n}),(0,r.jsx)("input",{hidden:!0,ref:a,type:"file",accept:".md,.markdown,.txt,.csv,.pdf,.docx,.xlsx,.pptx",onChange:d=>{let l=d.target.files?.[0];
d.target.value="",l&&s(async()=>{e("doc",{seed:await Me(l)})})}}),(0,r.jsx)(i.Button,{variant:"outline",icon:(0,r.jsx)(i.IconUploadOutlineRegular,{size:16}),onClick:()=>a.current?.click(),children:"导入\
文件"})]})}function ha({team:e,rows:a,jump:n,page:s}){return(0,r.jsxs)("div",{className:"ye-list",children:[(0,r.jsxs)("div",{className:"ye-doc-row ye-table-head",children:[(0,r.jsx)("span",{children:s===
"doc"?"文档名称":"方案名称"}),(0,r.jsx)("span",{children:s==="doc"?"版本":"阶段"}),(0,r.jsx)("span",{children:s==="doc"?"评论":"评分"}),(0,r.jsx)("span",{children:"更新人"}),(0,r.jsx)(
"span",{children:"最近更新"})]}),a.map(t=>(0,r.jsxs)("button",{className:"ye-doc-row",onClick:()=>n(t),children:[(0,r.jsxs)("span",{className:"ye-row",children:[s==="doc"?(0,r.jsx)(i.IconFolderOpenOutlineRegular,
{size:17}):(0,r.jsx)(i.IconLightOutlineRegular,{size:17}),(0,r.jsxs)("span",{className:"ye-flex-title",children:[(0,r.jsx)("strong",{children:t.title}),t.excerpt&&(0,r.jsx)("span",{className:"ye-note",
children:t.excerpt})]})]}),(0,r.jsx)("span",{children:s==="doc"?"v"+t.version:(0,r.jsx)(be,{status:t.status})}),(0,r.jsx)("span",{children:s==="doc"?t.commentCount:t.score}),(0,r.jsxs)("span",{className:"\
ye-row",children:[(0,r.jsx)($,{name:A(e,t.updatedBy)}),(0,r.jsx)("span",{children:A(e,t.updatedBy)})]}),(0,r.jsx)("span",{children:Z(t.updatedAt)})]},t.id))]})}function _e({value:e}){return(0,r.jsxs)(
"span",{className:"ye-priority ye-"+e,title:se[e]+"优先级",children:[(0,r.jsxs)("span",{"aria-hidden":"true",children:[(0,r.jsx)("i",{}),(0,r.jsx)("i",{}),(0,r.jsx)("i",{})]}),se[e]]})}function Ve({
row:e}){return e.due?(0,r.jsxs)("span",{className:e.status!=="done"&&e.due<Se()?"ye-late":"",children:[e.due.slice(5)," 到期"]}):null}function fa({team:e,row:a,jump:n,canWrite:s}){let t=A(e,a.assignee);
return(0,r.jsxs)("button",{className:"ye-task",onClick:()=>n(a),draggable:s,onDragStart:d=>{d.dataTransfer.effectAllowed="move",d.dataTransfer.setData("application/x-teamspace-issue",a.id)},children:[
(0,r.jsxs)("span",{className:"ye-between ye-note",children:[(0,r.jsx)("span",{children:a.identifier}),(0,r.jsx)(_e,{value:a.priority})]}),(0,r.jsx)("strong",{children:a.title}),(0,r.jsxs)("span",{className:"\
ye-between ye-note",children:[(0,r.jsxs)("span",{className:"ye-row ye-assignee",children:[a.assignee&&(0,r.jsx)($,{name:t}),(0,r.jsx)("span",{children:t})]}),(0,r.jsx)(Ve,{row:a})]})]})}function ba({rows:e,
team:a,jump:n,create:s,canWrite:t,refresh:d,mode:l}){let[p,h]=(0,X.useState)(""),{error:c,run:g}=_(),u=(v,b)=>g(async()=>{!v||v.status===b||!t||(await z("issue.save",{id:v.id,version:v.version,status:b}),
await d())});return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)(R,{error:c}),l==="board"?(0,r.jsx)("div",{className:"ye-board","aria-label":"项目看板",children:Object.entries(ee).map(([v,b])=>{let f=e.
filter(k=>k.status===v);return(0,r.jsxs)("section",{"aria-label":b,className:"ye-col ye-"+v+(p===v?" ye-drag":""),onDragOver:k=>{t&&k.dataTransfer.types.includes("application/x-teamspace-issue")&&(k.preventDefault(),
h(v))},onDragLeave:k=>{k.currentTarget.contains(k.relatedTarget)||h("")},onDrop:k=>{k.preventDefault(),h(""),u(e.find(N=>N.id===k.dataTransfer.getData("application/x-teamspace-issue")),v)},children:[(0,r.jsxs)(
"div",{className:"ye-between ye-col-head",children:[(0,r.jsxs)("h3",{className:"ye-row",children:[(0,r.jsx)("span",{className:"ye-dot"}),b,(0,r.jsx)("span",{className:"ye-note",children:f.length})]}),
t&&(0,r.jsx)(I,{icon:i.IconPlusOutlineRegular,label:"在"+b+"中添加任务",onClick:()=>s("issue",{seed:{status:v}})})]}),f.map(k=>(0,r.jsx)(fa,{team:a,row:k,jump:n,canWrite:t},k.id))]},v)})}):(0,r.jsx)(
"div",{className:"ye-list",children:e.map(v=>(0,r.jsxs)("div",{className:"ye-issue-line",children:[(0,r.jsxs)("button",{className:"ye-task-link",onClick:()=>n(v),children:[(0,r.jsx)("span",{className:"\
ye-note",children:v.identifier}),(0,r.jsx)("strong",{children:v.title})]}),(0,r.jsx)(_e,{value:v.priority}),(0,r.jsx)("span",{children:A(a,v.assignee)}),(0,r.jsx)("span",{children:(0,r.jsx)(Ve,{row:v})}),
(0,r.jsx)(P,{label:v.identifier+" 状态",className:"ye-compact",items:ee,disabled:!t,value:v.status,onChange:b=>u(v,b)})]},v.id))})]})}function xa(e){let{team:a,canWrite:n,rows:s,projects:t,selected:d,
create:l,setProject:p,search:h,setSearch:c,jump:g}=e,[u,v]=(0,X.useState)("board"),[b,f]=(0,X.useState)(""),[k,N]=(0,X.useState)(""),[T,E]=(0,X.useState)(""),q=s.filter(L=>(!b||b===L.assignee)&&(!k||k===
L.priority)&&(!T||T===L.status)),j=s.filter(L=>L.status==="done").length,C=(0,r.jsx)(i.Button,{variant:d?"outline":"primary",icon:(0,r.jsx)(i.IconPlusOutlineRegular,{size:16}),onClick:()=>l("project"),
children:"新建项目"});return d?(0,r.jsxs)("div",{className:"ye-stack",children:[(0,r.jsxs)("div",{className:"ye-between ye-wrap",children:[(0,r.jsxs)("div",{className:"ye-row ye-project-picker",children:[
(0,r.jsx)(P,{label:"当前项目",value:d.id,items:le(t),onChange:L=>{p(L),c("")}}),(0,r.jsx)(I,{label:"项目详情",onClick:()=>g(d),icon:i.IconChevronRightOutlineRegular}),(0,r.jsxs)("span",{className:"\
ye-note",children:[j," / ",s.length," 已完成"]})]}),(0,r.jsxs)("div",{className:"ye-row",children:[n&&C,n&&(0,r.jsx)(i.Button,{variant:"primary",icon:(0,r.jsx)(i.IconPlusOutlineRegular,{size:16}),onClick:()=>l(
"issue"),children:"新建任务"})]})]}),(0,r.jsxs)("div",{className:"ye-between ye-wrap",children:[(0,r.jsxs)("div",{className:"ye-row ye-wrap ye-filters",children:[(0,r.jsx)(We,{...e}),(0,r.jsx)(P,{
label:"筛选负责人",value:b,items:{"":"所有负责人",[a.me.id]:"指派给我",...le(a.members.filter(L=>L.id!==a.me.id))},onChange:f}),(0,r.jsx)(P,{label:"筛选优先级",value:k,items:{"":"全部\
优先级",...se},onChange:N}),u==="list"&&(0,r.jsx)(P,{label:"筛选状态",value:T,items:{"":"所有状态",...ee},onChange:E})]}),(0,r.jsx)(fe,{label:"项目视图",id:"project",value:u,onChange:L=>{
v(L),E("")},items:{board:"看板",list:"列表"}})]}),q.length||!s.length&&!h&&u==="board"?(0,r.jsx)(ba,{...e,rows:q,mode:u}):(0,r.jsx)(ue,{icon:i.IconChecklistOutlineRegular,title:"没有匹配的任务",
description:"更换搜索词或清除筛选条件。"})]}):(0,r.jsx)(ue,{icon:i.IconChecklistOutlineRegular,title:"还没有项目",description:"为一组任务创建项目，指派负责人并跟进进度。",
children:n&&C})}function Xe(e){let{page:a,search:n,setSearch:s,lib:t,team:d,create:l,canWrite:p,selected:h,available:c,ctx:g}=e,u=a==="doc",[v,b]=(0,X.useState)(!1),[f,k]=(0,X.useState)(""),[N,T]=(0,X.useState)(
"recent"),[E,q]=(0,X.useState)(),[j,C]=(0,X.useState)(),L=n.trim(),D=a==="issue"?h?.id:void 0,B=!!(L||v||d.more);(0,X.useEffect)(()=>{if(!B){q(),C();return}let F=new AbortController,W=setTimeout(async()=>{
try{let Q=await z("search",{kind:a,libraryId:t.id,query:L,archived:v,projectId:D,limit:1e3},F.signal);F.signal.aborted||(q(Q),C())}catch(Q){F.signal.aborted||(C(Q),q())}},200);return()=>{clearTimeout(
W),F.abort()}},[d,L,v,a,t.id,D,B]);let M=(B?E?.items||[]:c).filter(F=>F.kind===a&&(!D||F.projectId===D)&&(!f||f===F.status));if(N==="score"&&M.sort((F,W)=>W.score-F.score),N==="name"&&M.sort((F,W)=>F.
title.localeCompare(W.title,"zh-CN")),a==="issue")return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)(R,{error:j}),(0,r.jsx)(xa,{...e,rows:M})]});let oe=v?"没有归档文档":u?"还没有文档":"还没有创新方\
案";return(0,r.jsxs)("div",{className:"ye-stack",children:[(0,r.jsxs)("div",{className:"ye-between ye-wrap",children:[(0,r.jsxs)("div",{className:"ye-row ye-wrap ye-filters",children:[(0,r.jsx)(We,{...e}),
!u&&(0,r.jsx)(P,{label:"阶段筛选",value:f,onChange:k,items:{"":"全部阶段",...de}}),(0,r.jsx)(P,{label:"排序",value:N,onChange:T,items:{recent:"最近更新",name:"按名称",...u?{}:{score:"\
评分优先"}}}),u&&(0,r.jsx)(I,{icon:i.IconArchiveOutlineRegular,"aria-pressed":v,onClick:()=>{b(!v),s("")},children:v?"返回文档":"已归档"})]}),p&&!v&&(0,r.jsxs)("div",{className:"ye-row ye-w\
rap",children:[u&&(0,r.jsx)(ga,{create:l}),(0,r.jsx)(i.Button,{variant:"primary",icon:(0,r.jsx)(i.IconPlusOutlineRegular,{size:16}),onClick:()=>l(a),children:u?"新建文档":"新建方案"})]})]}),(0,r.jsx)(
R,{error:j}),B&&!E&&!j?(0,r.jsx)("div",{role:"status",className:"ye-note",children:"正在检索…"}):M.length?(0,r.jsx)(ha,{...e,rows:M}):(0,r.jsx)(ue,{icon:u?i.IconFolderOpenOutlineRegular:i.IconLightOutlineRegular,
title:L||f?"没有匹配的结果":oe,description:L||f?"换个搜索词，或清除筛选条件。":v?"归档文档可以随时恢复。":u?"从一份会议纪要、操作规程或实验记录开始。":
"记录一个待解决的问题，引用资料，设计一次小试验。"}),E?.more&&(0,r.jsx)("div",{className:"ye-note",children:"还有更多结果，请缩小搜索范围。"}),(0,r.jsxs)("div",{
className:"ye-row ye-note ye-scope",children:[(0,r.jsx)(i.IconShieldOutlineRegular,{size:14}),t.title," · ",pe[t.access]," · ",M.length," ",u?"篇文档":"条方案"]})]})}var Y=require("react");var $e=require("@deepseek-ai/dsh-client-ui-primitives/client");var o=require("react/jsx-runtime"),Ye=require("react"),wa={code:{copyLabel:"复制",copiedLabel:"已复制"},footnotes:"脚注"};function Qe({body:e}){if(!e)return(0,o.jsx)("div",{className:"ye-note",
children:"暂无正文"});let a=e.replaceAll("![","！[");return(0,o.jsx)("div",{className:"ye-markdown",onClickCapture:n=>{let s=n.target.closest?.("a")?.getAttribute("href");s&&!/^(https?:|#)/i.test(
s)&&(n.preventDefault(),n.stopPropagation())},children:(0,o.jsx)($e.MarkdownText,{labels:wa,text:a,omitHtml:!0})})}function ka(e){let a=document.createElement("a");a.download=e.title.replace(/[/\\?%*:|"<>]/g,
"_").slice(0,120)+".md",a.href=URL.createObjectURL(new Blob([e.body],{type:"text/markdown;charset=utf-8"})),a.click(),setTimeout(()=>URL.revokeObjectURL(a.href),4e3)}function Na({item:e,team:a,draft:n,
setDraft:s,focus:t,update:d}){let{run:l,busy:p,error:h}=_(),c=we(e.access)&&!e.archived,g=n.match(/(?:^|\s)@([\p{L}\p{N}_-]*)$/u),u=a.libraries.find(f=>f.id===e.libraryId)?.readers??[],v=g?a.members.filter(
f=>u.includes(f.id)&&f.id!==a.me.id&&f.name.toLowerCase().startsWith(g[1].toLowerCase())).slice(0,8):[],b=()=>l(async()=>{let f=n.trim();f&&(await z("comment",{id:e.id,body:f}),s(""),await d())});return(0,o.jsxs)(
"section",{className:"ye-thread",children:[(0,o.jsxs)("h3",{children:["讨论 ",(0,o.jsx)("span",{className:"ye-note",children:e.comments.length})]}),e.comments.map(f=>(0,o.jsxs)("div",{className:"ye-\
comment",children:[(0,o.jsxs)("div",{className:"ye-row",children:[(0,o.jsx)($,{name:A(a,f.byId)}),(0,o.jsx)("strong",{children:A(a,f.byId)}),(0,o.jsx)("span",{className:"ye-note",children:Z(f.createdAt)})]}),
(0,o.jsx)("p",{children:f.body})]},f.id)),!e.comments.length&&(0,o.jsx)("p",{className:"ye-note",children:c?"输入 @ 提醒同事。":"还没有评论。"}),c&&(0,o.jsxs)("div",{className:"ye-compose\
r",children:[(0,o.jsx)("textarea",{ref:t,rows:3,"aria-label":"添加评论",maxLength:5e3,disabled:p,value:n,placeholder:"添加评论，@ 提醒成员",onChange:f=>s(f.target.value),onKeyDown:f=>{f.key===
"Enter"&&(f.ctrlKey||f.metaKey)&&!f.nativeEvent.isComposing&&(f.preventDefault(),b())}}),v.length>0&&(0,o.jsx)("div",{className:"ye-row ye-wrap",children:v.map(f=>(0,o.jsxs)(I,{onClick:()=>{s(n.slice(
0,n.lastIndexOf("@"))+"@"+f.name+" "),t.current?.focus()},children:["@",f.name]},f.id))}),(0,o.jsxs)("div",{className:"ye-between",children:[(0,o.jsx)(I,{label:"提及成员",onClick:()=>{s(n.trimEnd()+
(n.trim()?" ":"")+"@"),t.current?.focus()},children:"@"}),(0,o.jsx)(I,{variant:"primary",label:"发送评论",disabled:p||!n.trim(),icon:i.IconSendOutlineRegular,onClick:b,children:"发送"})]})]}),(0,o.jsx)(
R,{error:h})]})}function Ge(e){let{ids:a,byId:n}=e.sessions.list.getSnapshot(),s=new Set(e.workspaces.list.getSnapshot().archivedSessionIds);return a.map(t=>n[t]).filter(t=>t&&!t.blank&&!t.parentId&&t.
origin!=="subagent"&&!s.has(t.id))}function Ca({item:e,ctx:a,update:n,close:s}){let[t,d]=(0,Y.useState)(""),{run:l,busy:p,error:h}=_(),c=u=>l(async()=>{await z("session.bind",{id:e.id,sessionId:u.id}),
await n(),s()}),g=Ge(a).filter(u=>u.displayTitle.toLowerCase().includes(t.toLowerCase()));return(0,o.jsx)(ae,{title:"关联本机会话",close:s,busy:p,children:(0,o.jsxs)("div",{className:"ye-stack",
children:[(0,o.jsx)("span",{className:"ye-note",children:"团队只会看到你在跟进。会话标题和内容仅在本机可见。"}),(0,o.jsx)(i.Input,{placeholder:"搜索本机会话","data-modal\
-autofocus":!0,value:t,onChange:u=>d(u.target.value)}),(0,o.jsx)(R,{error:h}),(0,o.jsxs)("div",{className:"ye-choice-list",children:[g.map(u=>(0,o.jsxs)("button",{className:"ye-line",onClick:()=>c(u),
disabled:p,children:[(0,o.jsxs)("span",{className:"ye-row",children:[(0,o.jsx)(i.IconNewChatOutlineRegular,{size:16}),(0,o.jsx)("span",{children:u.displayTitle})]}),(0,o.jsx)("span",{className:"ye-not\
e",children:Z(u.updatedAt)})]},u.id)),!g.length&&(0,o.jsx)("p",{className:"ye-note",children:t?"没有匹配的会话。":"暂无可关联的会话，先用 DSH 跟进这条任务。"})]})]})})}function Ia({
team:e,ctx:a,item:n,nudge:s,update:t,ask:d}){let[l,p]=(0,Y.useState)(!1),[h,c]=(0,Y.useState)(!1),g=n.bindings.find(k=>k.local),u=g?.sessionId&&Ge(a).find(k=>k.id===g.sessionId),v=[...new Set(n.bindings.
filter(k=>!k.local).map(k=>k.memberId))],b=we(n.access),f=()=>a.uiWorkspace.openSession(u.id);return(0,o.jsxs)("div",{className:"ye-session-box ye-stack",children:[(0,o.jsxs)("div",{className:"ye-betw\
een",children:[(0,o.jsx)("h3",{children:"跟进会话"}),b&&(0,o.jsx)(I,{icon:i.IconLinkOutlineRegular,onClick:()=>p(!0),children:g?"更换关联":"关联本机会话"})]}),g&&(0,o.jsxs)("div",{className:"\
ye-stack ye-session",children:[u?(0,o.jsxs)(o.Fragment,{children:[(0,o.jsxs)("span",{className:"ye-row",children:[(0,o.jsx)(i.IconNewChatOutlineRegular,{size:16}),(0,o.jsx)("strong",{children:u.displayTitle})]}),
(0,o.jsx)(i.Button,{variant:"primary",onClick:f,children:"继续本机会话"})]}):(0,o.jsx)("p",{className:"ye-note",children:"本机会话已归档或不可用，可重新关联。"}),(0,o.jsx)(I,{onClick:()=>c(
!0),children:"解除关联"})]}),v.map(k=>(0,o.jsxs)("div",{className:"ye-between",children:[(0,o.jsxs)("span",{className:"ye-row",children:[(0,o.jsx)($,{name:A(e,k)}),k===e.me.id?"我在另一台设备跟进":
A(e,k)+" 正在跟进"]}),b&&k!==e.me.id&&(0,o.jsx)(I,{variant:"outline",onClick:()=>s(k),children:"催进度"})]},k)),n.details.assignee&&n.details.assignee!==e.me.id&&!v.includes(n.details.assignee)&&
b&&e.libraries.find(k=>k.id===n.libraryId)?.readers.includes(n.details.assignee)&&(0,o.jsx)(I,{variant:"outline",onClick:()=>s(n.details.assignee),children:"提醒负责人"}),!g&&b&&(0,o.jsx)(i.Button,
{variant:"outline",onClick:d,icon:(0,o.jsx)(i.IconNewChatOutlineRegular,{size:16}),children:"用 DSH 跟进"}),!n.bindings.length&&!b&&(0,o.jsx)("span",{className:"ye-note",children:"暂未关联会话"}),
l&&(0,o.jsx)(Ca,{item:n,ctx:a,update:t,close:()=>p(!1)}),h&&(0,o.jsx)(ce,{title:"解除本机关联？",description:"DSH 中的聊天记录会保留。",submit:"解除关联",close:()=>c(!1),act:async()=>{
await z("session.unbind",{id:n.id}),await t()}})]})}function Ce({id:e,version:a,team:n,jump:s,fallback:t}){let d=n.items.find(l=>l.id===e);return(0,o.jsxs)("button",{className:"ye-inline",onClick:()=>s(
d||{id:e},a),children:[(0,o.jsx)(i.IconLinkOutlineRegular,{size:14}),d?.identifier," ",d?.title||t,a?" · v"+a:""]})}function Sa({item:e,team:a,editable:n,jump:s,update:t,create:d,setDialog:l}){let p=e.
details,{run:h,busy:c,error:g}=_(),u=v=>h(async()=>{await z("issue.save",{id:e.id,version:e.version,status:v}),await t()});return e.kind==="issue"?(0,o.jsxs)("section",{className:"ye-facts",children:[
(0,o.jsxs)("div",{className:"ye-between",children:[(0,o.jsx)("span",{children:"状态"}),(0,o.jsx)(P,{label:"任务状态",items:ee,value:p.status,disabled:!n||c,onChange:u})]}),(0,o.jsxs)("div",{className:"\
ye-between",children:[(0,o.jsx)("span",{children:"负责人"}),(0,o.jsx)("strong",{children:A(a,p.assignee)})]}),(0,o.jsxs)("div",{className:"ye-between",children:[(0,o.jsx)("span",{children:"优先级"}),
(0,o.jsx)("strong",{children:se[p.priority]})]}),(0,o.jsxs)("div",{className:"ye-between",children:[(0,o.jsx)("span",{children:"截止日期"}),(0,o.jsx)("strong",{children:p.due||"未设置"})]}),(0,o.jsx)(
R,{error:g})]}):e.kind==="idea"?(0,o.jsxs)("section",{className:"ye-facts",children:[(0,o.jsxs)("div",{className:"ye-between",children:[(0,o.jsx)("span",{children:"阶段"}),(0,o.jsx)(be,{status:p.status})]}),
(0,o.jsxs)("div",{className:"ye-between",children:[(0,o.jsx)("span",{children:"综合评分"}),(0,o.jsxs)("strong",{children:[p.score," / 125"]})]}),(0,o.jsxs)("div",{className:"ye-note",children:["影响\
力 ",p.impact," × 把握程度 ",p.confidence," × 可行性 ",p.ease]}),p.issueId?(0,o.jsx)(Ce,{team:a,jump:s,id:p.issueId,fallback:"查看关联任务"}):n&&p.status!=="dropped"&&(0,o.jsx)(i.Button,
{variant:"primary",onClick:()=>l({type:"convert",item:e,libraryId:e.libraryId}),children:"转为项目任务"})]}):null}function za({item:e,team:a,jump:n,navigate:s}){let t=e.details,d=(p,h)=>(0,o.jsx)(
Ce,{team:a,jump:n,id:p,fallback:h},p),l=a.items.filter(p=>p.kind==="issue"&&p.projectId===e.id);return e.kind==="issue"?(0,o.jsxs)("div",{className:"ye-stack",children:[t.ideaId&&(0,o.jsxs)("div",{className:"\
ye-references",children:[(0,o.jsx)("h3",{children:"来源方案"}),d(t.ideaId,"查看方案")]}),t.dependsOn?.length>0&&(0,o.jsxs)("div",{className:"ye-references",children:[(0,o.jsx)("h3",{children:"\
前置任务"}),t.dependsOn.map(p=>d(p,"查看任务"))]})]}):e.kind==="project"?(0,o.jsxs)("div",{className:"ye-references",children:[(0,o.jsxs)("h3",{children:["项目任务 · ",l.length]}),l.map(p=>(0,o.jsxs)(
"div",{className:"ye-between",children:[d(p.id,"查看任务"),(0,o.jsx)(be,{status:p.status})]},p.id))]}):e.kind==="idea"?(0,o.jsxs)(o.Fragment,{children:[[["hypothesis","改进假设"],["experiment",
"验证方法"],["criteria","验收标准"],["outcome","验证结果"]].filter(([p])=>t[p]).map(([p,h])=>(0,o.jsxs)("section",{className:"ye-result",children:[(0,o.jsx)("h3",{children:h}),(0,o.jsx)(Qe,
{body:t[p]})]},p)),t.sources.length>0&&(0,o.jsxs)("section",{className:"ye-references",children:[(0,o.jsx)("h3",{children:"引用文档"}),t.sources.map(p=>(0,Ye.createElement)(Ce,{...p,key:p.id,team:a,
jump:n,fallback:"查看引用版本"}))]})]}):null}function Da({item:e,team:a,close:n,jump:s}){return(0,o.jsx)(ae,{title:"版本历史",close:n,children:(0,o.jsx)("div",{className:"ye-choice-list",children:e.
history.map((t,d)=>(0,o.jsxs)("button",{className:"ye-line",onClick:()=>{n(),s(e,d?t.version:void 0,!0)},children:[(0,o.jsxs)("span",{className:"ye-row",children:[(0,o.jsxs)("strong",{children:["v",t.
version]}),A(a,t.updatedBy),!d&&(0,o.jsx)(i.Tag,{tone:"success",children:"当前版本"})]}),(0,o.jsx)("span",{className:"ye-note",children:Z(t.updatedAt)})]},t.version))})})}function Je(e){let{ctx:a,
team:n,refresh:s,jump:t,back:d,create:l,target:p,setDialog:h}=e,[c,g]=(0,Y.useState)(),[u,v]=(0,Y.useState)(),[b,f]=(0,Y.useState)(!1),[k,N]=(0,Y.useState)(),[T,E]=(0,Y.useState)(""),q=(0,Y.useRef)(),
j=(0,Y.useRef)(0),C=async()=>{let re=++j.current;try{let S=await z("get",{id:p.id,version:p.version});re===j.current&&(g(S),v())}catch(S){re===j.current&&(v(S),[401,403,404].includes(S.status)&&g())}};
(0,Y.useEffect)(()=>(C(),()=>{j.current++}),[p,n]);let L=re=>{E(S=>(S.trimEnd()?S.trimEnd()+`
`:"")+"@"+A(n,re)+" 请更新一下进度，有需要协助的地方吗？"),q.current?.focus()},D=()=>{let re={doc:"请概括要点，标出待验证的信息。",idea:"请评估方案，给出下一轮验证计划。",
issue:"请先用 teamspace_bind 把当前会话关联到此任务，再梳理下一步和阻碍。",project:"请整理未完成的任务和阻碍。"}[c.kind];a.uiWorkspace.startSession(void 0,{prompt:"\
请用 teamspace_read 读取团队空间中的 "+(c.identifier||c.id)+"。"+re,whenDraftExists:"append"})},B=(0,o.jsx)(I,{icon:i.IconChevronLeftOutlineRegular,onClick:d,children:"返回"});if(!c)return(0,o.jsxs)(
"div",{className:"ye-stack",children:[B,u?(0,o.jsx)(R,{error:u}):(0,o.jsx)("span",{role:"status",children:"正在读取…"})]});let M=c.kind==="doc",oe=c.kind==="idea",F=c.kind==="issue",W=p.version!==
void 0&&c.history[0]?.version!==p.version,Q=me(c.access)&&!c.archived&&!W&&!(oe&&c.details.issueId),ve=async()=>{await z("doc.restore",{id:c.id,version:c.history[0].version,restoreVersion:p.version}),
await s(),t(c,void 0,!0)},ie=async()=>{await z("archive",{id:c.id,version:c.version,archived:!c.archived}),await s(),d()};return(0,o.jsxs)("div",{className:"ye-stack",children:[(0,o.jsxs)("div",{className:"\
ye-between ye-wrap",children:[(0,o.jsxs)("div",{className:"ye-row",children:[B,(0,o.jsxs)("span",{className:"ye-note",children:[c.identifier||ye[c.kind]," · v",c.version]}),!!c.archived&&(0,o.jsx)(i.Tag,
{children:"已归档"})]}),(0,o.jsxs)("div",{className:"ye-row ye-wrap ye-tools",children:[M&&(0,o.jsx)(I,{icon:i.IconDownloadOutlineRegular,label:"导出 Markdown",onClick:()=>ka(c)}),M&&(0,o.jsx)(I,
{icon:i.IconClockOutlineRegular,onClick:()=>f(!0),children:"版本历史"}),M&&!W&&me(c.access)&&(0,o.jsx)(I,{icon:i.IconArchiveOutlineRegular,onClick:()=>N("archive"),children:c.archived?"移出归档":
"归档"}),!F&&!W&&!c.archived&&(0,o.jsx)(I,{icon:i.IconNewChatOutlineRegular,variant:"outline",onClick:D,children:"询问 DSH"}),Q&&M&&(0,o.jsx)(I,{variant:"outline",icon:i.IconLightOutlineRegular,onClick:()=>l(
"idea",{seed:{sourceIds:[c.id]}}),children:"基于文档提方案"}),Q&&(0,o.jsxs)(I,{icon:i.IconEditOutlineRegular,variant:"primary",onClick:()=>l(c.kind,{item:c}),children:["编辑",ye[c.kind]]})]})]}),
(0,o.jsx)(R,{error:u}),W&&(0,o.jsxs)("div",{className:"ye-panel ye-between",children:[(0,o.jsxs)("span",{children:["正在查看历史版本 v",c.version]}),(0,o.jsxs)("div",{className:"ye-row",children:[
(0,o.jsx)(I,{onClick:()=>t(c,void 0,!0),children:"查看最新版"}),!c.archived&&me(c.access)&&(0,o.jsx)(I,{variant:"outline",onClick:()=>N("restore"),children:"恢复此版本"})]})]}),(0,o.jsxs)("d\
iv",{className:"ye-detail",children:[(0,o.jsxs)("article",{className:"ye-article",children:[(0,o.jsx)("h2",{children:c.title}),(0,o.jsxs)("div",{className:"ye-note ye-row",children:[(0,o.jsx)($,{name:A(
n,c.updatedBy)}),A(n,c.updatedBy)," · ",Z(c.updatedAt)," 更新 · ",pe[c.access]]}),M&&c.details.file&&(0,o.jsx)(He,{item:c}),(0,o.jsx)(Qe,{body:c.body}),(0,o.jsx)(za,{...e,item:c})]}),(0,o.jsxs)("a\
side",{children:[(0,o.jsx)(Sa,{...e,item:c,editable:Q,update:C}),F&&(0,o.jsx)(Ia,{ctx:a,item:c,team:n,nudge:L,ask:D,update:C}),(0,o.jsx)(Na,{item:c,team:n,update:C,focus:q,draft:T,setDraft:E})]})]}),b&&
(0,o.jsx)(Da,{item:c,team:n,jump:t,close:()=>f(!1)}),k==="restore"&&(0,o.jsx)(ce,{title:"恢复这个版本？",description:"将复制所选内容生成一个新版本，保留全部历史。",submit:"\
确认恢复",close:()=>N(),act:ve}),k==="archive"&&(0,o.jsx)(ce,{title:c.archived?"恢复这篇文档？":"将文档归档？",description:c.archived?"这篇文档会重新出现在文档列表中。":
"归档后暂时不能编辑，仍可从已归档列表找回。",submit:c.archived?"确认恢复":"确认归档",close:()=>N(),act:ie})]})}var Ze=`.ye-space,.ye-dialog{--ye-text: var(--dsw-alias-label-primary);--ye-muted: var(--dsw-alias-label-secondary);--ye-faint: var(--dsw-alias-label-tertiary);--ye-line: var(--dsw-alias-border-l2);--\
ye-outline: var(--dsw-alias-border-l4);--ye-hover: var(--dsw-alias-interactive-bg-hover);--ye-shade: var(--dsw-alias-bg-module-platform);--ye-card: var(--dsw-alias-bg-layer-1);--ye-blue: var(--dsw-ali\
as-state-business-primary);--ye-ok: var(--dsw-alias-state-success-primary);--ye-warn: var(--dsw-alias-state-warn-primary);--ye-red: var(--dsw-alias-state-error-primary);--ye-r: var(--dsw-radius-md);--\
ye-lg: var(--dsw-radius-lg);color:var(--ye-text);font-size:14px;line-height:1.6;min-width:0;text-align:left}.ye-space{background:var(--dsw-alias-bg-base);width:100%;min-height:0;height:100%;overflow:a\
uto;container-type:inline-size}.ye-space *,.ye-dialog *{box-sizing:border-box}.ye-space h1,.ye-space h2,.ye-space h3,.ye-dialog h3,.ye-space p{margin:0}.ye-space h1{font-size:20px;font-weight:500;line\
-height:28px}.ye-space h2{font-size:16px;font-weight:500;line-height:24px}.ye-space h3,.ye-dialog h3{font-size:14px;font-weight:500;line-height:22px}.ye-space strong,.ye-dialog strong{font-weight:500}\
.ye-space button,.ye-dialog button{cursor:pointer}.ye-space button:disabled,.ye-dialog button:disabled{cursor:default}.ye-space svg,.ye-dialog svg{flex-shrink:0}.ye-space button:focus-visible,.ye-dial\
og button:focus-visible{outline:2px solid var(--ye-blue);outline-offset:2px}.ye-row,.ye-between,.ye-line,.ye-head,.ye-nav{display:flex;align-items:center;gap:8px;min-width:0}.ye-row>*{min-width:0}.ye-\
between,.ye-head,.ye-nav,.ye-line{justify-content:space-between}.ye-line{gap:12px;min-height:50px;padding:9px 0;border-bottom:1px solid var(--ye-line)}.ye-line:last-child{border-bottom:none}.ye-grow{f\
lex:1;min-width:0}.ye-wrap{flex-wrap:wrap}.ye-center{justify-content:center}.ye-stack{display:flex;flex-direction:column;gap:16px;min-width:0}.ye-note,.ye-field small,.ye-error{color:var(--ye-muted);f\
ont-size:13px;font-weight:400;line-height:20px;overflow-wrap:anywhere}.ye-error{color:var(--ye-red)}.ye-warning{margin-block:14px;flex-wrap:wrap}.ye-panel{padding:16px;border:1px solid var(--ye-line);\
border-radius:var(--ye-lg)}.ye-pair,.ye-host-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.ye-host-fields{grid-template-columns:minmax(0,1fr) 104px}.ye-field{min-width:0;\
display:flex;flex-direction:column;gap:6px;font-size:14px;line-height:22px}.ye-area,.ye-select{display:block;max-width:100%;min-width:0;box-sizing:border-box;border:.5px solid var(--ye-outline);border\
-radius:var(--ye-r);color:inherit;background:var(--ye-card);font:inherit;outline:none}.ye-area{width:100%;padding:9px 11px;resize:vertical;line-height:1.65;min-height:66px;user-select:text}.ye-code{fo\
nt-size:12px;line-height:18px;word-break:break-all;font-family:ui-monospace,monospace}.ye-select{height:32px;padding:0 8px;cursor:pointer;text-overflow:ellipsis}.ye-select:disabled{opacity:.7;cursor:d\
efault}.ye-select:focus-visible,.ye-area:focus{border-color:var(--ye-blue);box-shadow:0 0 0 1px var(--ye-blue)}.ye-area::placeholder{color:var(--ye-faint)}.ye-welcome{display:flex;align-items:center;j\
ustify-content:center;min-height:100%;padding:calc(40px + var(--dsh-frame-top-clearance, 0px)) 24px 56px}.ye-onboard{width:min(416px,100%);margin:auto;display:flex;flex-direction:column;gap:20px}.ye-m\
ark,.ye-empty-icon{display:grid;place-items:center;align-self:center;color:var(--ye-blue);width:54px;height:54px;border-radius:18px;background:color-mix(in srgb,var(--ye-blue) 9%,transparent)}.ye-onbo\
ard h1,.ye-onboard p{text-align:center}.ye-onboard h1{font-size:23px;line-height:32px;letter-spacing:.01em;margin-top:-3px}.ye-onboard p{font-size:14px;margin-top:-14px;color:var(--ye-muted);margin-bo\
ttom:5px}.ye-onboard>.ye-note{justify-content:center;text-align:center;margin-top:-6px}.ye-onboard .ye-field>span:has(input),.ye-onboard .ye-select{height:36px}.ye-onboard form>button{margin-top:4px;h\
eight:38px}.ye-shell{width:100%;min-height:100%;max-width:1520px;margin:0 auto;padding:calc(28px + var(--dsh-frame-top-clearance, 0px)) clamp(22px,3.5vw,52px) 42px}.ye-head{margin-bottom:18px;gap:16px\
}.ye-head h1,.ye-user>span:last-child{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.ye-state{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;font-size:12px;line-height:1\
8px;color:var(--ye-muted)}.ye-dot{width:7px;height:7px;background:var(--ye-ok);border-radius:50%;display:inline-block;flex:none}.ye-dot.ye-off{background:var(--ye-red)}.ye-team-title{gap:14px}.ye-cont\
rols{flex:none;gap:10px}.ye-user{max-width:130px;font-size:13px;gap:6px;margin-left:4px}.ye-avatar{background:color-mix(in srgb,var(--ye-blue) 10%,var(--ye-card));color:var(--ye-blue);font-size:12px;d\
isplay:inline-grid;place-items:center;flex:none;border-radius:50%;height:24px;width:24px;font-weight:500}.ye-count{min-width:17px;line-height:17px;padding:0 5px;background:var(--ye-blue);color:var(--d\
sw-alias-label-primary-foreground);border-radius:10px;font-size:11px}.ye-nav{gap:10px;border-bottom:1px solid var(--ye-line);margin-bottom:22px}.ye-nav nav{display:flex;gap:22px;flex:none}.ye-nav nav \
button{display:inline-flex;background:transparent;align-items:center;gap:7px;position:relative;white-space:nowrap;padding:10px 1px 13px;color:var(--ye-muted);font:inherit;border:0}.ye-nav nav button:h\
over,.ye-nav nav button[aria-current]{color:var(--ye-text)}.ye-nav nav button[aria-current]{font-weight:500}.ye-nav nav button[aria-current]:after{content:"";position:absolute;bottom:-1px;left:0;right\
:0;height:2px;background:currentColor;border-radius:1px}.ye-lib{gap:3px;padding-bottom:4px}.ye-lib .ye-select{font-size:13px;max-width:196px;border-color:transparent;background:transparent}.ye-lib .ye\
-select:hover{background:var(--ye-hover)}.ye-empty{min-height:340px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:44px 18px;text-align:center}.ye-empty \
p{color:var(--ye-muted);max-width:430px;margin-bottom:6px}.ye-empty-icon{margin-bottom:7px;color:var(--ye-muted);background:var(--ye-shade)}.ye-dialog[role=dialog]{width:min(500px,100%);max-height:100\
%}.ye-dialog.ye-wide[role=dialog]{width:min(720px,100%)}.ye-dialog .ye-dialog-scroll{min-height:0;overflow-y:auto;overscroll-behavior:contain}.ye-dialog .ye-dialog-scroll h2{font-size:16px}@container \
(max-width:720px){.ye-nav{flex-wrap:wrap-reverse}.ye-lib{padding-bottom:0}.ye-state,.ye-user>span:last-child{display:none}.ye-nav nav{gap:16px}.ye-controls{gap:5px}.ye-team-title{max-width:55%}}@conta\
iner (max-width:480px){.ye-head{flex-wrap:wrap;gap:10px}.ye-team-title{max-width:100%}.ye-shell{padding-inline:16px}.ye-nav nav{gap:12px}.ye-nav nav button{font-size:13px;gap:4px}.ye-nav nav button>sv\
g{display:none}}@media(max-width:560px){.ye-pair{grid-template-columns:1fr}}
`;var ea=`.ye-filters .ye-select,.ye-select.ye-compact{font-size:13px;border-color:var(--ye-line)}.ye-filters .ye-select{max-width:144px}.ye-search{width:230px;max-width:100%}.ye-project-picker .ye-sele\
ct{font-weight:500;max-width:min(320px,65vw);font-size:15px}.ye-project-picker{flex-wrap:wrap}.ye-list{width:100%;overflow:hidden;border-top:1px solid var(--ye-line)}.ye-list button,.ye-inline,.ye-cho\
ice-list button,.ye-task{display:flex;align-items:center;font:inherit;border:0;gap:8px;background:transparent;color:inherit;padding:0;text-align:left;min-width:0;border-radius:var(--ye-r)}.ye-list .ye\
-doc-row{width:100%;display:grid;align-items:center;gap:14px;text-align:left;padding:13px 10px;grid-template-columns:minmax(160px,1fr) 90px 64px minmax(75px,120px) 112px;font-size:13px;color:var(--ye-\
muted);border-bottom:1px solid var(--ye-line);border-radius:0}.ye-doc-row>span{min-width:0}.ye-doc-row>span:not(:first-child)>span:last-child,.ye-flex-title>*,.ye-assignee>span:last-child,.ye-issue-li\
ne .ye-task-link>strong,.ye-issue-line>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ye-doc-row .ye-row>svg{color:var(--ye-muted)}.ye-doc-row>span:first-child{font-size:14px;color:va\
r(--ye-text);gap:10px}.ye-list .ye-table-head,.ye-table-head>span:first-child{color:var(--ye-muted);font-size:12px}.ye-list .ye-table-head{padding-block:9px}.ye-flex-title{display:flex;flex-direction:\
column;gap:2px}.ye-doc-row .ye-avatar{height:21px;width:21px;font-size:11px}.ye-list button.ye-doc-row:hover,.ye-list button.ye-notification:hover,.ye-issue-line:hover,.ye-choice-list button:hover{bac\
kground:var(--ye-hover)}.ye-doc-row:focus-visible,.ye-notification:focus-visible{outline-offset:-2px!important}.ye-list .ye-notification{width:100%;border-radius:0;gap:13px;border-bottom:1px solid var\
(--ye-line);padding:15px 12px}.ye-notification .ye-grow>*{display:block;overflow-wrap:anywhere}.ye-notification .ye-snippet{margin-top:2px;white-space:pre-wrap}.ye-notification>.ye-note{white-space:no\
wrap}.ye-read{visibility:hidden}.ye-new{background:var(--ye-blue)}.ye-scope{margin-top:4px;font-size:12px}.ye-board{display:grid;grid-template-columns:repeat(5,minmax(174px,1fr));gap:10px;align-items:\
stretch;min-height:clamp(260px,calc(100vh - 290px),1024px);overflow-x:auto;padding-bottom:12px;scroll-snap-type:x proximity}.ye-col{background:var(--ye-shade);border-radius:var(--ye-lg);padding:10px 9\
px;display:flex;flex-direction:column;gap:9px;min-width:0;scroll-snap-align:start}.ye-col.ye-drag{box-shadow:inset 0 0 0 1.5px var(--ye-blue)}.ye-col-head{padding:0 0 0 4px;min-height:28px}.ye-col-hea\
d h3{font-size:13px;gap:7px}.ye-col-head .ye-note{font-size:12px}.ye-col-head button{width:25px;color:var(--ye-muted)}.ye-col .ye-dot{width:9px;height:9px;position:relative}.ye-backlog .ye-dot{backgro\
und:none;border:1.5px dashed var(--ye-muted)}.ye-todo .ye-dot{background:none;border:1.5px solid var(--ye-muted)}.ye-in_progress .ye-dot{background:linear-gradient(to right,transparent 50%,var(--ye-bl\
ue) 50%);border:1.5px solid var(--ye-blue)}.ye-blocked .ye-dot{background:var(--ye-warn)}.ye-done .ye-dot{background:var(--ye-ok)}.ye-task{background:var(--ye-card);border:1px solid var(--ye-line);pad\
ding:12px;gap:8px;align-items:stretch;flex-direction:column;box-shadow:0 1px 2px color-mix(in srgb,var(--ye-text) 3%,transparent);word-break:break-word}.ye-task[draggable=true]{cursor:grab}.ye-task[dr\
aggable=true]:active{cursor:grabbing}.ye-task .ye-note,.ye-task .ye-priority,.ye-priority{font-size:12px}.ye-task strong{font-size:14px;line-height:21px;display:-webkit-box;overflow:hidden;-webkit-box\
-orient:vertical;-webkit-line-clamp:4}.ye-task:hover{border-color:var(--ye-outline);box-shadow:0 2px 5px color-mix(in srgb,var(--ye-text) 6%,transparent)}.ye-task .ye-avatar{height:20px;width:20px;fon\
t-size:11px}.ye-assignee{gap:5px}.ye-assignee+span{white-space:nowrap}.ye-priority{display:inline-flex;align-items:center;color:var(--ye-muted);gap:5px}.ye-priority>span{display:inline-flex;align-item\
s:flex-end;gap:2px}.ye-priority i{height:3px;width:2.5px;background:currentColor;border-radius:1px}.ye-priority i:nth-child(2){height:6px}.ye-priority i:last-child{height:9px}.ye-low i:not(:first-chil\
d),.ye-medium i:last-child{opacity:.2}.ye-high{color:var(--dsw-alias-state-warn-label)}.ye-urgent,.ye-late{color:var(--ye-red)}.ye-issue-line{display:grid;grid-template-columns:minmax(200px,1fr) 68px \
86px 100px 96px;gap:10px;padding:10px;align-items:center;font-size:13px;border-bottom:1px solid var(--ye-line)}.ye-issue-line .ye-task-link{font-size:14px;gap:13px;padding:4px 0}.ye-issue-line .ye-tas\
k-link .ye-note{white-space:nowrap}@container (max-width:760px){.ye-list .ye-doc-row{grid-template-columns:minmax(130px,1fr) 76px 90px 108px;gap:8px}.ye-doc-row>span:nth-child(3){display:none}.ye-issu\
e-line{grid-template-columns:minmax(150px,1fr) 58px 70px 88px}.ye-issue-line>span:nth-child(4){display:none}}@container (max-width:530px){.ye-list .ye-doc-row{grid-template-columns:minmax(100px,1fr) 7\
2px}.ye-doc-row>span:nth-child(n+3),.ye-issue-line>span,.ye-notification>.ye-note{display:none}.ye-issue-line{grid-template-columns:minmax(115px,1fr) 88px}.ye-search{width:100%}}
`;var aa=`.ye-detail{display:grid;grid-template-columns:minmax(0,1fr) clamp(270px,30%,350px);gap:clamp(24px,3vw,44px)}.ye-detail>aside{border-left:1px solid var(--ye-line);padding-left:clamp(18px,2vw,30\
px);min-height:400px;min-width:0}.ye-article{padding:3px 0;min-width:0;overflow-wrap:anywhere}.ye-article>h2{font-weight:550;font-size:24px;line-height:1.4;margin-bottom:10px;user-select:text}.ye-arti\
cle>.ye-note{margin-bottom:24px}.ye-markdown{user-select:text;max-width:100%;overflow:auto;font-size:15px;line-height:1.75}.ye-markdown p{margin-block:0 12px}.ye-markdown :is(h1,h2,h3){font-weight:550\
;line-height:1.45;margin:18px 0 10px}.ye-markdown h1{font-size:20px}.ye-markdown h2{font-size:18px}.ye-markdown h3{font-size:16px}.ye-markdown ul,.ye-markdown ol{padding-inline-start:22px}.ye-markdown\
>:first-child>:first-child{margin-top:0}.ye-markdown a{color:var(--ye-blue)}.ye-result{padding-top:14px}.ye-result h3,.ye-references h3{color:var(--ye-muted);font-size:13px;margin-bottom:8px}.ye-refer\
ences{margin-top:20px;display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding-top:16px;border-top:1px solid var(--ye-line)}.ye-references>.ye-between{width:100%}.ye-inline{color:var(\
--ye-blue);overflow-wrap:anywhere}.ye-inline:hover{text-decoration:underline}.ye-thread,.ye-session-box,.ye-facts{display:flex;flex-direction:column;gap:13px;min-width:0;overflow-wrap:anywhere}.ye-thr\
ead h3,.ye-session-box h3{font-size:14px}.ye-facts,.ye-session-box{padding-bottom:20px;margin-bottom:20px;border-bottom:1px solid var(--ye-line)}.ye-facts .ye-between>span:first-child{color:var(--ye-m\
uted)}.ye-facts .ye-between{font-size:13px}.ye-facts select{height:28px}.ye-session{gap:5px}.ye-session .ye-row{margin-bottom:6px}.ye-comment{padding-block:3px;min-width:0}.ye-comment .ye-note{font-si\
ze:12px;margin-left:auto;white-space:nowrap}.ye-comment p{white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;margin:6px 0 0 32px}.ye-composer{display:flex;flex-direction:column;gap:6px;paddi\
ng:10px;border:1px solid var(--ye-outline);border-radius:var(--ye-lg)}.ye-composer:focus-within{border-color:var(--ye-blue)}.ye-composer textarea{border:0;resize:vertical;outline:none;background:none;\
font:inherit;color:inherit;padding:1px 2px;min-height:56px;user-select:text}.ye-composer textarea::placeholder{color:var(--ye-faint)}.ye-dialog .ye-topfields{align-items:flex-start;gap:14px}.ye-topfie\
lds>label:first-child{flex:1}.ye-topfields>label:nth-child(2){width:128px}.ye-footer{width:100%;align-items:center}.ye-footer button{flex:none}.ye-three{display:grid;grid-template-columns:repeat(3,min\
max(0,1fr));gap:12px}.ye-document{min-height:210px;max-height:52vh;line-height:1.7}.ye-comparison{max-height:180px;overflow:auto;white-space:pre-wrap;user-select:text;overflow-wrap:anywhere}.ye-choice\
{max-width:100%;color:var(--ye-text)}.ye-choice>summary{cursor:pointer;font-weight:500}.ye-choice>div{margin-top:8px;max-height:142px;overflow-y:auto}.ye-choice label{padding-block:4px;overflow-wrap:a\
nywhere}.ye-choice-list button{border-bottom:1px solid var(--ye-line);font-size:14px;border-radius:0;width:100%;padding:10px 6px}.ye-choice-list .ye-row>span:last-child{overflow-wrap:anywhere}.ye-choi\
ce-list .ye-note{white-space:nowrap}@container (max-width:780px){.ye-detail{grid-template-columns:minmax(0,1fr);gap:18px}.ye-detail>aside{border-left:0;border-top:1px solid var(--ye-line);padding:18px\
 0;min-height:0}.ye-article>h2{font-size:21px}.ye-tools{gap:4px}}@media(max-width:600px){.ye-three{grid-template-columns:minmax(0,1fr)}.ye-topfields{flex-wrap:wrap}.ye-topfields>label:first-child{min-\
width:140px}.ye-footer{flex-wrap:wrap}}.ye-original{margin:0 0 18px}.ye-preview img{display:block;width:100%;height:auto;border:1px solid var(--ye-line);background:#fff}
`;var w=require("react/jsx-runtime"),Ea=["slots","uiWorkspace","sessions","workspaces"],ta="yuanease-teamspace";function Ra(e){e.slots.inject("sidebar.panellist",()=>e.slots.register({name:"sidebar.pane\
llist",id:ta,order:5,label:()=>"团队空间"},Ta)),e.slots.inject("main",()=>e.slots.register({name:"main",key:ta},()=>(0,w.jsx)(Ba,{ctx:e})))}function Ta({size:e}){let[a,n]=(0,U.useState)(0);return(0,U.useEffect)(
()=>{let s=new AbortController,t=async()=>{if(!(document.hidden||document.querySelector(".ye-space")))try{if(!(await z("status",{},s.signal)).connected)return n(0);let{unread:p}=await z("unread",{},s.
signal);n(p)}catch{n(0)}},d=p=>n(p.detail);t();let l=setInterval(t,15e3);return window.addEventListener("ye-unread",d),document.addEventListener("visibilitychange",t),()=>{s.abort(),clearInterval(l),window.
removeEventListener("ye-unread",d),document.removeEventListener("visibilitychange",t)}},[]),(0,w.jsxs)("span",{style:{position:"relative",display:"inline-flex"},children:[(0,w.jsx)(i.IconUsersOutlineRegular,
{size:e}),a>0&&(0,w.jsx)("span",{"aria-label":a+" 条未读",style:{position:"absolute",right:-2,top:-2,background:"var(--dsw-alias-state-business-primary)",width:6,height:6,borderRadius:"50%"}})]})}function Ba({
ctx:e}){let[a,n]=(0,U.useState)(),[s,t]=(0,U.useState)(),[d,l]=(0,U.useState)(),p=(0,U.useRef)(0),h=(0,U.useRef)(!1),c=(0,U.useCallback)(async g=>{let u=++p.current;h.current=!0;try{let v=g||await z("\
status");if(p.current!==u)return;n(v);let b=v.connected?await ze(z):null;if(p.current!==u)return;t(b),l(),window.dispatchEvent(new CustomEvent("ye-unread",{detail:b?.unread||0}))}catch(v){if(p.current!==
u)return;l(v),(v.status===401||v.status===403)&&t(null)}finally{p.current===u&&(h.current=!1)}},[]);return(0,U.useEffect)(()=>{c();let g=()=>{!document.hidden&&!h.current&&c()},u=setInterval(g,6e3);return document.
addEventListener("visibilitychange",g),()=>{p.current++,clearInterval(u),document.removeEventListener("visibilitychange",g)}},[c]),(0,w.jsxs)("div",{className:"ye-space",children:[(0,w.jsx)("style",{children:Ze+
ea+aa}),d&&!s?(0,w.jsx)("div",{className:"ye-welcome",children:(0,w.jsxs)("div",{className:"ye-onboard",children:[(0,w.jsx)("h1",{children:"连接团队空间"}),a?.connected?(0,w.jsx)(ke,{status:a,error:d,
onReady:c,refresh:()=>c()}):(0,w.jsxs)(w.Fragment,{children:[(0,w.jsx)(R,{error:d}),(0,w.jsx)(i.Button,{onClick:()=>c(),children:"重试"})]})]})}):a&&!a.connected?(0,w.jsx)(Le,{status:a,onReady:c}):s?
(0,w.jsx)(Aa,{ctx:e,team:s,status:a,error:d,refresh:c},s.me.deviceId):(0,w.jsx)("div",{className:"ye-empty",role:"status",children:"正在连接团队空间…"})]})}var Fa={doc:i.IconFolderOpenOutlineRegular,
idea:i.IconLightOutlineRegular,issue:i.IconChecklistOutlineRegular,inbox:i.IconSendOutlineRegular};function Aa({ctx:e,team:a,status:n,error:s,refresh:t}){let[d,l]=(0,U.useState)("doc"),[p,h]=(0,U.useState)(),
[c,g]=(0,U.useState)(),[u,v]=(0,U.useState)(),[b,f]=(0,U.useState)(""),[k,N]=(0,U.useState)(""),[T,E]=(0,U.useState)(""),[q,j]=(0,U.useState)([]),C=a.libraries.find(x=>x.id===p)||a.libraries[0],L=c?.kind||
a.items.find(x=>x.id===c?.id)?.kind,D=L==="project"?"issue":L||d,B=a.items.filter(x=>x.libraryId===C?.id),M=B.filter(x=>x.kind==="project"),oe=M.find(x=>x.id===b)||M[0],F=me(C?.access),W=()=>v(),Q=(x,J,ne=!1)=>{
x.libraryId&&h(x.libraryId),x.projectId&&f(x.projectId),ne||j(ge=>[...ge,c]),g({id:x.id,kind:x.kind,libraryId:x.libraryId,version:J}),W()},ve=()=>{q.at(-1)?.libraryId&&h(q.at(-1).libraryId),g(q.at(-1)),
j(q.slice(0,-1))};function ie(x,J=C?.id){l(x),h(J),N(""),j([]),g(),W()}let G={ctx:e,team:a,status:n,lib:C,available:B,canWrite:F,projects:M,selected:oe,page:d,search:k,setSearch:N,setProject:f,setDialog:v,
create:(x,J={})=>v({type:"editor",kind:x,libraryId:C?.id,...J}),close:W,refresh:t,jump:Q,navigate:ie,saved:async x=>{W(),await t(),x.kind==="project"?(f(x.id),ie("issue",x.libraryId)):c?.id===x.id?Q(x,
void 0,!0):(x.kind==="issue"&&f(x.projectId),u?.type==="convert"?(l("issue"),N(""),h(x.libraryId),j([]),g({id:x.id,kind:x.kind,libraryId:x.libraryId})):Q(x))},back:ve};return(0,U.useEffect)(()=>{if(T){
let x=setTimeout(()=>E(""),3500);return()=>clearTimeout(x)}},[T]),(0,U.useEffect)(()=>{(c?.libraryId&&!a.libraries.some(x=>x.id===c.libraryId)||u?.libraryId&&!a.libraries.some(x=>x.id===u.libraryId))&&
(ie("doc"),E("对该资料库的访问权已变更。"))},[a]),(0,w.jsxs)("div",{className:"ye-shell",children:[(0,w.jsxs)("header",{className:"ye-head",children:[(0,w.jsxs)("div",{className:"ye-row y\
e-team-title",children:[(0,w.jsx)("h1",{title:a.team,children:a.team}),(0,w.jsxs)("span",{className:"ye-state",title:n.host+":"+n.port,children:[(0,w.jsx)("span",{className:"ye-dot"+(s?" ye-off":"")}),
s?"连接中断":n.hosting?"本机托管":"已连接"]})]}),(0,w.jsxs)("div",{className:"ye-row ye-controls",children:[(0,w.jsxs)(I,{label:"收件箱",icon:i.IconSendOutlineRegular,onClick:()=>ie("inb\
ox"),"aria-pressed":d==="inbox"&&!c,children:["收件箱",a.unread>0&&(0,w.jsx)("span",{className:"ye-count",children:a.unread})]}),(0,w.jsxs)(I,{label:"成员与连接",variant:"outline",icon:i.IconUsersOutlineRegular,
onClick:()=>v({type:"settings"}),children:[a.members.length," 人"]}),(0,w.jsxs)("span",{className:"ye-row ye-user",title:"@"+a.me.name,children:[(0,w.jsx)($,{name:a.me.name}),(0,w.jsx)("span",{children:a.
me.name})]})]})]}),(0,w.jsxs)("div",{className:"ye-nav",children:[(0,w.jsx)("nav",{"aria-label":"团队功能",children:["doc","idea","issue"].map(x=>{let J=Fa[x];return(0,w.jsxs)("button",{type:"butt\
on","aria-current":D===x?"page":void 0,onClick:()=>ie(x),children:[(0,w.jsx)(J,{size:17}),Ie[x]]},x)})}),(0,w.jsxs)("div",{className:"ye-row ye-lib",children:[C&&(0,w.jsxs)(w.Fragment,{children:[(0,w.jsx)(
P,{label:"当前资料库",items:le(a.libraries),value:C.id,onChange:x=>ie(d==="inbox"?"doc":d,x)}),C.access==="owner"?(0,w.jsx)(I,{icon:i.IconShareOutlineRegular,label:"管理资料库权限",onClick:()=>v(
{type:"library",lib:C,libraryId:C.id})}):(0,w.jsx)(i.Tag,{children:{view:"查看",comment:"评论",edit:"编辑"}[C.access]})]}),(0,w.jsx)(I,{icon:i.IconPlusOutlineRegular,label:"新建资料库",onClick:()=>v(
{type:"library"})})]})]}),s&&(0,w.jsxs)("div",{className:"ye-row ye-warning",children:[(0,w.jsx)(R,{error:s}),(0,w.jsx)(I,{onClick:()=>t(),icon:i.IconRefreshOutlineRegular,children:"重试"}),(0,w.jsx)(
I,{icon:i.IconSettingsOutlineRegular,onClick:()=>v({type:"settings",initial:"connection"}),children:"连接设置"})]}),T&&(0,w.jsx)("div",{role:"status",className:"ye-note",children:T}),c?(0,w.jsx)(Je,
{...G,target:c},c.id+"-"+c.version):d==="inbox"?(0,w.jsx)(Ke,{...G}):C?(0,w.jsx)(Xe,{...G},d+C.id):(0,w.jsx)(ue,{icon:i.IconFolderOpenOutlineRegular,title:"还没有可用的资料库",description:"创建\
一个资料库，或请同事为你开放访问权限。",children:(0,w.jsx)(i.Button,{variant:"primary",onClick:()=>v({type:"library"}),children:"新建资料库"})}),u?.type==="settings"&&(0,w.jsx)(
Oe,{...G,onReady:t,initial:u.initial}),u?.type==="library"&&(0,w.jsx)(Re,{...G,initial:u.lib}),u?.type==="editor"&&(0,w.jsx)(Ue,{...G,...u}),u?.type==="convert"&&(0,w.jsx)(Fe,{...G,...u})]})}
return module.exports; } });

window.__ModuleLoader__.load({ id: "dsh-teamspace", factory: (require) => { var module = {exports: {}}; var exports = module.exports;
var fe=Object.defineProperty;var aa=Object.getOwnPropertyDescriptor;var ta=Object.getOwnPropertyNames;var ia=Object.prototype.hasOwnProperty;var na=(e,a)=>{for(var n in a)fe(e,n,{get:a[n],enumerable:!0})},sa=(e,a,n,o)=>{if(a&&typeof a=="object"||typeof a=="function")for(let t of ta(a))!ia.call(e,t)&&t!==n&&fe(e,t,{get:()=>a[t],enumerable:!(o=
aa(a,t))||o.enumerable});return e};var oa=e=>sa(fe({},"__esModule",{value:!0}),e);var ja={};na(ja,{apply:()=>Da,inject:()=>za});module.exports=oa(ja);var F=require("react");var ue=require("react"),i=require("@deepseek-ai/dsh-client-ui-primitives/client"),E=require("react/jsx-runtime");var ce={none:"无权限",view:"可查看",comment:"可评论",edit:"可编辑",owner:"所有者"},ne={backlog:"待规划",todo:"待开始",in_progress:"进行中",blocked:"受阻",done:"已完成"},ve={
draft:"构思中",testing:"验证中",validated:"已验证",dropped:"已搁置",converted:"已转任务"},re={urgent:"紧急",high:"高",medium:"中",low:"低"},de={doc:"文档",idea:"方案",project:"\
项目",issue:"任务"};var Ne={doc:"资料库",idea:"创新工坊",issue:"项目管理",inbox:"收件箱"},pe=e=>e==="edit"||e==="owner",be=e=>pe(e)||e==="comment",U=(e,a)=>a?e.members.find(n=>n.id===a)?.name||"已离开成员":
"未指派",se=e=>Object.fromEntries(e.map(a=>[a.id,a.name??a.title])),Z=e=>new Date(e).toLocaleString("zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",hour12:!1}),ra=e=>Object.entries(
e).map(([a,n])=>({value:a,label:n})),Ce=()=>{let e=new Date;return new Date(+e-e.getTimezoneOffset()*6e4).toISOString().slice(0,10)};async function D(e,a={},n){let o=await fetch(new URL("./api/teamspa\
ce",document.baseURI),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...a,op:e}),signal:n,cache:"no-store"}),t=await o.json().catch(()=>null);if(!o.ok||!t)throw Object.
assign(Error(t?.error||"无法连接本机插件，请重新打开 DSH"),{code:t?.code,status:o.status});return t}function W(){let[e,a]=(0,ue.useState)(!1),[n,o]=(0,ue.useState)(),t=(0,ue.useRef)(!1);
async function c(d){if(!t.current){t.current=!0,a(!0),o();try{return await d()}catch(p){o(p)}finally{t.current=!1,a(!1)}}}return{busy:e,error:n,setError:o,run:c}}function j({error:e}){return e?(0,E.jsx)(
"div",{className:"ye-error",role:"alert",children:e.message||String(e)}):null}function K({name:e,hint:a,children:n}){return(0,E.jsxs)("label",{className:"ye-field",children:[(0,E.jsx)("span",{children:e}),
n,a&&(0,E.jsx)("small",{children:a})]})}function B({label:e,items:a,value:n,onChange:o,className:t="",...c}){return(0,E.jsx)("select",{className:"ye-select "+t,"aria-label":e,value:n??"",onChange:d=>o(
d.target.value),...c,children:Object.entries(a).map(([d,p])=>(0,E.jsx)("option",{value:d,children:p},d))})}function ge({label:e,items:a,value:n,onChange:o,id:t}){return(0,E.jsx)(i.SegmentedControl,{label:e,
id:"ye-"+t,value:n,onChange:o,options:ra(a)})}function I({icon:e,label:a,children:n,...o}){return(0,E.jsx)(i.Button,{size:"sm","aria-label":a,title:a,icon:e&&(0,E.jsx)(e,{size:16}),...o,children:n})}function he({
status:e}){let a={in_progress:"info",testing:"info",done:"success",validated:"success",blocked:"danger",dropped:"warning",converted:"success"}[e]||"neutral";return(0,E.jsx)(i.Tag,{tone:a,children:ne[e]||
ve[e]||e})}function Q({name:e}){return(0,E.jsx)("span",{"aria-hidden":"true",className:"ye-avatar",children:[...e][0]?.toUpperCase()})}function ye({icon:e,title:a,description:n,children:o}){return(0,E.jsxs)(
"div",{className:"ye-empty",children:[(0,E.jsx)("div",{className:"ye-empty-icon",children:(0,E.jsx)(e,{size:26})}),(0,E.jsx)("h2",{children:a}),n&&(0,E.jsx)("p",{children:n}),o&&(0,E.jsx)("div",{className:"\
ye-row ye-center",children:o})]})}function ee({title:e,children:a,close:n,footer:o,wide:t=!1,busy:c=!1,tone:d}){return(0,E.jsx)(i.Modal,{open:!0,onClose:c?()=>{}:n,closeLabel:"关闭",title:e,tone:d,className:"\
ye-dialog"+(t?" ye-wide":""),contentClassName:"ye-dialog-scroll",footer:o,children:a})}function oe({title:e,description:a,submit:n,close:o,act:t}){let{busy:c,error:d,run:p}=W();return(0,E.jsx)(ee,{title:e,
close:o,busy:c,tone:"warning",footer:(0,E.jsxs)(E.Fragment,{children:[(0,E.jsx)(i.Button,{onClick:o,children:"取消"}),(0,E.jsx)(i.Button,{variant:"primary",disabled:c,onClick:()=>p(async()=>{await t(),
o()}),children:n})]}),children:(0,E.jsxs)("div",{className:"ye-stack",children:[(0,E.jsx)("div",{children:a}),(0,E.jsx)(j,{error:d})]})})}async function Ie(e){let a=await e("overview");if(!a.more)return a;let n=new Map(a.items.map(d=>[d.id,d])),o=new Set(a.libraries.map(d=>d.id)),t=a,c=t.items.length;for(;t.more;){t=await e("search",{limit:1e3,
offset:c});let d=n.size;for(let p of t.items)o.has(p.libraryId)&&n.set(p.id,p);if(n.size===d)break;c+=t.items.length}return{...a,items:[...n.values()],more:!1}}var X=require("react");var u=require("react/jsx-runtime");function Se({status:e,host:a,setHost:n,port:o,setPort:t}){let c=e.addresses.map(d=>[d,d==="127.0.0.1"?d+" · 仅本机":d+" · 内网"]);return(0,u.jsxs)("div",{className:"\
ye-host-fields",children:[(0,u.jsx)(K,{name:"主机地址",children:e.connected&&!e.hosting?(0,u.jsx)(i.Input,{"aria-label":"主机地址",value:a,onChange:d=>n(d.target.value)}):(0,u.jsx)(B,{label:"主\
机地址",items:Object.fromEntries(c),value:a,onChange:n})}),(0,u.jsx)(K,{name:"端口",children:(0,u.jsx)(i.Input,{type:"number","aria-label":"端口",min:"1024",max:"65535",required:!0,value:o,onChange:d=>t(
d.target.value)})})]})}function ze({status:e,onReady:a}){let[n,o]=(0,X.useState)("create"),[t,c]=(0,X.useState)(e.addresses.find(L=>L!=="127.0.0.1")||"127.0.0.1"),[d,p]=(0,X.useState)(47821),[f,l]=(0,X.useState)(
""),[g,m]=(0,X.useState)(""),[v,b]=(0,X.useState)(""),[x,h]=(0,X.useState)(""),{busy:S,error:A,setError:O,run:T}=W(),R=n==="create",k=!R&&f.trim().endsWith("~D");return(0,u.jsx)("section",{className:"\
ye-welcome",children:(0,u.jsxs)("div",{className:"ye-onboard",children:[(0,u.jsx)("div",{className:"ye-mark",children:(0,u.jsx)(i.IconUsersOutlineRegular,{size:27})}),(0,u.jsx)("h1",{children:R?"创建团队空\
间":"配对团队空间"}),(0,u.jsx)("p",{children:R?"把文档、创新方案和项目留在团队内网。":"向管理员获取配对码，或从自己的设备中生成。"}),(0,u.jsx)(ge,{label:"\
连接方式",id:"join",value:n,onChange:L=>{o(L),O()},items:{create:"在本机创建",join:"配对已有空间"}}),(0,u.jsxs)("form",{onSubmit:L=>{L.preventDefault(),T(async()=>{let M=R?{host:t,port:Number(
d),team:g,name:v,label:x}:{invite:f,name:v,label:x};await a(await D(n,M))})},className:"ye-stack",children:[R?(0,u.jsx)(K,{name:"空间名称",children:(0,u.jsx)(i.Input,{"aria-label":"空间名称",placeholder:"\
例如，产品研发组",value:g,required:!0,maxLength:60,onChange:L=>m(L.target.value)})}):(0,u.jsx)(K,{name:"配对码",children:(0,u.jsx)("textarea",{"aria-label":"配对码",className:"ye-area ye\
-code",rows:3,required:!0,value:f,spellCheck:!1,onChange:L=>l(L.target.value),placeholder:"粘贴完整配对码"})}),(0,u.jsxs)("div",{className:"ye-pair",children:[!k&&(0,u.jsx)(K,{name:"成员名",
children:(0,u.jsx)(i.Input,{"aria-label":"成员名",placeholder:"同事用它 @ 你",value:v,required:!0,maxLength:32,onChange:L=>b(L.target.value)})}),(0,u.jsx)(K,{name:"设备名",children:(0,u.jsx)(
i.Input,{"aria-label":"设备名",value:x,placeholder:"例如，办公电脑",maxLength:50,onChange:L=>h(L.target.value)})})]}),R&&(0,u.jsx)(Se,{status:e,host:t,setHost:c,port:d,setPort:p}),(0,u.jsx)(
j,{error:A}),(0,u.jsx)(i.Button,{type:"submit",variant:"primary",disabled:S,children:S?"正在连接…":R?"创建空间":k?"配对我的设备":"加入空间"})]}),(0,u.jsxs)("div",{className:"ye-not\
e ye-row",children:[(0,u.jsx)(i.IconShieldOutlineRegular,{size:15}),R?t==="127.0.0.1"?"仅本机可用，之后可切换内网地址。":"加密连接 · 其他成员连接时，请保持 DSH 运行。":
"仅使用来自可信成员的一次性配对码。"]})]})})}function xe({status:e,onReady:a,refresh:n,error:o,lastMemberDevice:t=!1}){let[c,d]=(0,X.useState)(e.hosting&&!e.addresses.includes(e.host)?
e.addresses[0]:e.host),[p,f]=(0,X.useState)(e.port),l=W(),[g,m]=(0,X.useState)(!1);return(0,u.jsxs)("div",{className:"ye-stack",children:[(0,u.jsx)(j,{error:o}),(0,u.jsx)(Se,{status:e,host:c,setHost:d,
port:p,setPort:f}),(0,u.jsx)("div",{className:"ye-note",children:e.hosting?"更换主机地址后，请通知成员更新连接。":"更换地址时会核验原主机证书。"}),(0,u.jsxs)("div",{className:"\
ye-row ye-wrap",children:[n&&(0,u.jsx)(i.Button,{variant:"outline",onClick:n,icon:(0,u.jsx)(i.IconRefreshOutlineRegular,{size:15}),children:"重试"}),!e.hosting&&(0,u.jsx)(i.Button,{onClick:()=>m(!0),
children:"解除配对"}),(0,u.jsx)("span",{className:"ye-grow"}),(0,u.jsx)(i.Button,{variant:"primary",disabled:l.busy,onClick:()=>l.run(async()=>a(await D("relocate",{host:c,port:Number(p)}))),children:"\
更新连接"})]}),(0,u.jsx)(j,{error:l.error}),g&&(0,u.jsx)(oe,{title:"解除这台设备的配对？",submit:"解除配对",close:()=>m(!1),description:o?"本机会话关联将被清除。若主机离线，请让管理员撤销本机的访问权。":
t?"这是你的最后一台设备。解除后将退出团队，重新加入需要重新授权。换机请先配对新设备。":"本机关联会被清除。再次连接需要新的配对码。",act:async()=>a(
await D("leave",{forget:!!o}))})]})}function la({team:e,status:a,refresh:n}){let{run:o,error:t,busy:c}=W(),[d,p]=(0,X.useState)(),[f,l]=(0,X.useState)(!1),g=(0,X.useRef)(),m=h=>o(async()=>{let S=await D(
"invite",{personal:h});p({...S,personal:h}),l(!1),await n()}),v=async()=>{try{await navigator.clipboard.writeText(d.invite),l(!0)}catch{g.current?.select(),l(!1)}},b=h=>o(async()=>{await D("cancelInvi\
te",{id:h}),d?.id===h&&p(),await n()}),x=d&&e.invites.some(h=>h.id===d.id);return(0,u.jsxs)("div",{className:"ye-stack",children:[a.host==="127.0.0.1"&&(0,u.jsx)("div",{className:"ye-note",children:"当\
前仅本机可连接。跨电脑协作请先在「连接」选择内网地址。"}),(0,u.jsxs)("div",{className:"ye-row ye-wrap",children:[e.me.role==="owner"&&(0,u.jsx)(i.Button,{variant:"primary",disabled:c,
onClick:()=>m(!1),icon:(0,u.jsx)(i.IconUsersOutlineRegular,{size:16}),children:"邀请新成员"}),(0,u.jsx)(i.Button,{variant:"outline",disabled:c,onClick:()=>m(!0),children:"配对我的其他设备"})]}),
x&&(0,u.jsxs)("div",{className:"ye-panel ye-stack",children:[(0,u.jsxs)("div",{className:"ye-between",children:[(0,u.jsx)("strong",{children:d.personal?"仅限本人使用":"新成员配对码"}),(0,u.jsx)(
I,{variant:"outline",icon:f?i.IconCheckOutlineRegular:i.IconCopyOutlineRegular,onClick:v,children:f?"已复制":"复制配对码"})]}),(0,u.jsx)("textarea",{"aria-label":"一次性配对码",className:"\
ye-area ye-code",ref:g,spellCheck:!1,rows:3,value:d.invite,readOnly:!0,onClick:h=>h.currentTarget.select()}),(0,u.jsxs)("div",{className:"ye-note",children:[d.personal?"持码者将以你的身份访问空间，请勿转发。":
"请通过可信渠道发给一位成员。","10 分钟内有效，仅可用一次。"]})]}),(0,u.jsx)(j,{error:t}),e.invites.length>0&&(0,u.jsxs)("div",{children:[(0,u.jsx)("h3",{children:"待使用的配对码"}),
e.invites.map(h=>(0,u.jsxs)("div",{className:"ye-line",children:[(0,u.jsxs)("span",{children:[h.asMember?"本人设备":"新成员"," · ",Z(h.expires)," 到期"]}),(0,u.jsx)(I,{label:"撤销配对码",
disabled:c,onClick:()=>b(h.id),children:"撤销"})]},h.id))]})]})}function De({team:e,status:a,close:n,refresh:o,onReady:t,initial:c="invite"}){let[d,p]=(0,X.useState)(c),[f,l]=(0,X.useState)(),g=e.me.
role==="owner",m=b=>e.devices.filter(x=>x.memberId===b).length===1,v=async()=>{await D(f.device?"revokeDevice":"revoke",f.device?{id:f.id}:{memberId:f.id}),await o()};return(0,u.jsxs)(ee,{title:"成员与连接",
close:n,children:[(0,u.jsxs)("div",{className:"ye-stack",children:[(0,u.jsx)(ge,{id:"manage",label:"管理空间",value:d,onChange:p,items:{invite:"配对",members:"成员",devices:"设备",connection:"\
连接"}}),d==="invite"&&(0,u.jsx)(la,{team:e,status:a,refresh:o}),d==="members"&&(0,u.jsx)("div",{children:e.members.map(b=>(0,u.jsxs)("div",{className:"ye-line",children:[(0,u.jsxs)("div",{className:"\
ye-row",children:[(0,u.jsx)(Q,{name:b.name}),"@",b.name,b.id===e.me.id&&"（我）"]}),b.role==="owner"?(0,u.jsx)(i.Tag,{tone:"info",children:"管理员"}):g?(0,u.jsx)(I,{onClick:()=>l(b),children:"移出\
团队"}):(0,u.jsx)(i.Tag,{children:"成员"})]},b.id))}),d==="devices"&&(0,u.jsx)("div",{children:e.devices.map(b=>(0,u.jsxs)("div",{className:"ye-line",children:[(0,u.jsxs)("div",{children:[(0,u.jsx)(
"strong",{children:b.label}),(0,u.jsxs)("div",{className:"ye-note",children:[U(e,b.memberId)," · ",Z(b.joined)," 加入"]})]}),b.id===e.me.deviceId?(0,u.jsx)(i.Tag,{tone:"success",children:"本机"}):
b.hosting?(0,u.jsx)(i.Tag,{children:"托管主机"}):m(b.memberId)?(0,u.jsx)("span",{className:"ye-note",children:"最后一台设备 · 请从成员页移出"}):(0,u.jsx)(I,{onClick:()=>l({...b,device:!0}),
children:"撤销设备"})]},b.id))}),d==="connection"&&(0,u.jsxs)(u.Fragment,{children:[(0,u.jsxs)("div",{className:"ye-row",children:[(0,u.jsx)(i.IconDatabaseOutlineRegular,{size:16}),e.team,(0,u.jsx)(
i.Tag,{tone:"success",children:a.hosting?"本机托管":"已加密连接"})]}),(0,u.jsx)(xe,{lastMemberDevice:!g&&m(e.me.id),status:a,onReady:async b=>{await t(b),n()}})]})]}),f&&(0,u.jsx)(oe,{title:f.
device?"撤销「"+f.label+"」的访问权？":"将 @"+f.name+" 移出团队？",description:f.device?"该设备需重新配对，成员的其他设备仍可使用。":"此人的所有设备将失去访问权。请先让对方移交资料库，否则原有的\
共享权限将被冻结。",submit:f.device?"撤销":"移出团队",act:v,close:()=>l()})]})}var ae=require("react");var y=require("react/jsx-runtime"),Le=Object.fromEntries(Object.entries(ce).filter(([e])=>e!=="owner"));function we({busy:e,close:a,submit:n,form:o="ye-edit",error:t}){return(0,y.jsxs)("div",{className:"\
ye-between ye-footer",children:[(0,y.jsx)(j,{error:t}),(0,y.jsx)("span",{className:"ye-grow"}),(0,y.jsx)(i.Button,{disabled:e,onClick:a,children:"取消"}),(0,y.jsx)(i.Button,{variant:"primary",form:o,
type:"submit",disabled:e,children:e?"保存中…":n})]})}function Ee({team:e,initial:a,close:n,refresh:o,navigate:t}){let[c,d]=(0,ae.useState)(a?.title||""),[p,f]=(0,ae.useState)(a?.teamRole||"none"),
[l,g]=(0,ae.useState)(a?.grants||{}),[m,v]=(0,ae.useState)(""),[b,x]=(0,ae.useState)(!1),{run:h,error:S,busy:A}=W(),O=e.members.filter(k=>k.id!==e.me.id),T=O.filter(k=>a?.editors.includes(k.id));return(0,y.jsxs)(
ee,{title:a?"管理资料库权限":"新建资料库",busy:A,close:n,footer:(0,y.jsx)(we,{busy:A,close:n,error:S,submit:a?"保存权限":"创建资料库"}),children:[(0,y.jsxs)("form",{className:"ye-\
stack",id:"ye-edit",onSubmit:k=>{k.preventDefault(),h(async()=>{let z=Object.fromEntries(O.filter(M=>l[M.id]).map(M=>[M.id,l[M.id]])),L=await D(a?"library.share":"library.create",{title:c,teamRole:p,grants:z,
id:a?.id,version:a?.version});await o(),t("doc",L.id)})},children:[(0,y.jsx)(K,{name:"资料库名称",children:(0,y.jsx)(i.Input,{required:!0,"data-modal-autofocus":!0,maxLength:80,value:c,"aria-labe\
l":"资料库名称",onChange:k=>d(k.target.value),placeholder:"例如，产品设计资料"})}),(0,y.jsx)(K,{name:"团队默认权限",hint:"文档、方案和项目共用这些权限。单独设置优先。",
children:(0,y.jsx)(B,{label:"团队默认权限",items:{...Le,none:"仅自己和指定成员"},value:p,onChange:f})}),(0,y.jsxs)("div",{children:[(0,y.jsx)("h3",{children:"指定成员"}),(0,y.jsxs)("\
div",{className:"ye-line",children:[(0,y.jsxs)("span",{className:"ye-row",children:[(0,y.jsx)(Q,{name:e.me.name}),e.me.name,"（我）"]}),(0,y.jsx)(i.Tag,{children:"所有者"})]}),O.map(k=>(0,y.jsxs)(
"div",{className:"ye-line",children:[(0,y.jsxs)("span",{className:"ye-row",children:[(0,y.jsx)(Q,{name:k.name}),k.name]}),(0,y.jsx)(B,{label:k.name+" 的权限",items:{"":"跟随团队 · "+ce[p],...Le},
value:l[k.id],onChange:z=>g({...l,[k.id]:z})})]},k.id))]}),a&&(0,y.jsxs)("details",{className:"ye-choice",children:[(0,y.jsx)("summary",{children:"移交资料库"}),T.length?(0,y.jsxs)("div",{className:"\
ye-stack",children:[(0,y.jsx)("span",{className:"ye-note",children:"仅可移交给已保存的编辑者。请先保存权限变更。"}),(0,y.jsxs)("div",{className:"ye-row",children:[(0,y.jsx)(B,{label:"\
新所有者",items:{"":"选择编辑者",...se(T)},value:m,onChange:v}),(0,y.jsx)(I,{variant:"outline",disabled:!m,onClick:()=>x(!0),children:"移交"})]})]}):(0,y.jsx)("span",{className:"ye-note",children:"\
请先授予其他成员编辑权限并保存。"})]})]}),b&&(0,y.jsx)(oe,{title:"将资料库移交给 @"+U(e,m)+"？",description:"你将保留编辑权限。新所有者可以更改所有成员的权限。未保存的修改会丢失。",
submit:"确认移交",close:()=>x(!1),act:async()=>{await D("library.transfer",{id:a.id,version:a.version,memberId:m}),await o(),n()}})]})}function Re({rows:e,values:a,change:n,label:o}){return e.length?
(0,y.jsxs)("details",{className:"ye-choice",children:[(0,y.jsxs)("summary",{children:[o," · 已选 ",a.length," 项"]}),(0,y.jsx)("div",{children:e.map(t=>(0,y.jsxs)("label",{className:"ye-row",children:[
(0,y.jsx)("input",{type:"checkbox",checked:a.includes(t.id),onChange:c=>n(c.target.checked?[...a,t.id]:a.filter(d=>d!==t.id))}),t.identifier&&(0,y.jsx)("span",{className:"ye-note",children:t.identifier}),
(0,y.jsx)("span",{children:t.title})]},t.id))})]}):null}var ca=["assignee","priority","due"];function je({team:e,lib:a,form:n,update:o}){return(0,y.jsxs)("div",{className:"ye-three",children:[(0,y.jsx)(
K,{name:"负责人",children:(0,y.jsx)(B,{label:"负责人",items:{"":"未指派",...se(e.members.filter(t=>a.editors.includes(t.id)))},value:n.assignee,onChange:t=>o("assignee",t)})}),(0,y.jsx)(K,{name:"\
优先级",children:(0,y.jsx)(B,{label:"优先级",items:re,value:n.priority,onChange:t=>o("priority",t)})}),(0,y.jsx)(K,{name:"截止日期",children:(0,y.jsx)(i.Input,{type:"date","aria-label":"截止日期",
value:n.due,onChange:t=>o("due",t.target.value)})})]})}function Te({item:e,team:a,lib:n,projects:o,selected:t,close:c,saved:d,create:p}){let{run:f,error:l,busy:g}=W(),[m,v]=(0,ae.useState)({projectId:t?.
id,priority:"medium",assignee:"",due:""}),b=(h,S)=>v(A=>({...A,[h]:S})),x=h=>{h.preventDefault(),f(async()=>d(await D("idea.convert",{...m,id:e.id,version:e.version})))};return(0,y.jsx)(ee,{title:"转为项\
目任务",close:c,busy:g,wide:!0,footer:o.length>0&&(0,y.jsx)(we,{busy:g,close:c,error:l,submit:"创建关联任务"}),children:(0,y.jsxs)("form",{id:"ye-edit",onSubmit:x,className:"ye-stack",children:[
(0,y.jsx)("strong",{children:e.title}),o.length>0?(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(K,{name:"目标项目",children:(0,y.jsx)(B,{label:"目标项目",items:se(o),value:m.projectId,onChange:h=>b(
"projectId",h)})}),(0,y.jsx)(je,{team:a,lib:n,form:m,update:b}),(0,y.jsx)("div",{className:"ye-note",children:"任务会保留验证记录，并链接回这条方案。"})]}):(0,y.jsxs)(y.Fragment,{children:[
(0,y.jsx)("span",{children:"请先在当前资料库中创建项目。"}),(0,y.jsx)(i.Button,{variant:"primary",onClick:()=>p("project",{thenConvert:e}),children:"新建项目"})]})]})})}function da({
form:e,update:a,rows:n}){let o={1:"1",2:"2",3:"3",4:"4",5:"5"};return(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)("div",{className:"ye-pair",children:[["hypothesis","改进假设","你预计什么改变会带来改善？"],
["experiment","验证方法","对照方案、样本和步骤"],["criteria","验收标准","可观察或量化的目标"],["outcome","验证结果","实测数据、结论和下一步"]].map(([c,d,p])=>(0,y.jsx)(
K,{name:d,children:(0,y.jsx)("textarea",{"aria-label":d,className:"ye-area",rows:3,maxLength:3e4,required:c==="outcome"&&e.status==="validated",placeholder:p,value:e[c],onChange:f=>a(c,f.target.value)})},
c))}),(0,y.jsx)(Re,{label:"引用文档",rows:n.filter(c=>c.kind==="doc"),values:e.sourceIds,change:c=>a("sourceIds",c)}),(0,y.jsx)("div",{className:"ye-three",children:[["impact","影响力"],["confi\
dence","把握程度"],["ease","可行性"]].map(([c,d])=>(0,y.jsx)(K,{name:d,children:(0,y.jsx)(B,{label:d,value:e[c],items:o,onChange:p=>a(c,Number(p))})},c))}),(0,y.jsxs)("span",{className:"ye-note",
children:["三项评分相乘，当前为 ",e.impact*e.confidence*e.ease," / 125 分。"]})]})}function Oe(e,a,n,o){let t=e?.details??{};return{title:e?.title??"",body:e?.body??"",key:e?.identifier??"",
version:e?.version,status:t.status??(a==="idea"?"draft":"todo"),projectId:e?.projectId??o?.id,assignee:t.assignee??"",priority:t.priority??"medium",due:t.due??"",dependsOn:t.dependsOn??[],hypothesis:t.
hypothesis??"",experiment:t.experiment??"",criteria:t.criteria??"",outcome:t.outcome??"",sourceIds:t.sources?.map(c=>c.id)??[],impact:t.impact??3,confidence:t.confidence??3,ease:t.ease??3,...n}}function Be({
team:e,item:a,selected:n,lib:o,kind:t,seed:c,close:d,saved:p,available:f,thenConvert:l,setDialog:g,refresh:m}){let{run:v,error:b,busy:x,setError:h}=W(),[S,A]=(0,ae.useState)(()=>Oe(a,t,c,n)),[O,T]=(0,ae.useState)(),
R=(0,ae.useRef)(),k=(C,Y)=>A(V=>({...V,[C]:Y})),z=t==="doc",L=t==="idea",M=t==="project",P=t==="issue",ie=c?.source?.name||a?.details?.file?.name,H=L?"待解决的问题":z?ie?"协作笔记":"正文":
M?"项目目标":"任务描述",_=()=>v(async()=>{let C=await D("get",{id:a.id});T(C),R.current?.scrollIntoView({block:"start"})}),J=C=>{C.preventDefault(),!O&&v(async()=>{let Y=z?[]:M?["key"]:P?["pro\
jectId","status","dependsOn",...ca]:["status","sourceIds","hypothesis","experiment","criteria","outcome","impact","confidence","ease"],V={id:a?.id,version:S.version,title:S.title,body:S.body};!a&&z&&c?.
source&&(V.source=c.source),!a&&!P&&(V.libraryId=o.id);for(let N of Y)V[N]=S[N];let te=await D(t+".save",V);l?(await m(),g({type:"convert",item:l,selected:te,libraryId:l.libraryId})):await p(te)})},me=(a?
"编辑":"新建")+de[t];return(0,y.jsx)(ee,{title:me,close:d,busy:x,wide:!0,footer:b?.code==="conflict"?(0,y.jsxs)("div",{className:"ye-footer ye-between",children:[(0,y.jsx)(j,{error:b}),(0,y.jsx)(i.Button,
{onClick:_,variant:"outline",children:"对比最新版"})]}):(0,y.jsx)(we,{busy:x||!!O,close:d,error:b,submit:"保存"+de[t]}),children:(0,y.jsxs)("form",{ref:R,id:"ye-edit",className:"ye-stack",onSubmit:J,
children:[O&&(0,y.jsxs)("section",{className:"ye-panel ye-stack",children:[(0,y.jsxs)("strong",{children:[U(e,O.updatedBy)," 在 ",Z(O.updatedAt)," 保存了 v",O.version]}),(0,y.jsxs)("div",{className:"\
ye-comparison",children:[O.title,`
`,O.body,!z&&(0,y.jsx)("div",{children:Object.entries(O.details).filter(([,C])=>C!==null&&C!=="").map(([C,Y])=>(0,y.jsxs)("div",{children:[C," · ",String(Y)]},C))})]}),(0,y.jsxs)("div",{className:"ye\
-row ye-wrap",children:[(0,y.jsx)(I,{onClick:()=>{A(Oe(O,t,void 0,n)),T(),h()},children:"采用最新版"}),(0,y.jsx)(I,{variant:"outline",onClick:()=>{k("version",O.version),T(),h()},children:"保留我的草稿\
继续编辑"})]})]}),(0,y.jsxs)("div",{className:"ye-note",children:[o.title," ",P&&" / "+n?.title," ",a&&" · v"+S.version]}),ie&&(0,y.jsxs)("div",{className:"ye-panel",children:["原件 · ",ie,(0,y.jsx)(
"p",{className:"ye-note",children:"协作笔记可编辑，原件将保留。"})]}),(0,y.jsxs)("div",{className:"ye-row ye-topfields",children:[(0,y.jsx)(K,{name:"标题",children:(0,y.jsx)(i.Input,{"\
aria-label":"标题",placeholder:"输入"+de[t]+"标题","data-modal-autofocus":!0,required:!0,maxLength:180,value:S.title,onChange:C=>k("title",C.target.value)})}),M&&(0,y.jsx)(K,{name:"项目代号",
children:(0,y.jsx)(i.Input,{"aria-label":"项目代号",placeholder:"例如 QC",required:!0,disabled:!!a,minLength:2,maxLength:10,value:S.key,onChange:C=>k("key",C.target.value.toUpperCase())})}),(L||
P)&&(0,y.jsx)(K,{name:"状态",children:(0,y.jsx)(B,{label:"状态",value:S.status,items:L?Object.fromEntries(Object.entries(ve).filter(([C])=>C!=="converted")):ne,onChange:C=>k("status",C)})})]}),(0,y.jsx)(
K,{name:H,children:(0,y.jsx)("textarea",{"aria-label":H,value:S.body,maxLength:5e5,className:"ye-area"+(z?" ye-document":""),rows:z?14:L?2:5,placeholder:z?"支持 Markdown，按 ⌘ / Ctrl + Enter 保存":
"补充背景、目标或约束…",onChange:C=>k("body",C.target.value),onKeyDown:C=>{(C.metaKey||C.ctrlKey)&&C.key==="Enter"&&(C.preventDefault(),C.currentTarget.form.requestSubmit())}})}),L&&(0,y.jsx)(
da,{form:S,update:k,rows:f}),P&&(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(je,{team:e,lib:o,form:S,update:k}),(0,y.jsx)(Re,{rows:f.filter(C=>C.kind==="issue"&&C.projectId===S.projectId&&C.id!==a?.id),
label:"前置任务",values:S.dependsOn,change:C=>k("dependsOn",C)})]})]})})}var Fe=require("react");var q=require("react/jsx-runtime");async function Ae(e){let a=e.name.replace(/\.[^.]+$/,"").slice(0,180);if(/\.(pdf|docx|xlsx|pptx)$/i.test(e.name)){if(e.size>8*1024*1024)throw Error("原件不能超过 8 MB。");
let o=await new Promise((t,c)=>{let d=new FileReader;d.onerror=()=>c(Error("无法读取原件")),d.onload=()=>t(d.result.split(",")[1]),d.readAsDataURL(e)});return{title:a,source:{name:e.name,data:o}}}
if(e.size>2e6||!/\.(md|txt|markdown|csv)$/i.test(e.name))throw Error("请选择文本、PDF、DOCX、XLSX 或 PPTX 文件。");let n;try{n=new TextDecoder("utf-8",{fatal:!0}).decode(await e.arrayBuffer())}catch{
throw Error("请将文本保存为 UTF-8 编码再导入。")}if(n.length>5e5||n.includes("\0"))throw Error("请导入不超过 50 万字的 UTF-8 文本。");return{title:a,body:n}}function Pe({item:e}){
let{run:a,error:n,busy:o}=W(),[t,c]=(0,Fe.useState)(),d=e.details.file,p=()=>a(async()=>{let{data:l}=await D("file.read",{id:e.id}),g=Uint8Array.from(atob(l),v=>v.charCodeAt(0)),m=document.createElement(
"a");m.href=URL.createObjectURL(new Blob([g],{type:"application/octet-stream"})),m.download=d.name,m.click(),setTimeout(()=>URL.revokeObjectURL(m.href),4e3)}),f=l=>a(async()=>{let g=await D("file.prev\
iew",{id:e.id,page:l});c({...g,page:l})});return(0,q.jsxs)(q.Fragment,{children:[(0,q.jsxs)("div",{className:"ye-original ye-panel ye-between ye-wrap",children:[(0,q.jsxs)("div",{className:"ye-row",children:[
(0,q.jsx)(i.IconFolderOpenOutlineRegular,{size:18}),(0,q.jsxs)("span",{children:[d.name," ",(0,q.jsxs)("span",{className:"ye-note",children:[" · ",Math.ceil(d.size/1024)," KB"]})]})]}),(0,q.jsxs)("di\
v",{className:"ye-row",children:[(0,q.jsx)(I,{disabled:o,onClick:()=>f(1),variant:"outline",children:o?"正在读取…":"预览原件"}),(0,q.jsx)(I,{disabled:o,onClick:p,icon:i.IconDownloadOutlineRegular,
children:"下载原件"})]}),(0,q.jsx)(j,{error:n})]}),t&&(0,q.jsxs)(ee,{title:d.name,wide:!0,close:()=>c(),footer:(0,q.jsxs)("div",{className:"ye-footer ye-between",children:[(0,q.jsx)(I,{disabled:o||
t.page===1,icon:i.IconChevronLeftOutlineRegular,onClick:()=>f(t.page-1),children:"上一页"}),(0,q.jsxs)("span",{children:[t.page," / ",t.pages]}),(0,q.jsx)(I,{disabled:o||t.page>=t.pages,icon:i.IconChevronRightOutlineRegular,
onClick:()=>f(t.page+1),children:"下一页"})]}),children:[(0,q.jsx)(j,{error:n}),(0,q.jsx)("div",{className:"ye-preview",children:t.images.map((l,g)=>(0,q.jsx)("img",{alt:l.name,src:"data:image/png;\
base64,"+l.png},g))},t.page)]})]})}var $=require("react");var r=require("react/jsx-runtime");function Ue({team:e,jump:a,refresh:n,navigate:o}){let[t,c]=(0,$.useState)(!1),{error:d,run:p}=W(),f=e.notifications.filter(g=>!t||!g.readAt),l=g=>p(async()=>{let m=await D(
"get",{id:g.itemId});g.readAt||await D("read",{id:g.id}),await n(),a(m)});return(0,r.jsxs)("section",{className:"ye-stack",children:[(0,r.jsxs)("div",{className:"ye-between",children:[(0,r.jsxs)("h2",
{children:["收件箱 · ",e.unread," 条未读"]}),(0,r.jsxs)("label",{className:"ye-row ye-note",children:[(0,r.jsx)("input",{type:"checkbox",checked:t,onChange:g=>c(g.target.checked)}),"只看未读"]})]}),
(0,r.jsx)(j,{error:d}),f.length?(0,r.jsx)("div",{className:"ye-list",children:f.map(g=>(0,r.jsxs)("button",{className:"ye-notification",onClick:()=>l(g),children:[(0,r.jsx)("span",{className:"ye-dot "+
(g.readAt?"ye-read":"ye-new")}),(0,r.jsx)(Q,{name:U(e,g.byId)}),(0,r.jsxs)("span",{className:"ye-grow",children:[(0,r.jsxs)("span",{className:"ye-note",children:[U(e,g.byId)," ",g.kind==="assignment"?
"将任务指派给你":"提到了你"," · ",g.identifier," ",g.title]}),(0,r.jsx)("span",{className:"ye-snippet",children:g.body||g.title})]}),(0,r.jsx)("span",{className:"ye-note",children:Z(g.createdAt)}),
(0,r.jsx)(i.IconChevronRightOutlineRegular,{size:16})]},g.id))}):(0,r.jsx)(ye,{icon:i.IconSendOutlineRegular,title:t?"未读消息已处理完":"暂无消息",description:"同事 @ 你或指派任务后，消息会出现在这里。"})]})}
function qe({page:e,search:a,setSearch:n}){let o={doc:"搜索标题或正文",idea:"搜索方案和验证结果",issue:"搜索任务或编号"}[e];return(0,r.jsx)(i.Input,{className:"ye-search",type:"\
search",icon:(0,r.jsx)(i.IconSearchOutlineRegular,{size:16}),"aria-label":o,placeholder:o,value:a,onChange:t=>n(t.target.value),maxLength:200})}function pa({create:e}){let a=(0,$.useRef)(),{error:n,run:o}=W();
return(0,r.jsxs)(r.Fragment,{children:[n&&(0,r.jsx)(j,{error:n}),(0,r.jsx)("input",{hidden:!0,ref:a,type:"file",accept:".md,.markdown,.txt,.csv,.pdf,.docx,.xlsx,.pptx",onChange:c=>{let d=c.target.files?.[0];
c.target.value="",d&&o(async()=>{e("doc",{seed:await Ae(d)})})}}),(0,r.jsx)(i.Button,{variant:"outline",icon:(0,r.jsx)(i.IconUploadOutlineRegular,{size:16}),onClick:()=>a.current?.click(),children:"导入\
文件"})]})}function ya({team:e,rows:a,jump:n,page:o}){return(0,r.jsxs)("div",{className:"ye-list",children:[(0,r.jsxs)("div",{className:"ye-doc-row ye-table-head",children:[(0,r.jsx)("span",{children:o===
"doc"?"文档名称":"方案名称"}),(0,r.jsx)("span",{children:o==="doc"?"版本":"阶段"}),(0,r.jsx)("span",{children:o==="doc"?"评论":"评分"}),(0,r.jsx)("span",{children:"更新人"}),(0,r.jsx)(
"span",{children:"最近更新"})]}),a.map(t=>(0,r.jsxs)("button",{className:"ye-doc-row",onClick:()=>n(t),children:[(0,r.jsxs)("span",{className:"ye-row",children:[o==="doc"?(0,r.jsx)(i.IconFolderOpenOutlineRegular,
{size:17}):(0,r.jsx)(i.IconLightOutlineRegular,{size:17}),(0,r.jsxs)("span",{className:"ye-flex-title",children:[(0,r.jsx)("strong",{children:t.title}),t.excerpt&&(0,r.jsx)("span",{className:"ye-note",
children:t.excerpt})]})]}),(0,r.jsx)("span",{children:o==="doc"?"v"+t.version:(0,r.jsx)(he,{status:t.status})}),(0,r.jsx)("span",{children:o==="doc"?t.commentCount:t.score}),(0,r.jsxs)("span",{className:"\
ye-row",children:[(0,r.jsx)(Q,{name:U(e,t.updatedBy)}),(0,r.jsx)("span",{children:U(e,t.updatedBy)})]}),(0,r.jsx)("span",{children:Z(t.updatedAt)})]},t.id))]})}function Me({value:e}){return(0,r.jsxs)(
"span",{className:"ye-priority ye-"+e,title:re[e]+"优先级",children:[(0,r.jsxs)("span",{"aria-hidden":"true",children:[(0,r.jsx)("i",{}),(0,r.jsx)("i",{}),(0,r.jsx)("i",{})]}),re[e]]})}function He({
row:e}){return e.due?(0,r.jsxs)("span",{className:e.status!=="done"&&e.due<Ce()?"ye-late":"",children:[e.due.slice(5)," 到期"]}):null}function ma({team:e,row:a,jump:n,canWrite:o}){let t=U(e,a.assignee);
return(0,r.jsxs)("button",{className:"ye-task",onClick:()=>n(a),draggable:o,onDragStart:c=>{c.dataTransfer.effectAllowed="move",c.dataTransfer.setData("application/x-teamspace-issue",a.id)},children:[
(0,r.jsxs)("span",{className:"ye-between ye-note",children:[(0,r.jsx)("span",{children:a.identifier}),(0,r.jsx)(Me,{value:a.priority})]}),(0,r.jsx)("strong",{children:a.title}),(0,r.jsxs)("span",{className:"\
ye-between ye-note",children:[(0,r.jsxs)("span",{className:"ye-row ye-assignee",children:[a.assignee&&(0,r.jsx)(Q,{name:t}),(0,r.jsx)("span",{children:t})]}),(0,r.jsx)(He,{row:a})]})]})}function ua({rows:e,
team:a,jump:n,create:o,canWrite:t,refresh:c,mode:d}){let[p,f]=(0,$.useState)(""),{error:l,run:g}=W(),m=(v,b)=>g(async()=>{!v||v.status===b||!t||(await D("issue.save",{id:v.id,version:v.version,status:b}),
await c())});return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)(j,{error:l}),d==="board"?(0,r.jsx)("div",{className:"ye-board","aria-label":"项目看板",children:Object.entries(ne).map(([v,b])=>{let x=e.
filter(h=>h.status===v);return(0,r.jsxs)("section",{"aria-label":b,className:"ye-col ye-"+v+(p===v?" ye-drag":""),onDragOver:h=>{t&&h.dataTransfer.types.includes("application/x-teamspace-issue")&&(h.preventDefault(),
f(v))},onDragLeave:h=>{h.currentTarget.contains(h.relatedTarget)||f("")},onDrop:h=>{h.preventDefault(),f(""),m(e.find(S=>S.id===h.dataTransfer.getData("application/x-teamspace-issue")),v)},children:[(0,r.jsxs)(
"div",{className:"ye-between ye-col-head",children:[(0,r.jsxs)("h3",{className:"ye-row",children:[(0,r.jsx)("span",{className:"ye-dot"}),b,(0,r.jsx)("span",{className:"ye-note",children:x.length})]}),
t&&(0,r.jsx)(I,{icon:i.IconPlusOutlineRegular,label:"在"+b+"中添加任务",onClick:()=>o("issue",{seed:{status:v}})})]}),x.map(h=>(0,r.jsx)(ma,{team:a,row:h,jump:n,canWrite:t},h.id))]},v)})}):(0,r.jsx)(
"div",{className:"ye-list",children:e.map(v=>(0,r.jsxs)("div",{className:"ye-issue-line",children:[(0,r.jsxs)("button",{className:"ye-task-link",onClick:()=>n(v),children:[(0,r.jsx)("span",{className:"\
ye-note",children:v.identifier}),(0,r.jsx)("strong",{children:v.title})]}),(0,r.jsx)(Me,{value:v.priority}),(0,r.jsx)("span",{children:U(a,v.assignee)}),(0,r.jsx)("span",{children:(0,r.jsx)(He,{row:v})}),
(0,r.jsx)(B,{label:v.identifier+" 状态",className:"ye-compact",items:ne,disabled:!t,value:v.status,onChange:b=>m(v,b)})]},v.id))})]})}function va(e){let{team:a,canWrite:n,rows:o,projects:t,selected:c,
create:d,setProject:p,search:f,setSearch:l,jump:g}=e,[m,v]=(0,$.useState)("board"),[b,x]=(0,$.useState)(""),[h,S]=(0,$.useState)(""),[A,O]=(0,$.useState)(""),T=o.filter(z=>(!b||b===z.assignee)&&(!h||h===
z.priority)&&(!A||A===z.status)),R=o.filter(z=>z.status==="done").length,k=(0,r.jsx)(i.Button,{variant:c?"outline":"primary",icon:(0,r.jsx)(i.IconPlusOutlineRegular,{size:16}),onClick:()=>d("project"),
children:"新建项目"});return c?(0,r.jsxs)("div",{className:"ye-stack",children:[(0,r.jsxs)("div",{className:"ye-between ye-wrap",children:[(0,r.jsxs)("div",{className:"ye-row ye-project-picker",children:[
(0,r.jsx)(B,{label:"当前项目",value:c.id,items:se(t),onChange:z=>{p(z),l("")}}),(0,r.jsx)(I,{label:"项目详情",onClick:()=>g(c),icon:i.IconChevronRightOutlineRegular}),(0,r.jsxs)("span",{className:"\
ye-note",children:[R," / ",o.length," 已完成"]})]}),(0,r.jsxs)("div",{className:"ye-row",children:[n&&k,n&&(0,r.jsx)(i.Button,{variant:"primary",icon:(0,r.jsx)(i.IconPlusOutlineRegular,{size:16}),onClick:()=>d(
"issue"),children:"新建任务"})]})]}),(0,r.jsxs)("div",{className:"ye-between ye-wrap",children:[(0,r.jsxs)("div",{className:"ye-row ye-wrap ye-filters",children:[(0,r.jsx)(qe,{...e}),(0,r.jsx)(B,{
label:"筛选负责人",value:b,items:{"":"所有负责人",[a.me.id]:"指派给我",...se(a.members.filter(z=>z.id!==a.me.id))},onChange:x}),(0,r.jsx)(B,{label:"筛选优先级",value:h,items:{"":"全部\
优先级",...re},onChange:S}),m==="list"&&(0,r.jsx)(B,{label:"筛选状态",value:A,items:{"":"所有状态",...ne},onChange:O})]}),(0,r.jsx)(ge,{label:"项目视图",id:"project",value:m,onChange:z=>{
v(z),O("")},items:{board:"看板",list:"列表"}})]}),T.length||!o.length&&!f&&m==="board"?(0,r.jsx)(ua,{...e,rows:T,mode:m}):(0,r.jsx)(ye,{icon:i.IconChecklistOutlineRegular,title:"没有匹配的任务",
description:"更换搜索词或清除筛选条件。"})]}):(0,r.jsx)(ye,{icon:i.IconChecklistOutlineRegular,title:"还没有项目",description:"为一组任务创建项目，指派负责人并跟进进度。",
children:n&&k})}function Ke(e){let{page:a,search:n,setSearch:o,lib:t,team:c,create:d,canWrite:p,selected:f,available:l,ctx:g}=e,m=a==="doc",[v,b]=(0,$.useState)(!1),[x,h]=(0,$.useState)(""),[S,A]=(0,$.useState)(
"recent"),[O,T]=(0,$.useState)(),[R,k]=(0,$.useState)(),z=n.trim(),L=a==="issue"?f?.id:void 0,M=!!(z||v||c.more);(0,$.useEffect)(()=>{if(!M){T(),k();return}let H=new AbortController,_=setTimeout(async()=>{
try{let J=await D("search",{kind:a,libraryId:t.id,query:z,archived:v,projectId:L,limit:1e3},H.signal);H.signal.aborted||(T(J),k())}catch(J){H.signal.aborted||(k(J),T())}},200);return()=>{clearTimeout(
_),H.abort()}},[c,z,v,a,t.id,L,M]);let P=(M?O?.items||[]:l).filter(H=>H.kind===a&&(!L||H.projectId===L)&&(!x||x===H.status));if(S==="score"&&P.sort((H,_)=>_.score-H.score),S==="name"&&P.sort((H,_)=>H.
title.localeCompare(_.title,"zh-CN")),a==="issue")return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)(j,{error:R}),(0,r.jsx)(va,{...e,rows:P})]});let ie=v?"没有归档文档":m?"还没有文档":"还没有创新方\
案";return(0,r.jsxs)("div",{className:"ye-stack",children:[(0,r.jsxs)("div",{className:"ye-between ye-wrap",children:[(0,r.jsxs)("div",{className:"ye-row ye-wrap ye-filters",children:[(0,r.jsx)(qe,{...e}),
!m&&(0,r.jsx)(B,{label:"阶段筛选",value:x,onChange:h,items:{"":"全部阶段",...ve}}),(0,r.jsx)(B,{label:"排序",value:S,onChange:A,items:{recent:"最近更新",name:"按名称",...m?{}:{score:"\
评分优先"}}}),m&&(0,r.jsx)(I,{icon:i.IconArchiveOutlineRegular,"aria-pressed":v,onClick:()=>{b(!v),o("")},children:v?"返回文档":"已归档"})]}),p&&!v&&(0,r.jsxs)("div",{className:"ye-row ye-w\
rap",children:[m&&(0,r.jsx)(pa,{create:d}),(0,r.jsx)(i.Button,{variant:"primary",icon:(0,r.jsx)(i.IconPlusOutlineRegular,{size:16}),onClick:()=>d(a),children:m?"新建文档":"新建方案"})]})]}),(0,r.jsx)(
j,{error:R}),M&&!O&&!R?(0,r.jsx)("div",{role:"status",className:"ye-note",children:"正在检索…"}):P.length?(0,r.jsx)(ya,{...e,rows:P}):(0,r.jsx)(ye,{icon:m?i.IconFolderOpenOutlineRegular:i.IconLightOutlineRegular,
title:z||x?"没有匹配的结果":ie,description:z||x?"换个搜索词，或清除筛选条件。":v?"归档文档可以随时恢复。":m?"从一份会议纪要、操作规程或实验记录开始。":
"记录一个待解决的问题，引用资料，设计一次小试验。"}),O?.more&&(0,r.jsx)("div",{className:"ye-note",children:"还有更多结果，请缩小搜索范围。"}),(0,r.jsxs)("div",{
className:"ye-row ye-note ye-scope",children:[(0,r.jsx)(i.IconShieldOutlineRegular,{size:14}),t.title," · ",ce[t.access]," · ",P.length," ",m?"篇文档":"条方案"]})]})}var G=require("react");var We=require("@deepseek-ai/dsh-client-ui-primitives/client");var s=require("react/jsx-runtime"),Ve=require("react"),ga={code:{copyLabel:"复制",copiedLabel:"已复制"},footnotes:"脚注"};function _e({body:e}){if(!e)return(0,s.jsx)("div",{className:"ye-note",
children:"暂无正文"});let a=e.replaceAll("![","！[");return(0,s.jsx)("div",{className:"ye-markdown",onClickCapture:n=>{let o=n.target.closest?.("a")?.getAttribute("href");o&&!/^(https?:|#)/i.test(
o)&&(n.preventDefault(),n.stopPropagation())},children:(0,s.jsx)(We.MarkdownText,{labels:ga,text:a,omitHtml:!0})})}function ha(e){let a=document.createElement("a");a.download=e.title.replace(/[/\\?%*:|"<>]/g,
"_").slice(0,120)+".md",a.href=URL.createObjectURL(new Blob([e.body],{type:"text/markdown;charset=utf-8"})),a.click(),setTimeout(()=>URL.revokeObjectURL(a.href),4e3)}function fa({item:e,team:a,draft:n,
setDraft:o,focus:t,update:c}){let{run:d,busy:p,error:f}=W(),l=be(e.access)&&!e.archived,g=n.match(/(?:^|\s)@([\p{L}\p{N}_-]*)$/u),m=a.libraries.find(x=>x.id===e.libraryId)?.readers??[],v=g?a.members.filter(
x=>m.includes(x.id)&&x.id!==a.me.id&&x.name.toLowerCase().startsWith(g[1].toLowerCase())).slice(0,8):[],b=()=>d(async()=>{let x=n.trim();x&&(await D("comment",{id:e.id,body:x}),o(""),await c())});return(0,s.jsxs)(
"section",{className:"ye-thread",children:[(0,s.jsxs)("h3",{children:["讨论 ",(0,s.jsx)("span",{className:"ye-note",children:e.comments.length})]}),e.comments.map(x=>(0,s.jsxs)("div",{className:"ye-\
comment",children:[(0,s.jsxs)("div",{className:"ye-row",children:[(0,s.jsx)(Q,{name:U(a,x.byId)}),(0,s.jsx)("strong",{children:U(a,x.byId)}),(0,s.jsx)("span",{className:"ye-note",children:Z(x.createdAt)})]}),
(0,s.jsx)("p",{children:x.body})]},x.id)),!e.comments.length&&(0,s.jsx)("p",{className:"ye-note",children:l?"输入 @ 提醒同事。":"还没有评论。"}),l&&(0,s.jsxs)("div",{className:"ye-compose\
r",children:[(0,s.jsx)("textarea",{ref:t,rows:3,"aria-label":"添加评论",maxLength:5e3,disabled:p,value:n,placeholder:"添加评论，@ 提醒成员",onChange:x=>o(x.target.value),onKeyDown:x=>{x.key===
"Enter"&&(x.ctrlKey||x.metaKey)&&!x.nativeEvent.isComposing&&(x.preventDefault(),b())}}),v.length>0&&(0,s.jsx)("div",{className:"ye-row ye-wrap",children:v.map(x=>(0,s.jsxs)(I,{onClick:()=>{o(n.slice(
0,n.lastIndexOf("@"))+"@"+x.name+" "),t.current?.focus()},children:["@",x.name]},x.id))}),(0,s.jsxs)("div",{className:"ye-between",children:[(0,s.jsx)(I,{label:"提及成员",onClick:()=>{o(n.trimEnd()+
(n.trim()?" ":"")+"@"),t.current?.focus()},children:"@"}),(0,s.jsx)(I,{variant:"primary",label:"发送评论",disabled:p||!n.trim(),icon:i.IconSendOutlineRegular,onClick:b,children:"发送"})]})]}),(0,s.jsx)(
j,{error:f})]})}function Xe(e){let{ids:a,byId:n}=e.sessions.list.getSnapshot(),o=new Set(e.workspaces.list.getSnapshot().archivedSessionIds);return a.map(t=>n[t]).filter(t=>t&&!t.blank&&!t.parentId&&t.
origin!=="subagent"&&!o.has(t.id))}function ba({item:e,ctx:a,update:n,close:o}){let[t,c]=(0,G.useState)(""),{run:d,busy:p,error:f}=W(),l=m=>d(async()=>{await D("session.bind",{id:e.id,sessionId:m.id}),
await n(),o()}),g=Xe(a).filter(m=>m.displayTitle.toLowerCase().includes(t.toLowerCase()));return(0,s.jsx)(ee,{title:"关联本机会话",close:o,busy:p,children:(0,s.jsxs)("div",{className:"ye-stack",
children:[(0,s.jsx)("span",{className:"ye-note",children:"团队只会看到你在跟进。会话标题和内容仅在本机可见。"}),(0,s.jsx)(i.Input,{placeholder:"搜索本机会话","data-modal\
-autofocus":!0,value:t,onChange:m=>c(m.target.value)}),(0,s.jsx)(j,{error:f}),(0,s.jsxs)("div",{className:"ye-choice-list",children:[g.map(m=>(0,s.jsxs)("button",{className:"ye-line",onClick:()=>l(m),
disabled:p,children:[(0,s.jsxs)("span",{className:"ye-row",children:[(0,s.jsx)(i.IconNewChatOutlineRegular,{size:16}),(0,s.jsx)("span",{children:m.displayTitle})]}),(0,s.jsx)("span",{className:"ye-not\
e",children:Z(m.updatedAt)})]},m.id)),!g.length&&(0,s.jsx)("p",{className:"ye-note",children:t?"没有匹配的会话。":"暂无可关联的会话，先用 DSH 跟进这条任务。"})]})]})})}function xa({
team:e,ctx:a,item:n,nudge:o,update:t,ask:c}){let[d,p]=(0,G.useState)(!1),[f,l]=(0,G.useState)(!1),g=n.bindings.find(h=>h.local),m=g?.sessionId&&Xe(a).find(h=>h.id===g.sessionId),v=[...new Set(n.bindings.
filter(h=>!h.local).map(h=>h.memberId))],b=be(n.access),x=()=>a.uiWorkspace.openSession(m.id);return(0,s.jsxs)("div",{className:"ye-session-box ye-stack",children:[(0,s.jsxs)("div",{className:"ye-betw\
een",children:[(0,s.jsx)("h3",{children:"跟进会话"}),b&&(0,s.jsx)(I,{icon:i.IconLinkOutlineRegular,onClick:()=>p(!0),children:g?"更换关联":"关联本机会话"})]}),g&&(0,s.jsxs)("div",{className:"\
ye-stack ye-session",children:[m?(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)("span",{className:"ye-row",children:[(0,s.jsx)(i.IconNewChatOutlineRegular,{size:16}),(0,s.jsx)("strong",{children:m.displayTitle})]}),
(0,s.jsx)(i.Button,{variant:"primary",onClick:x,children:"继续本机会话"})]}):(0,s.jsx)("p",{className:"ye-note",children:"本机会话已归档或不可用，可重新关联。"}),(0,s.jsx)(I,{onClick:()=>l(
!0),children:"解除关联"})]}),v.map(h=>(0,s.jsxs)("div",{className:"ye-between",children:[(0,s.jsxs)("span",{className:"ye-row",children:[(0,s.jsx)(Q,{name:U(e,h)}),h===e.me.id?"我在另一台设备跟进":
U(e,h)+" 正在跟进"]}),b&&h!==e.me.id&&(0,s.jsx)(I,{variant:"outline",onClick:()=>o(h),children:"催进度"})]},h)),n.details.assignee&&n.details.assignee!==e.me.id&&!v.includes(n.details.assignee)&&
b&&e.libraries.find(h=>h.id===n.libraryId)?.readers.includes(n.details.assignee)&&(0,s.jsx)(I,{variant:"outline",onClick:()=>o(n.details.assignee),children:"提醒负责人"}),!g&&b&&(0,s.jsx)(i.Button,
{variant:"outline",onClick:c,icon:(0,s.jsx)(i.IconNewChatOutlineRegular,{size:16}),children:"用 DSH 跟进"}),!n.bindings.length&&!b&&(0,s.jsx)("span",{className:"ye-note",children:"暂未关联会话"}),
d&&(0,s.jsx)(ba,{item:n,ctx:a,update:t,close:()=>p(!1)}),f&&(0,s.jsx)(oe,{title:"解除本机关联？",description:"DSH 中的聊天记录会保留。",submit:"解除关联",close:()=>l(!1),act:async()=>{
await D("session.unbind",{id:n.id}),await t()}})]})}function ke({id:e,version:a,team:n,jump:o,fallback:t}){let c=n.items.find(d=>d.id===e);return(0,s.jsxs)("button",{className:"ye-inline",onClick:()=>o(
c||{id:e},a),children:[(0,s.jsx)(i.IconLinkOutlineRegular,{size:14}),c?.identifier," ",c?.title||t,a?" · v"+a:""]})}function wa({item:e,team:a,editable:n,jump:o,update:t,create:c,setDialog:d}){let p=e.
details,{run:f,busy:l,error:g}=W(),m=v=>f(async()=>{await D("issue.save",{id:e.id,version:e.version,status:v}),await t()});return e.kind==="issue"?(0,s.jsxs)("section",{className:"ye-facts",children:[
(0,s.jsxs)("div",{className:"ye-between",children:[(0,s.jsx)("span",{children:"状态"}),(0,s.jsx)(B,{label:"任务状态",items:ne,value:p.status,disabled:!n||l,onChange:m})]}),(0,s.jsxs)("div",{className:"\
ye-between",children:[(0,s.jsx)("span",{children:"负责人"}),(0,s.jsx)("strong",{children:U(a,p.assignee)})]}),(0,s.jsxs)("div",{className:"ye-between",children:[(0,s.jsx)("span",{children:"优先级"}),
(0,s.jsx)("strong",{children:re[p.priority]})]}),(0,s.jsxs)("div",{className:"ye-between",children:[(0,s.jsx)("span",{children:"截止日期"}),(0,s.jsx)("strong",{children:p.due||"未设置"})]}),(0,s.jsx)(
j,{error:g})]}):e.kind==="idea"?(0,s.jsxs)("section",{className:"ye-facts",children:[(0,s.jsxs)("div",{className:"ye-between",children:[(0,s.jsx)("span",{children:"阶段"}),(0,s.jsx)(he,{status:p.status})]}),
(0,s.jsxs)("div",{className:"ye-between",children:[(0,s.jsx)("span",{children:"综合评分"}),(0,s.jsxs)("strong",{children:[p.score," / 125"]})]}),(0,s.jsxs)("div",{className:"ye-note",children:["影响\
力 ",p.impact," × 把握程度 ",p.confidence," × 可行性 ",p.ease]}),p.issueId?(0,s.jsx)(ke,{team:a,jump:o,id:p.issueId,fallback:"查看关联任务"}):n&&p.status!=="dropped"&&(0,s.jsx)(i.Button,
{variant:"primary",onClick:()=>d({type:"convert",item:e,libraryId:e.libraryId}),children:"转为项目任务"})]}):null}function ka({item:e,team:a,jump:n,navigate:o}){let t=e.details,c=(p,f)=>(0,s.jsx)(
ke,{team:a,jump:n,id:p,fallback:f},p),d=a.items.filter(p=>p.kind==="issue"&&p.projectId===e.id);return e.kind==="issue"?(0,s.jsxs)("div",{className:"ye-stack",children:[t.ideaId&&(0,s.jsxs)("div",{className:"\
ye-references",children:[(0,s.jsx)("h3",{children:"来源方案"}),c(t.ideaId,"查看方案")]}),t.dependsOn?.length>0&&(0,s.jsxs)("div",{className:"ye-references",children:[(0,s.jsx)("h3",{children:"\
前置任务"}),t.dependsOn.map(p=>c(p,"查看任务"))]})]}):e.kind==="project"?(0,s.jsxs)("div",{className:"ye-references",children:[(0,s.jsxs)("h3",{children:["项目任务 · ",d.length]}),d.map(p=>(0,s.jsxs)(
"div",{className:"ye-between",children:[c(p.id,"查看任务"),(0,s.jsx)(he,{status:p.status})]},p.id))]}):e.kind==="idea"?(0,s.jsxs)(s.Fragment,{children:[[["hypothesis","改进假设"],["experiment",
"验证方法"],["criteria","验收标准"],["outcome","验证结果"]].filter(([p])=>t[p]).map(([p,f])=>(0,s.jsxs)("section",{className:"ye-result",children:[(0,s.jsx)("h3",{children:f}),(0,s.jsx)(_e,
{body:t[p]})]},p)),t.sources.length>0&&(0,s.jsxs)("section",{className:"ye-references",children:[(0,s.jsx)("h3",{children:"引用文档"}),t.sources.map(p=>(0,Ve.createElement)(ke,{...p,key:p.id,team:a,
jump:n,fallback:"查看引用版本"}))]})]}):null}function Na({item:e,team:a,close:n,jump:o}){return(0,s.jsx)(ee,{title:"版本历史",close:n,children:(0,s.jsx)("div",{className:"ye-choice-list",children:e.
history.map((t,c)=>(0,s.jsxs)("button",{className:"ye-line",onClick:()=>{n(),o(e,c?t.version:void 0,!0)},children:[(0,s.jsxs)("span",{className:"ye-row",children:[(0,s.jsxs)("strong",{children:["v",t.
version]}),U(a,t.updatedBy),!c&&(0,s.jsx)(i.Tag,{tone:"success",children:"当前版本"})]}),(0,s.jsx)("span",{className:"ye-note",children:Z(t.updatedAt)})]},t.version))})})}function $e(e){let{ctx:a,
team:n,refresh:o,jump:t,back:c,create:d,target:p,setDialog:f}=e,[l,g]=(0,G.useState)(),[m,v]=(0,G.useState)(),[b,x]=(0,G.useState)(!1),[h,S]=(0,G.useState)(),[A,O]=(0,G.useState)(""),T=(0,G.useRef)(),
R=(0,G.useRef)(0),k=async()=>{let Y=++R.current;try{let V=await D("get",{id:p.id,version:p.version});Y===R.current&&(g(V),v())}catch(V){Y===R.current&&(v(V),[401,403,404].includes(V.status)&&g())}};(0,G.useEffect)(
()=>(k(),()=>{R.current++}),[p,n]);let z=Y=>{O(V=>(V.trimEnd()?V.trimEnd()+`
`:"")+"@"+U(n,Y)+" 请更新一下进度，有需要协助的地方吗？"),T.current?.focus()},L=()=>{let Y={doc:"请概括要点，标出待验证的信息。",idea:"请评估方案，给出下一轮验证计划。",
issue:"请先用 teamspace_bind 把当前会话关联到此任务，再梳理下一步和阻碍。",project:"请整理未完成的任务和阻碍。"}[l.kind];a.uiWorkspace.startSession(void 0,{prompt:"\
请用 teamspace_read 读取团队空间中的 "+(l.identifier||l.id)+"。"+Y,whenDraftExists:"append"})},M=(0,s.jsx)(I,{icon:i.IconChevronLeftOutlineRegular,onClick:c,children:"返回"});if(!l)return(0,s.jsxs)(
"div",{className:"ye-stack",children:[M,m?(0,s.jsx)(j,{error:m}):(0,s.jsx)("span",{role:"status",children:"正在读取…"})]});let P=l.kind==="doc",ie=l.kind==="idea",H=l.kind==="issue",_=p.version!==
void 0&&l.history[0]?.version!==p.version,J=pe(l.access)&&!l.archived&&!_&&!(ie&&l.details.issueId),me=async()=>{await D("doc.restore",{id:l.id,version:l.history[0].version,restoreVersion:p.version}),
await o(),t(l,void 0,!0)},C=async()=>{await D("archive",{id:l.id,version:l.version,archived:!l.archived}),await o(),c()};return(0,s.jsxs)("div",{className:"ye-stack",children:[(0,s.jsxs)("div",{className:"\
ye-between ye-wrap",children:[(0,s.jsxs)("div",{className:"ye-row",children:[M,(0,s.jsxs)("span",{className:"ye-note",children:[l.identifier||de[l.kind]," · v",l.version]}),!!l.archived&&(0,s.jsx)(i.Tag,
{children:"已归档"})]}),(0,s.jsxs)("div",{className:"ye-row ye-wrap ye-tools",children:[P&&(0,s.jsx)(I,{icon:i.IconDownloadOutlineRegular,label:"导出 Markdown",onClick:()=>ha(l)}),P&&(0,s.jsx)(I,
{icon:i.IconClockOutlineRegular,onClick:()=>x(!0),children:"版本历史"}),P&&!_&&pe(l.access)&&(0,s.jsx)(I,{icon:i.IconArchiveOutlineRegular,onClick:()=>S("archive"),children:l.archived?"移出归档":
"归档"}),!H&&!_&&!l.archived&&(0,s.jsx)(I,{icon:i.IconNewChatOutlineRegular,variant:"outline",onClick:L,children:"询问 DSH"}),J&&P&&(0,s.jsx)(I,{variant:"outline",icon:i.IconLightOutlineRegular,onClick:()=>d(
"idea",{seed:{sourceIds:[l.id]}}),children:"基于文档提方案"}),J&&(0,s.jsxs)(I,{icon:i.IconEditOutlineRegular,variant:"primary",onClick:()=>d(l.kind,{item:l}),children:["编辑",de[l.kind]]})]})]}),
(0,s.jsx)(j,{error:m}),_&&(0,s.jsxs)("div",{className:"ye-panel ye-between",children:[(0,s.jsxs)("span",{children:["正在查看历史版本 v",l.version]}),(0,s.jsxs)("div",{className:"ye-row",children:[
(0,s.jsx)(I,{onClick:()=>t(l,void 0,!0),children:"查看最新版"}),!l.archived&&pe(l.access)&&(0,s.jsx)(I,{variant:"outline",onClick:()=>S("restore"),children:"恢复此版本"})]})]}),(0,s.jsxs)("d\
iv",{className:"ye-detail",children:[(0,s.jsxs)("article",{className:"ye-article",children:[(0,s.jsx)("h2",{children:l.title}),(0,s.jsxs)("div",{className:"ye-note ye-row",children:[(0,s.jsx)(Q,{name:U(
n,l.updatedBy)}),U(n,l.updatedBy)," · ",Z(l.updatedAt)," 更新 · ",ce[l.access]]}),P&&l.details.file&&(0,s.jsx)(Pe,{item:l}),(0,s.jsx)(_e,{body:l.body}),(0,s.jsx)(ka,{...e,item:l})]}),(0,s.jsxs)("a\
side",{children:[(0,s.jsx)(wa,{...e,item:l,editable:J,update:k}),H&&(0,s.jsx)(xa,{ctx:a,item:l,team:n,nudge:z,ask:L,update:k}),(0,s.jsx)(fa,{item:l,team:n,update:k,focus:T,draft:A,setDraft:O})]})]}),b&&
(0,s.jsx)(Na,{item:l,team:n,jump:t,close:()=>x(!1)}),h==="restore"&&(0,s.jsx)(oe,{title:"恢复这个版本？",description:"将复制所选内容生成一个新版本，保留全部历史。",submit:"\
确认恢复",close:()=>S(),act:me}),h==="archive"&&(0,s.jsx)(oe,{title:l.archived?"恢复这篇文档？":"将文档归档？",description:l.archived?"这篇文档会重新出现在文档列表中。":
"归档后暂时不能编辑，仍可从已归档列表找回。",submit:l.archived?"确认恢复":"确认归档",close:()=>S(),act:C})]})}var Qe=`.ye-space,.ye-dialog{--ye-text: var(--dsw-alias-label-primary);--ye-muted: var(--dsw-alias-label-secondary);--ye-faint: var(--dsw-alias-label-tertiary);--ye-line: var(--dsw-alias-border-l2);--\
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
`;var Ge=`.ye-filters .ye-select,.ye-select.ye-compact{font-size:13px;border-color:var(--ye-line)}.ye-filters .ye-select{max-width:144px}.ye-search{width:230px;max-width:100%}.ye-project-picker .ye-sele\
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
`;var Je=`.ye-detail{display:grid;grid-template-columns:minmax(0,1fr) clamp(270px,30%,350px);gap:clamp(24px,3vw,44px)}.ye-detail>aside{border-left:1px solid var(--ye-line);padding-left:clamp(18px,2vw,30\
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
`;var w=require("react/jsx-runtime"),za=["slots","uiWorkspace","sessions","workspaces"],Ye="yuanease-teamspace";function Da(e){e.slots.inject("sidebar.panellist",()=>e.slots.register({name:"sidebar.pane\
llist",id:Ye,order:5,label:()=>"团队空间"},La)),e.slots.inject("main",()=>e.slots.register({name:"main",key:Ye},()=>(0,w.jsx)(Oa,{ctx:e})))}function La({size:e}){let[a,n]=(0,F.useState)(0);return(0,F.useEffect)(
()=>{let o=new AbortController,t=async()=>{if(!(document.hidden||document.querySelector(".ye-space")))try{if(!(await D("status",{},o.signal)).connected)return n(0);let{unread:p}=await D("unread",{},o.
signal);n(p)}catch{n(0)}},c=p=>n(p.detail);t();let d=setInterval(t,15e3);return window.addEventListener("ye-unread",c),document.addEventListener("visibilitychange",t),()=>{o.abort(),clearInterval(d),window.
removeEventListener("ye-unread",c),document.removeEventListener("visibilitychange",t)}},[]),(0,w.jsxs)("span",{style:{position:"relative",display:"inline-flex"},children:[(0,w.jsx)(i.IconUsersOutlineRegular,
{size:e}),a>0&&(0,w.jsx)("span",{"aria-label":a+" 条未读",style:{position:"absolute",right:-2,top:-2,background:"var(--dsw-alias-state-business-primary)",width:6,height:6,borderRadius:"50%"}})]})}function Oa({
ctx:e}){let[a,n]=(0,F.useState)(),[o,t]=(0,F.useState)(),[c,d]=(0,F.useState)(),p=(0,F.useRef)(0),f=(0,F.useRef)(!1),l=(0,F.useCallback)(async g=>{let m=++p.current;f.current=!0;try{let v=g||await D("\
status");if(p.current!==m)return;n(v);let b=v.connected?await Ie(D):null;if(p.current!==m)return;t(b),d(),window.dispatchEvent(new CustomEvent("ye-unread",{detail:b?.unread||0}))}catch(v){if(p.current!==
m)return;d(v),(v.status===401||v.status===403)&&t(null)}finally{p.current===m&&(f.current=!1)}},[]);return(0,F.useEffect)(()=>{l();let g=()=>{!document.hidden&&!f.current&&l()},m=setInterval(g,6e3);return document.
addEventListener("visibilitychange",g),()=>{p.current++,clearInterval(m),document.removeEventListener("visibilitychange",g)}},[l]),(0,w.jsxs)("div",{className:"ye-space",children:[(0,w.jsx)("style",{children:Qe+
Ge+Je}),c&&!o?(0,w.jsx)("div",{className:"ye-welcome",children:(0,w.jsxs)("div",{className:"ye-onboard",children:[(0,w.jsx)("h1",{children:"连接团队空间"}),a?.connected?(0,w.jsx)(xe,{status:a,error:c,
onReady:l,refresh:()=>l()}):(0,w.jsxs)(w.Fragment,{children:[(0,w.jsx)(j,{error:c}),(0,w.jsx)(i.Button,{onClick:()=>l(),children:"重试"})]})]})}):a&&!a.connected?(0,w.jsx)(ze,{status:a,onReady:l}):o?
(0,w.jsx)(Ra,{ctx:e,team:o,status:a,error:c,refresh:l},o.me.deviceId):(0,w.jsx)("div",{className:"ye-empty",role:"status",children:"正在连接团队空间…"})]})}var Ea={doc:i.IconFolderOpenOutlineRegular,
idea:i.IconLightOutlineRegular,issue:i.IconChecklistOutlineRegular,inbox:i.IconSendOutlineRegular};function Ra({ctx:e,team:a,status:n,error:o,refresh:t}){let[c,d]=(0,F.useState)("doc"),[p,f]=(0,F.useState)(),
[l,g]=(0,F.useState)(),[m,v]=(0,F.useState)(),[b,x]=(0,F.useState)(""),[h,S]=(0,F.useState)(""),[A,O]=(0,F.useState)(""),[T,R]=(0,F.useState)([]),k=a.libraries.find(N=>N.id===p)||a.libraries[0],z=l?.kind||
a.items.find(N=>N.id===l?.id)?.kind,L=z==="project"?"issue":z||c,M=a.items.filter(N=>N.libraryId===k?.id),P=M.filter(N=>N.kind==="project"),ie=P.find(N=>N.id===b)||P[0],H=pe(k?.access),_=()=>v(),J=(N,le,Ze=!1)=>{
N.libraryId&&f(N.libraryId),N.projectId&&x(N.projectId),Ze||R(ea=>[...ea,l]),g({id:N.id,kind:N.kind,libraryId:N.libraryId,version:le}),_()},me=()=>{T.at(-1)?.libraryId&&f(T.at(-1).libraryId),g(T.at(-1)),
R(T.slice(0,-1))};function C(N,le=k?.id){d(N),f(le),S(""),R([]),g(),_()}let te={ctx:e,team:a,status:n,lib:k,available:M,canWrite:H,projects:P,selected:ie,page:c,search:h,setSearch:S,setProject:x,setDialog:v,
create:(N,le={})=>v({type:"editor",kind:N,libraryId:k?.id,...le}),close:_,refresh:t,jump:J,navigate:C,saved:async N=>{_(),await t(),N.kind==="project"?(x(N.id),C("issue",N.libraryId)):l?.id===N.id?J(N,
void 0,!0):(N.kind==="issue"&&x(N.projectId),m?.type==="convert"?(d("issue"),S(""),f(N.libraryId),R([]),g({id:N.id,kind:N.kind,libraryId:N.libraryId})):J(N))},back:me};return(0,F.useEffect)(()=>{if(A){
let N=setTimeout(()=>O(""),3500);return()=>clearTimeout(N)}},[A]),(0,F.useEffect)(()=>{(l?.libraryId&&!a.libraries.some(N=>N.id===l.libraryId)||m?.libraryId&&!a.libraries.some(N=>N.id===m.libraryId))&&
(C("doc"),O("对该资料库的访问权已变更。"))},[a]),(0,w.jsxs)("div",{className:"ye-shell",children:[(0,w.jsxs)("header",{className:"ye-head",children:[(0,w.jsxs)("div",{className:"ye-row ye\
-team-title",children:[(0,w.jsx)("h1",{title:a.team,children:a.team}),(0,w.jsxs)("span",{className:"ye-state",title:n.host+":"+n.port,children:[(0,w.jsx)("span",{className:"ye-dot"+(o?" ye-off":"")}),
o?"连接中断":n.hosting?"本机托管":"已连接"]})]}),(0,w.jsxs)("div",{className:"ye-row ye-controls",children:[(0,w.jsxs)(I,{label:"收件箱",icon:i.IconSendOutlineRegular,onClick:()=>C("inbo\
x"),"aria-pressed":c==="inbox"&&!l,children:["收件箱",a.unread>0&&(0,w.jsx)("span",{className:"ye-count",children:a.unread})]}),(0,w.jsxs)(I,{label:"成员与连接",variant:"outline",icon:i.IconUsersOutlineRegular,
onClick:()=>v({type:"settings"}),children:[a.members.length," 人"]}),(0,w.jsxs)("span",{className:"ye-row ye-user",title:"@"+a.me.name,children:[(0,w.jsx)(Q,{name:a.me.name}),(0,w.jsx)("span",{children:a.
me.name})]})]})]}),(0,w.jsxs)("div",{className:"ye-nav",children:[(0,w.jsx)("nav",{"aria-label":"团队功能",children:["doc","idea","issue"].map(N=>{let le=Ea[N];return(0,w.jsxs)("button",{type:"but\
ton","aria-current":L===N?"page":void 0,onClick:()=>C(N),children:[(0,w.jsx)(le,{size:17}),Ne[N]]},N)})}),(0,w.jsxs)("div",{className:"ye-row ye-lib",children:[k&&(0,w.jsxs)(w.Fragment,{children:[(0,w.jsx)(
B,{label:"当前资料库",items:se(a.libraries),value:k.id,onChange:N=>C(c==="inbox"?"doc":c,N)}),k.access==="owner"?(0,w.jsx)(I,{icon:i.IconShareOutlineRegular,label:"管理资料库权限",onClick:()=>v(
{type:"library",lib:k,libraryId:k.id})}):(0,w.jsx)(i.Tag,{children:{view:"查看",comment:"评论",edit:"编辑"}[k.access]})]}),(0,w.jsx)(I,{icon:i.IconPlusOutlineRegular,label:"新建资料库",onClick:()=>v(
{type:"library"})})]})]}),o&&(0,w.jsxs)("div",{className:"ye-row ye-warning",children:[(0,w.jsx)(j,{error:o}),(0,w.jsx)(I,{onClick:()=>t(),icon:i.IconRefreshOutlineRegular,children:"重试"}),(0,w.jsx)(
I,{icon:i.IconSettingsOutlineRegular,onClick:()=>v({type:"settings",initial:"connection"}),children:"连接设置"})]}),A&&(0,w.jsx)("div",{role:"status",className:"ye-note",children:A}),l?(0,w.jsx)($e,
{...te,target:l},l.id+"-"+l.version):c==="inbox"?(0,w.jsx)(Ue,{...te}):k?(0,w.jsx)(Ke,{...te},c+k.id):(0,w.jsx)(ye,{icon:i.IconFolderOpenOutlineRegular,title:"还没有可用的资料库",description:"\
创建一个资料库，或请同事为你开放访问权限。",children:(0,w.jsx)(i.Button,{variant:"primary",onClick:()=>v({type:"library"}),children:"新建资料库"})}),m?.type==="settings"&&(0,w.jsx)(
De,{...te,onReady:t,initial:m.initial}),m?.type==="library"&&(0,w.jsx)(Ee,{...te,initial:m.lib}),m?.type==="editor"&&(0,w.jsx)(Be,{...te,...m}),m?.type==="convert"&&(0,w.jsx)(Te,{...te,...m})]})}
return module.exports; } });

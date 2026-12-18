window.__ModuleLoader__.load({ id: "dsh-teamspace", factory: (require) => { var module = {exports: {}}; var exports = module.exports;
var xe=Object.defineProperty;var sa=Object.getOwnPropertyDescriptor;var oa=Object.getOwnPropertyNames;var ra=Object.prototype.hasOwnProperty;var la=(e,a)=>{for(var n in a)xe(e,n,{get:a[n],enumerable:!0})},ca=(e,a,n,s)=>{if(a&&typeof a=="object"||typeof a=="function")for(let t of oa(a))!ra.call(e,t)&&t!==n&&xe(e,t,{get:()=>a[t],enumerable:!(s=
sa(a,t))||s.enumerable});return e};var da=e=>ca(xe({},"__esModule",{value:!0}),e);var Pa={};la(Pa,{apply:()=>Ra,inject:()=>Ea});module.exports=da(Pa);var P=require("react");var he=require("react");var ee={backlog:"待规划",todo:"待开始",in_progress:"进行中",blocked:"受阻",done:"已完成"},de={draft:"构思中",testing:"验证中",validated:"已验证",dropped:"已搁置",converted:"已\
转任务"},se={urgent:"紧急",high:"高",medium:"中",low:"低"};var i=require("@deepseek-ai/dsh-client-ui-primitives/client"),O=require("react/jsx-runtime");var pe={none:"无权限",view:"可查看",comment:"可评论",edit:"可编辑",owner:"所有者"},ye={doc:"文档",idea:"方案",project:"项目",issue:"任务"};var Ie={doc:"资料库",idea:"创新工坊",issue:"项目管理",inbox:"收件箱"},me=e=>e==="edit"||e==="owner",we=e=>me(e)||e==="comment",F=(e,a)=>a?e.members.find(n=>n.id===a)?.name||"已离开成员":
"未指派",le=e=>Object.fromEntries(e.map(a=>[a.id,a.name??a.title])),Z=e=>new Date(e).toLocaleString("zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",hour12:!1}),pa=e=>Object.entries(
e).map(([a,n])=>({value:a,label:n})),Se=()=>{let e=new Date;return new Date(+e-e.getTimezoneOffset()*6e4).toISOString().slice(0,10)};async function z(e,a={},n){let s=await fetch(new URL("./api/teamspa\
ce",document.baseURI),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...a,op:e}),signal:n,cache:"no-store"}),t=await s.json().catch(()=>null);if(!s.ok||!t)throw Object.
assign(Error(t?.error||"无法连接本机插件，请重新打开 DSH"),{code:t?.code,status:s.status});return t}function _(){let[e,a]=(0,he.useState)(!1),[n,s]=(0,he.useState)(),t=(0,he.useRef)(!1);
async function p(c){if(!t.current){t.current=!0,a(!0),s();try{return await c()}catch(d){s(d)}finally{t.current=!1,a(!1)}}}return{busy:e,error:n,setError:s,run:p}}function R({error:e}){return e?(0,O.jsx)(
"div",{className:"ye-error",role:"alert",children:e.message||String(e)}):null}function K({name:e,hint:a,children:n}){return(0,O.jsxs)("label",{className:"ye-field",children:[(0,O.jsx)("span",{children:e}),
n,a&&(0,O.jsx)("small",{children:a})]})}function A({label:e,items:a,value:n,onChange:s,className:t="",...p}){return(0,O.jsx)("select",{className:"ye-select "+t,"aria-label":e,value:n??"",onChange:c=>s(
c.target.value),...p,children:Object.entries(a).map(([c,d])=>(0,O.jsx)("option",{value:c,children:d},c))})}function fe({label:e,items:a,value:n,onChange:s,id:t}){return(0,O.jsx)(i.SegmentedControl,{label:e,
id:"ye-"+t,value:n,onChange:s,options:pa(a)})}function C({icon:e,label:a,children:n,...s}){return(0,O.jsx)(i.Button,{size:"sm","aria-label":a,title:a,icon:e&&(0,O.jsx)(e,{size:16}),...s,children:n})}function be({
status:e}){let a={in_progress:"info",testing:"info",done:"success",validated:"success",blocked:"danger",dropped:"warning",converted:"success"}[e]||"neutral";return(0,O.jsx)(i.Tag,{tone:a,children:ee[e]||
de[e]||e})}function $({name:e}){return(0,O.jsx)("span",{"aria-hidden":"true",className:"ye-avatar",children:[...e][0]?.toUpperCase()})}function ue({icon:e,title:a,description:n,children:s}){return(0,O.jsxs)(
"div",{className:"ye-empty",children:[(0,O.jsx)("div",{className:"ye-empty-icon",children:(0,O.jsx)(e,{size:26})}),(0,O.jsx)("h2",{children:a}),n&&(0,O.jsx)("p",{children:n}),s&&(0,O.jsx)("div",{className:"\
ye-row ye-center",children:s})]})}function ae({title:e,children:a,close:n,footer:s,wide:t=!1,busy:p=!1,tone:c}){return(0,O.jsx)(i.Modal,{open:!0,onClose:p?()=>{}:n,closeLabel:"关闭",title:e,tone:c,className:"\
ye-dialog"+(t?" ye-wide":""),contentClassName:"ye-dialog-scroll",footer:s,children:a})}function ce({title:e,description:a,submit:n,close:s,act:t}){let{busy:p,error:c,run:d}=_();return(0,O.jsx)(ae,{title:e,
close:s,busy:p,tone:"warning",footer:(0,O.jsxs)(O.Fragment,{children:[(0,O.jsx)(i.Button,{onClick:s,children:"取消"}),(0,O.jsx)(i.Button,{variant:"primary",disabled:p,onClick:()=>d(async()=>{await t(),
s()}),children:n})]}),children:(0,O.jsxs)("div",{className:"ye-stack",children:[(0,O.jsx)("div",{children:a}),(0,O.jsx)(R,{error:c})]})})}async function ze(e){let a=await e("overview");if(!a.more)return a;let n=new Map(a.items.map(c=>[c.id,c])),s=new Set(a.libraries.map(c=>c.id)),t=a,p=t.items.length;for(;t.more;){t=await e("search",{limit:1e3,
offset:p});let c=n.size;for(let d of t.items)s.has(d.libraryId)&&n.set(d.id,d);if(n.size===c)break;p+=t.items.length}return{...a,items:[...n.values()],more:!1}}var V=require("react");var u=require("react/jsx-runtime");function De({status:e,host:a,setHost:n,port:s,setPort:t}){let p=e.addresses.map(c=>[c,c==="127.0.0.1"?c+" · 仅本机":c+" · 内网"]);return(0,u.jsxs)("div",{className:"\
ye-host-fields",children:[(0,u.jsx)(K,{name:"主机地址",children:e.connected&&!e.hosting?(0,u.jsx)(i.Input,{"aria-label":"主机地址",value:a,onChange:c=>n(c.target.value)}):(0,u.jsx)(A,{label:"主\
机地址",items:Object.fromEntries(p),value:a,onChange:n})}),(0,u.jsx)(K,{name:"端口",children:(0,u.jsx)(i.Input,{type:"number","aria-label":"端口",min:"1024",max:"65535",required:!0,value:s,onChange:c=>t(
c.target.value)})})]})}function Le({status:e,onReady:a}){let[n,s]=(0,V.useState)("create"),[t,p]=(0,V.useState)(e.addresses.find(D=>D!=="127.0.0.1")||"127.0.0.1"),[c,d]=(0,V.useState)(47821),[f,l]=(0,V.useState)(
""),[g,m]=(0,V.useState)(""),[v,b]=(0,V.useState)(""),[x,h]=(0,V.useState)(""),{busy:I,error:U,setError:E,run:q}=_(),j=n==="create",N=!j&&f.trim().endsWith("~D");return(0,u.jsx)("section",{className:"\
ye-welcome",children:(0,u.jsxs)("div",{className:"ye-onboard",children:[(0,u.jsx)("div",{className:"ye-mark",children:(0,u.jsx)(i.IconUsersOutlineRegular,{size:27})}),(0,u.jsx)("h1",{children:j?"创建团队空\
间":"配对团队空间"}),(0,u.jsx)("p",{children:j?"把文档、创新方案和项目留在团队内网。":"向管理员获取配对码，或从自己的设备中生成。"}),(0,u.jsx)(fe,{label:"\
连接方式",id:"join",value:n,onChange:D=>{s(D),E()},items:{create:"在本机创建",join:"配对已有空间"}}),(0,u.jsxs)("form",{onSubmit:D=>{D.preventDefault(),q(async()=>{let T=j?{host:t,port:Number(
c),team:g,name:v,label:x}:{invite:f,name:v,label:x};await a(await z(n,T))})},className:"ye-stack",children:[j?(0,u.jsx)(K,{name:"空间名称",children:(0,u.jsx)(i.Input,{"aria-label":"空间名称",placeholder:"\
例如，产品研发组",value:g,required:!0,maxLength:60,onChange:D=>m(D.target.value)})}):(0,u.jsx)(K,{name:"配对码",children:(0,u.jsx)("textarea",{"aria-label":"配对码",className:"ye-area ye\
-code",rows:3,required:!0,value:f,spellCheck:!1,onChange:D=>l(D.target.value),placeholder:"粘贴完整配对码"})}),(0,u.jsxs)("div",{className:"ye-pair",children:[!N&&(0,u.jsx)(K,{name:"成员名",
children:(0,u.jsx)(i.Input,{"aria-label":"成员名",placeholder:"同事用它 @ 你",value:v,required:!0,maxLength:32,onChange:D=>b(D.target.value)})}),(0,u.jsx)(K,{name:"设备名",children:(0,u.jsx)(
i.Input,{"aria-label":"设备名",value:x,placeholder:"例如，办公电脑",maxLength:50,onChange:D=>h(D.target.value)})})]}),j&&(0,u.jsx)(De,{status:e,host:t,setHost:p,port:c,setPort:d}),(0,u.jsx)(
R,{error:U}),(0,u.jsx)(i.Button,{type:"submit",variant:"primary",disabled:I,children:I?"正在连接…":j?"创建空间":N?"配对我的设备":"加入空间"})]}),(0,u.jsxs)("div",{className:"ye-not\
e ye-row",children:[(0,u.jsx)(i.IconShieldOutlineRegular,{size:15}),j?t==="127.0.0.1"?"仅本机可用，之后可切换内网地址。":"加密连接 · 其他成员连接时，请保持 DSH 运行。":
"仅使用来自可信成员的一次性配对码。"]})]})})}function ke({status:e,onReady:a,refresh:n,error:s,lastMemberDevice:t=!1}){let[p,c]=(0,V.useState)(e.hosting&&!e.addresses.includes(e.host)?
e.addresses[0]:e.host),[d,f]=(0,V.useState)(e.port),l=_(),[g,m]=(0,V.useState)(!1);return(0,u.jsxs)("div",{className:"ye-stack",children:[(0,u.jsx)(R,{error:s}),(0,u.jsx)(De,{status:e,host:p,setHost:c,
port:d,setPort:f}),(0,u.jsx)("div",{className:"ye-note",children:e.hosting?"更换主机地址后，请通知成员更新连接。":"更换地址时会核验原主机证书。"}),(0,u.jsxs)("div",{className:"\
ye-row ye-wrap",children:[n&&(0,u.jsx)(i.Button,{variant:"outline",onClick:n,icon:(0,u.jsx)(i.IconRefreshOutlineRegular,{size:15}),children:"重试"}),!e.hosting&&(0,u.jsx)(i.Button,{onClick:()=>m(!0),
children:"解除配对"}),(0,u.jsx)("span",{className:"ye-grow"}),(0,u.jsx)(i.Button,{variant:"primary",disabled:l.busy,onClick:()=>l.run(async()=>a(await z("relocate",{host:p,port:Number(d)}))),children:"\
更新连接"})]}),(0,u.jsx)(R,{error:l.error}),g&&(0,u.jsx)(ce,{title:"解除这台设备的配对？",submit:"解除配对",close:()=>m(!1),description:s?"本机会话关联将被清除。若主机离线，请让管理员撤销本机的访问权。":
t?"这是你的最后一台设备。解除后将退出团队，重新加入需要重新授权。换机请先配对新设备。":"本机关联会被清除。再次连接需要新的配对码。",act:async()=>a(
await z("leave",{forget:!!s}))})]})}function ya({team:e,status:a,refresh:n}){let{run:s,error:t,busy:p}=_(),[c,d]=(0,V.useState)(),[f,l]=(0,V.useState)(!1),g=(0,V.useRef)(),m=h=>s(async()=>{let I=await z(
"invite",{personal:h});d({...I,personal:h}),l(!1),await n()}),v=async()=>{try{await navigator.clipboard.writeText(c.invite),l(!0)}catch{g.current?.select(),l(!1)}},b=h=>s(async()=>{await z("cancelInvi\
te",{id:h}),c?.id===h&&d(),await n()}),x=c&&e.invites.some(h=>h.id===c.id);return(0,u.jsxs)("div",{className:"ye-stack",children:[a.host==="127.0.0.1"&&(0,u.jsx)("div",{className:"ye-note",children:"当\
前仅本机可连接。跨电脑协作请先在「连接」选择内网地址。"}),(0,u.jsxs)("div",{className:"ye-row ye-wrap",children:[e.me.role==="owner"&&(0,u.jsx)(i.Button,{variant:"primary",disabled:p,
onClick:()=>m(!1),icon:(0,u.jsx)(i.IconUsersOutlineRegular,{size:16}),children:"邀请新成员"}),(0,u.jsx)(i.Button,{variant:"outline",disabled:p,onClick:()=>m(!0),children:"配对我的其他设备"})]}),
x&&(0,u.jsxs)("div",{className:"ye-panel ye-stack",children:[(0,u.jsxs)("div",{className:"ye-between",children:[(0,u.jsx)("strong",{children:c.personal?"仅限本人使用":"新成员配对码"}),(0,u.jsx)(
C,{variant:"outline",icon:f?i.IconCheckOutlineRegular:i.IconCopyOutlineRegular,onClick:v,children:f?"已复制":"复制配对码"})]}),(0,u.jsx)("textarea",{"aria-label":"一次性配对码",className:"\
ye-area ye-code",ref:g,spellCheck:!1,rows:3,value:c.invite,readOnly:!0,onClick:h=>h.currentTarget.select()}),(0,u.jsxs)("div",{className:"ye-note",children:[c.personal?"持码者将以你的身份访问空间，请勿转发。":
"请通过可信渠道发给一位成员。","10 分钟内有效，仅可用一次。"]})]}),(0,u.jsx)(R,{error:t}),e.invites.length>0&&(0,u.jsxs)("div",{children:[(0,u.jsx)("h3",{children:"待使用的配对码"}),
e.invites.map(h=>(0,u.jsxs)("div",{className:"ye-line",children:[(0,u.jsxs)("span",{children:[h.asMember?"本人设备":"新成员"," · ",Z(h.expires)," 到期"]}),(0,u.jsx)(C,{label:"撤销配对码",
disabled:p,onClick:()=>b(h.id),children:"撤销"})]},h.id))]})]})}function Oe({team:e,status:a,close:n,refresh:s,onReady:t,initial:p="invite"}){let[c,d]=(0,V.useState)(p),[f,l]=(0,V.useState)(),g=e.me.
role==="owner",m=b=>e.devices.filter(x=>x.memberId===b).length===1,v=async()=>{await z(f.device?"revokeDevice":"revoke",f.device?{id:f.id}:{memberId:f.id}),await s()};return(0,u.jsxs)(ae,{title:"成员与连接",
close:n,children:[(0,u.jsxs)("div",{className:"ye-stack",children:[(0,u.jsx)(fe,{id:"manage",label:"管理空间",value:c,onChange:d,items:{invite:"配对",members:"成员",devices:"设备",connection:"\
连接"}}),c==="invite"&&(0,u.jsx)(ya,{team:e,status:a,refresh:s}),c==="members"&&(0,u.jsx)("div",{children:e.members.map(b=>(0,u.jsxs)("div",{className:"ye-line",children:[(0,u.jsxs)("div",{className:"\
ye-row",children:[(0,u.jsx)($,{name:b.name}),"@",b.name,b.id===e.me.id&&"（我）"]}),b.role==="owner"?(0,u.jsx)(i.Tag,{tone:"info",children:"管理员"}):g?(0,u.jsx)(C,{onClick:()=>l(b),children:"移出\
团队"}):(0,u.jsx)(i.Tag,{children:"成员"})]},b.id))}),c==="devices"&&(0,u.jsx)("div",{children:e.devices.map(b=>(0,u.jsxs)("div",{className:"ye-line",children:[(0,u.jsxs)("div",{children:[(0,u.jsx)(
"strong",{children:b.label}),(0,u.jsxs)("div",{className:"ye-note",children:[F(e,b.memberId)," · ",Z(b.joined)," 加入"]})]}),b.id===e.me.deviceId?(0,u.jsx)(i.Tag,{tone:"success",children:"本机"}):
b.hosting?(0,u.jsx)(i.Tag,{children:"托管主机"}):m(b.memberId)?(0,u.jsx)("span",{className:"ye-note",children:"最后一台设备 · 请从成员页移出"}):(0,u.jsx)(C,{onClick:()=>l({...b,device:!0}),
children:"撤销设备"})]},b.id))}),c==="connection"&&(0,u.jsxs)(u.Fragment,{children:[(0,u.jsxs)("div",{className:"ye-row",children:[(0,u.jsx)(i.IconDatabaseOutlineRegular,{size:16}),e.team,(0,u.jsx)(
i.Tag,{tone:"success",children:a.hosting?"本机托管":"已加密连接"})]}),(0,u.jsx)(ke,{lastMemberDevice:!g&&m(e.me.id),status:a,onReady:async b=>{await t(b),n()}})]})]}),f&&(0,u.jsx)(ce,{title:f.
device?"撤销「"+f.label+"」的访问权？":"将 @"+f.name+" 移出团队？",description:f.device?"该设备需重新配对，成员的其他设备仍可使用。":"此人的所有设备将失去访问权。请先让对方移交资料库，否则原有的\
共享权限将被冻结。",submit:f.device?"撤销":"移出团队",act:v,close:()=>l()})]})}var te=require("react");var y=require("react/jsx-runtime"),je=Object.fromEntries(Object.entries(pe).filter(([e])=>e!=="owner"));function Ne({busy:e,close:a,submit:n,form:s="ye-edit",error:t}){return(0,y.jsxs)("div",{className:"\
ye-between ye-footer",children:[(0,y.jsx)(R,{error:t}),(0,y.jsx)("span",{className:"ye-grow"}),(0,y.jsx)(i.Button,{disabled:e,onClick:a,children:"取消"}),(0,y.jsx)(i.Button,{variant:"primary",form:s,
type:"submit",disabled:e,children:e?"保存中…":n})]})}function Re({team:e,initial:a,close:n,refresh:s,navigate:t}){let[p,c]=(0,te.useState)(a?.title||""),[d,f]=(0,te.useState)(a?.teamRole||"none"),
[l,g]=(0,te.useState)(a?.grants||{}),[m,v]=(0,te.useState)(""),[b,x]=(0,te.useState)(!1),{run:h,error:I,busy:U}=_(),E=e.members.filter(N=>N.id!==e.me.id),q=E.filter(N=>a?.editors.includes(N.id));return(0,y.jsxs)(
ae,{title:a?"管理资料库权限":"新建资料库",busy:U,close:n,footer:(0,y.jsx)(Ne,{busy:U,close:n,error:I,submit:a?"保存权限":"创建资料库"}),children:[(0,y.jsxs)("form",{className:"ye-\
stack",id:"ye-edit",onSubmit:N=>{N.preventDefault(),h(async()=>{let L=Object.fromEntries(E.filter(T=>l[T.id]).map(T=>[T.id,l[T.id]])),D=await z(a?"library.share":"library.create",{title:p,teamRole:d,grants:L,
id:a?.id,version:a?.version});await s(),t("doc",D.id)})},children:[(0,y.jsx)(K,{name:"资料库名称",children:(0,y.jsx)(i.Input,{required:!0,"data-modal-autofocus":!0,maxLength:80,value:p,"aria-labe\
l":"资料库名称",onChange:N=>c(N.target.value),placeholder:"例如，产品设计资料"})}),(0,y.jsx)(K,{name:"团队默认权限",hint:"文档、方案和项目共用这些权限。单独设置优先。",
children:(0,y.jsx)(A,{label:"团队默认权限",items:{...je,none:"仅自己和指定成员"},value:d,onChange:f})}),(0,y.jsxs)("div",{children:[(0,y.jsx)("h3",{children:"指定成员"}),(0,y.jsxs)("\
div",{className:"ye-line",children:[(0,y.jsxs)("span",{className:"ye-row",children:[(0,y.jsx)($,{name:e.me.name}),e.me.name,"（我）"]}),(0,y.jsx)(i.Tag,{children:"所有者"})]}),E.map(N=>(0,y.jsxs)(
"div",{className:"ye-line",children:[(0,y.jsxs)("span",{className:"ye-row",children:[(0,y.jsx)($,{name:N.name}),N.name]}),(0,y.jsx)(A,{label:N.name+" 的权限",items:{"":"跟随团队 · "+pe[d],...je},
value:l[N.id],onChange:L=>g({...l,[N.id]:L})})]},N.id))]}),a&&(0,y.jsxs)("details",{className:"ye-choice",children:[(0,y.jsx)("summary",{children:"移交资料库"}),q.length?(0,y.jsxs)("div",{className:"\
ye-stack",children:[(0,y.jsx)("span",{className:"ye-note",children:"仅可移交给已保存的编辑者。请先保存权限变更。"}),(0,y.jsxs)("div",{className:"ye-row",children:[(0,y.jsx)(A,{label:"\
新所有者",items:{"":"选择编辑者",...le(q)},value:m,onChange:v}),(0,y.jsx)(C,{variant:"outline",disabled:!m,onClick:()=>x(!0),children:"移交"})]})]}):(0,y.jsx)("span",{className:"ye-note",children:"\
请先授予其他成员编辑权限并保存。"})]})]}),b&&(0,y.jsx)(ce,{title:"将资料库移交给 @"+F(e,m)+"？",description:"你将保留编辑权限。新所有者可以更改所有成员的权限。未保存的修改会丢失。",
submit:"确认移交",close:()=>x(!1),act:async()=>{await z("library.transfer",{id:a.id,version:a.version,memberId:m}),await s(),n()}})]})}function Te({rows:e,values:a,change:n,label:s}){return e.length?
(0,y.jsxs)("details",{className:"ye-choice",children:[(0,y.jsxs)("summary",{children:[s," · 已选 ",a.length," 项"]}),(0,y.jsx)("div",{children:e.map(t=>(0,y.jsxs)("label",{className:"ye-row",children:[
(0,y.jsx)("input",{type:"checkbox",checked:a.includes(t.id),onChange:p=>n(p.target.checked?[...a,t.id]:a.filter(c=>c!==t.id))}),t.identifier&&(0,y.jsx)("span",{className:"ye-note",children:t.identifier}),
(0,y.jsx)("span",{children:t.title})]},t.id))})]}):null}var ma=["assignee","priority","due"];function Be({team:e,lib:a,form:n,update:s}){return(0,y.jsxs)("div",{className:"ye-three",children:[(0,y.jsx)(
K,{name:"负责人",children:(0,y.jsx)(A,{label:"负责人",items:{"":"未指派",...le(e.members.filter(t=>a.editors.includes(t.id)))},value:n.assignee,onChange:t=>s("assignee",t)})}),(0,y.jsx)(K,{name:"\
优先级",children:(0,y.jsx)(A,{label:"优先级",items:se,value:n.priority,onChange:t=>s("priority",t)})}),(0,y.jsx)(K,{name:"截止日期",children:(0,y.jsx)(i.Input,{type:"date","aria-label":"截止日期",
value:n.due,onChange:t=>s("due",t.target.value)})})]})}function Fe({item:e,team:a,lib:n,projects:s,selected:t,close:p,saved:c,create:d}){let{run:f,error:l,busy:g}=_(),[m,v]=(0,te.useState)({projectId:t?.
id,priority:"medium",assignee:"",due:""}),b=(h,I)=>v(U=>({...U,[h]:I})),x=h=>{h.preventDefault(),f(async()=>c(await z("idea.convert",{...m,id:e.id,version:e.version})))};return(0,y.jsx)(ae,{title:"转为项\
目任务",close:p,busy:g,wide:!0,footer:s.length>0&&(0,y.jsx)(Ne,{busy:g,close:p,error:l,submit:"创建关联任务"}),children:(0,y.jsxs)("form",{id:"ye-edit",onSubmit:x,className:"ye-stack",children:[
(0,y.jsx)("strong",{children:e.title}),s.length>0?(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(K,{name:"目标项目",children:(0,y.jsx)(A,{label:"目标项目",items:le(s),value:m.projectId,onChange:h=>b(
"projectId",h)})}),(0,y.jsx)(Be,{team:a,lib:n,form:m,update:b}),(0,y.jsx)("div",{className:"ye-note",children:"任务会保留验证记录，并链接回这条方案。"})]}):(0,y.jsxs)(y.Fragment,{children:[
(0,y.jsx)("span",{children:"请先在当前资料库中创建项目。"}),(0,y.jsx)(i.Button,{variant:"primary",onClick:()=>d("project",{thenConvert:e}),children:"新建项目"})]})]})})}var Ae=[["hyp\
othesis","改进假设","你预计什么改变会带来改善？"],["experiment","验证方法","对照方案、样本和步骤"],["criteria","验收标准","可观察或量化的目标"],["outcome","\
验证结果","实测数据、结论和下一步"]],Pe=[["impact","影响力"],["confidence","把握程度"],["ease","可行性"]];function ua({form:e,update:a,rows:n}){let s={1:"1",2:"2",3:"3",4:"4",
5:"5"};return(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)("div",{className:"ye-pair",children:Ae.map(([t,p,c])=>(0,y.jsx)(K,{name:p,children:(0,y.jsx)("textarea",{"aria-label":p,className:"ye-area",rows:3,
maxLength:3e4,required:t==="outcome"&&e.status==="validated",placeholder:c,value:e[t],onChange:d=>a(t,d.target.value)})},t))}),(0,y.jsx)(Te,{label:"引用文档",rows:n.filter(t=>t.kind==="doc"),values:e.
sourceIds,change:t=>a("sourceIds",t)}),(0,y.jsx)("div",{className:"ye-three",children:Pe.map(([t,p])=>(0,y.jsx)(K,{name:p,children:(0,y.jsx)(A,{label:p,value:e[t],items:s,onChange:c=>a(t,Number(c))})},
t))}),(0,y.jsxs)("span",{className:"ye-note",children:["三项评分相乘，当前为 ",e.impact*e.confidence*e.ease," / 125 分。"]})]})}function Ee(e,a,n,s){let t=e?.details??{};return{title:e?.title??
"",body:e?.body??"",key:e?.identifier??"",version:e?.version,status:t.status??(a==="idea"?"draft":"todo"),projectId:e?.projectId??s?.id,assignee:t.assignee??"",priority:t.priority??"medium",due:t.due??
"",dependsOn:t.dependsOn??[],hypothesis:t.hypothesis??"",experiment:t.experiment??"",criteria:t.criteria??"",outcome:t.outcome??"",sourceIds:t.sources?.map(p=>p.id)??[],impact:t.impact??3,confidence:t.
confidence??3,ease:t.ease??3,...n}}function va({item:e,team:a,available:n}){let s=e.details,t=c=>{let d=n.find(f=>f.id===c);return d?.identifier||d?.title||"已归档"},p=[];return e.kind==="issue"&&(p=
[["状态",ee[s.status]],["负责人",F(a,s.assignee)],["优先级",se[s.priority]],["截止日期",s.due||"未设置"],["前置任务",s.dependsOn.map(t).join("、")||"无"]]),e.kind==="idea"&&(p=[["\
阶段",de[s.status]],...Pe.map(([c,d])=>[d,s[c]]),["引用文档",s.sources.map(c=>t(c.id)+" · v"+c.version).join("、")||"无"],...Ae.map(([c,d])=>[d,s[c]||"未填写"])]),(0,y.jsxs)("div",{className:"\
ye-comparison",children:[(0,y.jsx)("strong",{children:e.title}),p.map(([c,d])=>(0,y.jsxs)("div",{children:[c," · ",d]},c)),(0,y.jsx)("div",{children:e.body})]})}function Ue({team:e,item:a,selected:n,
lib:s,kind:t,seed:p,close:c,saved:d,available:f,thenConvert:l,setDialog:g,refresh:m}){let{run:v,error:b,busy:x,setError:h}=_(),[I,U]=(0,te.useState)(()=>Ee(a,t,p,n)),[E,q]=(0,te.useState)(),j=(0,te.useRef)(
I),N=(0,te.useRef)(),L=S=>{let G=Ee(E,t,void 0,n),w={...G};if(S)for(let[J,ne]of Object.entries(I)){let ge=j.current[J];(Array.isArray(ne)?ne.length!==ge.length||ne.some((ia,na)=>ia!==ge[na]):ne!==ge)&&
J!=="version"&&(w[J]=ne)}j.current=G,U(w),q(),h()},D=(S,G)=>U(w=>({...w,[S]:G})),T=t==="doc",M=t==="idea",oe=t==="project",B=t==="issue",W=p?.source?.name||a?.details?.file?.name,Q=M?"待解决的问题":
T?W?"协作笔记":"正文":oe?"项目目标":"任务描述",ve=()=>v(async()=>{let S=await z("get",{id:a.id});q(S),N.current?.scrollIntoView({block:"start"})}),ie=S=>{S.preventDefault(),!E&&v(async()=>{
let G=T?[]:oe?["key"]:B?["projectId","status","dependsOn",...ma]:["status","sourceIds","hypothesis","experiment","criteria","outcome","impact","confidence","ease"],w={id:a?.id,version:I.version,title:I.
title,body:I.body};!a&&T&&p?.source&&(w.source=p.source),!a&&!B&&(w.libraryId=s.id);for(let ne of G)w[ne]=I[ne];let J=await z(t+".save",w);l?(await m(),g({type:"convert",item:l,selected:J,libraryId:l.
libraryId})):await d(J)})},re=(a?"编辑":"新建")+ye[t];return(0,y.jsx)(ae,{title:re,close:c,busy:x,wide:!0,footer:b?.code==="conflict"?(0,y.jsxs)("div",{className:"ye-footer ye-between",children:[(0,y.jsx)(
R,{error:b}),(0,y.jsx)(i.Button,{onClick:ve,variant:"outline",children:"对比最新版"})]}):E?(0,y.jsxs)("div",{className:"ye-footer ye-between",children:[(0,y.jsx)("span",{className:"ye-note",children:"\
保留草稿时，未改动的字段会自动更新。"}),(0,y.jsx)(i.Button,{onClick:c,children:"取消"})]}):(0,y.jsx)(Ne,{busy:x,close:c,error:b,submit:"保存"+ye[t]}),children:(0,y.jsxs)("form",{
ref:N,id:"ye-edit",className:"ye-stack",onSubmit:ie,children:[E&&(0,y.jsxs)("section",{className:"ye-panel ye-stack",children:[(0,y.jsxs)("strong",{children:[F(e,E.updatedBy)," 在 ",Z(E.updatedAt)," \
保存了 v",E.version]}),(0,y.jsx)(va,{item:E,team:e,available:f}),(0,y.jsxs)("div",{className:"ye-row ye-wrap",children:[(0,y.jsx)(C,{type:"button",onClick:()=>L(!1),children:"采用最新版"}),(0,y.jsx)(
C,{type:"button",variant:"outline",onClick:()=>L(!0),children:"保留我的草稿继续编辑"})]})]}),(0,y.jsxs)("div",{className:"ye-note",children:[s.title," ",B&&" / "+n?.title," ",a&&" · v"+I.version]}),
W&&(0,y.jsxs)("div",{className:"ye-panel",children:["原件 · ",W,(0,y.jsx)("p",{className:"ye-note",children:"协作笔记可编辑，原件将保留。"})]}),(0,y.jsxs)("div",{className:"ye-row ye-\
topfields",children:[(0,y.jsx)(K,{name:"标题",children:(0,y.jsx)(i.Input,{"aria-label":"标题",placeholder:"输入"+ye[t]+"标题","data-modal-autofocus":!0,required:!0,maxLength:180,value:I.title,
onChange:S=>D("title",S.target.value)})}),oe&&(0,y.jsx)(K,{name:"项目代号",children:(0,y.jsx)(i.Input,{"aria-label":"项目代号",placeholder:"例如 QC",required:!0,disabled:!!a,minLength:2,maxLength:10,
value:I.key,onChange:S=>D("key",S.target.value.toUpperCase())})}),(M||B)&&(0,y.jsx)(K,{name:"状态",children:(0,y.jsx)(A,{label:"状态",value:I.status,items:M?Object.fromEntries(Object.entries(de).filter(
([S])=>S!=="converted")):ee,onChange:S=>D("status",S)})})]}),(0,y.jsx)(K,{name:Q,children:(0,y.jsx)("textarea",{"aria-label":Q,value:I.body,maxLength:5e5,className:"ye-area"+(T?" ye-document":""),rows:T?
14:M?2:5,placeholder:T?"支持 Markdown，按 ⌘ / Ctrl + Enter 保存":"补充背景、目标或约束…",onChange:S=>D("body",S.target.value),onKeyDown:S=>{(S.metaKey||S.ctrlKey)&&S.key==="Enter"&&
(S.preventDefault(),S.currentTarget.form.requestSubmit())}})}),M&&(0,y.jsx)(ua,{form:I,update:D,rows:f}),B&&(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(Be,{team:e,lib:s,form:I,update:D}),(0,y.jsx)(Te,{
rows:f.filter(S=>S.kind==="issue"&&S.projectId===I.projectId&&S.id!==a?.id),label:"前置任务",values:I.dependsOn,change:S=>D("dependsOn",S)})]})]})})}var qe=require("react");var H=require("react/jsx-runtime");async function Me(e){let a=e.name.replace(/\.[^.]+$/,"").slice(0,180);if(/\.(pdf|docx|xlsx|pptx)$/i.test(e.name)){if(e.size>8*1024*1024)throw Error("原件不能超过 8 MB。");
let s=await new Promise((t,p)=>{let c=new FileReader;c.onerror=()=>p(Error("无法读取原件")),c.onload=()=>t(c.result.split(",")[1]),c.readAsDataURL(e)});return{title:a,source:{name:e.name,data:s}}}
if(e.size>2e6||!/\.(md|txt|markdown|csv)$/i.test(e.name))throw Error("请选择文本、PDF、DOCX、XLSX 或 PPTX 文件。");let n;try{n=new TextDecoder("utf-8",{fatal:!0}).decode(await e.arrayBuffer())}catch{
throw Error("请将文本保存为 UTF-8 编码再导入。")}if(n.length>5e5||n.includes("\0"))throw Error("请导入不超过 50 万字的 UTF-8 文本。");return{title:a,body:n}}function He({item:e}){
let{run:a,error:n,busy:s}=_(),[t,p]=(0,qe.useState)(),c=e.details.file,d=()=>a(async()=>{let{data:l}=await z("file.read",{id:e.id}),g=Uint8Array.from(atob(l),v=>v.charCodeAt(0)),m=document.createElement(
"a");m.href=URL.createObjectURL(new Blob([g],{type:"application/octet-stream"})),m.download=c.name,m.click(),setTimeout(()=>URL.revokeObjectURL(m.href),4e3)}),f=l=>a(async()=>{let g=await z("file.prev\
iew",{id:e.id,page:l});p({...g,page:l})});return(0,H.jsxs)(H.Fragment,{children:[(0,H.jsxs)("div",{className:"ye-original ye-panel ye-between ye-wrap",children:[(0,H.jsxs)("div",{className:"ye-row",children:[
(0,H.jsx)(i.IconFolderOpenOutlineRegular,{size:18}),(0,H.jsxs)("span",{children:[c.name," ",(0,H.jsxs)("span",{className:"ye-note",children:[" · ",Math.ceil(c.size/1024)," KB"]})]})]}),(0,H.jsxs)("di\
v",{className:"ye-row",children:[(0,H.jsx)(C,{disabled:s,onClick:()=>f(1),variant:"outline",children:s?"正在读取…":"预览原件"}),(0,H.jsx)(C,{disabled:s,onClick:d,icon:i.IconDownloadOutlineRegular,
children:"下载原件"})]}),(0,H.jsx)(R,{error:n})]}),t&&(0,H.jsxs)(ae,{title:c.name,wide:!0,close:()=>p(),footer:(0,H.jsxs)("div",{className:"ye-footer ye-between",children:[(0,H.jsx)(C,{disabled:s||
t.page===1,icon:i.IconChevronLeftOutlineRegular,onClick:()=>f(t.page-1),children:"上一页"}),(0,H.jsxs)("span",{children:[t.page," / ",t.pages]}),(0,H.jsx)(C,{disabled:s||t.page>=t.pages,icon:i.IconChevronRightOutlineRegular,
onClick:()=>f(t.page+1),children:"下一页"})]}),children:[(0,H.jsx)(R,{error:n}),(0,H.jsx)("div",{className:"ye-preview",children:t.images.map((l,g)=>(0,H.jsx)("img",{alt:l.name,src:"data:image/png;\
base64,"+l.png},g))},t.page)]})]})}var X=require("react");var r=require("react/jsx-runtime");function Ke({team:e,jump:a,refresh:n,navigate:s}){let[t,p]=(0,X.useState)(!1),{error:c,run:d}=_(),f=e.notifications.filter(g=>!t||!g.readAt),l=g=>d(async()=>{let m=await z(
"get",{id:g.itemId});g.readAt||await z("read",{id:g.id}),await n(),a(m)});return(0,r.jsxs)("section",{className:"ye-stack",children:[(0,r.jsxs)("div",{className:"ye-between",children:[(0,r.jsxs)("h2",
{children:["收件箱 · ",e.unread," 条未读"]}),(0,r.jsxs)("label",{className:"ye-row ye-note",children:[(0,r.jsx)("input",{type:"checkbox",checked:t,onChange:g=>p(g.target.checked)}),"只看未读"]})]}),
(0,r.jsx)(R,{error:c}),f.length?(0,r.jsx)("div",{className:"ye-list",children:f.map(g=>(0,r.jsxs)("button",{className:"ye-notification",onClick:()=>l(g),children:[(0,r.jsx)("span",{className:"ye-dot "+
(g.readAt?"ye-read":"ye-new")}),(0,r.jsx)($,{name:F(e,g.byId)}),(0,r.jsxs)("span",{className:"ye-grow",children:[(0,r.jsxs)("span",{className:"ye-note",children:[F(e,g.byId)," ",g.kind==="assignment"?
"将任务指派给你":"提到了你"," · ",g.identifier," ",g.title]}),(0,r.jsx)("span",{className:"ye-snippet",children:g.body||g.title})]}),(0,r.jsx)("span",{className:"ye-note",children:Z(g.createdAt)}),
(0,r.jsx)(i.IconChevronRightOutlineRegular,{size:16})]},g.id))}):(0,r.jsx)(ue,{icon:i.IconSendOutlineRegular,title:t?"未读消息已处理完":"暂无消息",description:"同事 @ 你或指派任务后，消息会出现在这里。"})]})}
function We({page:e,search:a,setSearch:n}){let s={doc:"搜索标题或正文",idea:"搜索方案和验证结果",issue:"搜索任务或编号"}[e];return(0,r.jsx)(i.Input,{className:"ye-search",type:"\
search",icon:(0,r.jsx)(i.IconSearchOutlineRegular,{size:16}),"aria-label":s,placeholder:s,value:a,onChange:t=>n(t.target.value),maxLength:200})}function ga({create:e}){let a=(0,X.useRef)(),{error:n,run:s}=_();
return(0,r.jsxs)(r.Fragment,{children:[n&&(0,r.jsx)(R,{error:n}),(0,r.jsx)("input",{hidden:!0,ref:a,type:"file",accept:".md,.markdown,.txt,.csv,.pdf,.docx,.xlsx,.pptx",onChange:p=>{let c=p.target.files?.[0];
p.target.value="",c&&s(async()=>{e("doc",{seed:await Me(c)})})}}),(0,r.jsx)(i.Button,{variant:"outline",icon:(0,r.jsx)(i.IconUploadOutlineRegular,{size:16}),onClick:()=>a.current?.click(),children:"导入\
文件"})]})}function ha({team:e,rows:a,jump:n,page:s}){return(0,r.jsxs)("div",{className:"ye-list",children:[(0,r.jsxs)("div",{className:"ye-doc-row ye-table-head",children:[(0,r.jsx)("span",{children:s===
"doc"?"文档名称":"方案名称"}),(0,r.jsx)("span",{children:s==="doc"?"版本":"阶段"}),(0,r.jsx)("span",{children:s==="doc"?"评论":"评分"}),(0,r.jsx)("span",{children:"更新人"}),(0,r.jsx)(
"span",{children:"最近更新"})]}),a.map(t=>(0,r.jsxs)("button",{className:"ye-doc-row",onClick:()=>n(t),children:[(0,r.jsxs)("span",{className:"ye-row",children:[s==="doc"?(0,r.jsx)(i.IconFolderOpenOutlineRegular,
{size:17}):(0,r.jsx)(i.IconLightOutlineRegular,{size:17}),(0,r.jsxs)("span",{className:"ye-flex-title",children:[(0,r.jsx)("strong",{children:t.title}),t.excerpt&&(0,r.jsx)("span",{className:"ye-note",
children:t.excerpt})]})]}),(0,r.jsx)("span",{children:s==="doc"?"v"+t.version:(0,r.jsx)(be,{status:t.status})}),(0,r.jsx)("span",{children:s==="doc"?t.commentCount:t.score}),(0,r.jsxs)("span",{className:"\
ye-row",children:[(0,r.jsx)($,{name:F(e,t.updatedBy)}),(0,r.jsx)("span",{children:F(e,t.updatedBy)})]}),(0,r.jsx)("span",{children:Z(t.updatedAt)})]},t.id))]})}function _e({value:e}){return(0,r.jsxs)(
"span",{className:"ye-priority ye-"+e,title:se[e]+"优先级",children:[(0,r.jsxs)("span",{"aria-hidden":"true",children:[(0,r.jsx)("i",{}),(0,r.jsx)("i",{}),(0,r.jsx)("i",{})]}),se[e]]})}function Ve({
row:e}){return e.due?(0,r.jsxs)("span",{className:e.status!=="done"&&e.due<Se()?"ye-late":"",children:[e.due.slice(5)," 到期"]}):null}function fa({team:e,row:a,jump:n,canWrite:s}){let t=F(e,a.assignee);
return(0,r.jsxs)("button",{className:"ye-task",onClick:()=>n(a),draggable:s,onDragStart:p=>{p.dataTransfer.effectAllowed="move",p.dataTransfer.setData("application/x-teamspace-issue",a.id)},children:[
(0,r.jsxs)("span",{className:"ye-between ye-note",children:[(0,r.jsx)("span",{children:a.identifier}),(0,r.jsx)(_e,{value:a.priority})]}),(0,r.jsx)("strong",{children:a.title}),(0,r.jsxs)("span",{className:"\
ye-between ye-note",children:[(0,r.jsxs)("span",{className:"ye-row ye-assignee",children:[a.assignee&&(0,r.jsx)($,{name:t}),(0,r.jsx)("span",{children:t})]}),(0,r.jsx)(Ve,{row:a})]})]})}function ba({rows:e,
team:a,jump:n,create:s,canWrite:t,refresh:p,mode:c}){let[d,f]=(0,X.useState)(""),{error:l,run:g}=_(),m=(v,b)=>g(async()=>{!v||v.status===b||!t||(await z("issue.save",{id:v.id,version:v.version,status:b}),
await p())});return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)(R,{error:l}),c==="board"?(0,r.jsx)("div",{className:"ye-board","aria-label":"项目看板",children:Object.entries(ee).map(([v,b])=>{let x=e.
filter(h=>h.status===v);return(0,r.jsxs)("section",{"aria-label":b,className:"ye-col ye-"+v+(d===v?" ye-drag":""),onDragOver:h=>{t&&h.dataTransfer.types.includes("application/x-teamspace-issue")&&(h.preventDefault(),
f(v))},onDragLeave:h=>{h.currentTarget.contains(h.relatedTarget)||f("")},onDrop:h=>{h.preventDefault(),f(""),m(e.find(I=>I.id===h.dataTransfer.getData("application/x-teamspace-issue")),v)},children:[(0,r.jsxs)(
"div",{className:"ye-between ye-col-head",children:[(0,r.jsxs)("h3",{className:"ye-row",children:[(0,r.jsx)("span",{className:"ye-dot"}),b,(0,r.jsx)("span",{className:"ye-note",children:x.length})]}),
t&&(0,r.jsx)(C,{icon:i.IconPlusOutlineRegular,label:"在"+b+"中添加任务",onClick:()=>s("issue",{seed:{status:v}})})]}),x.map(h=>(0,r.jsx)(fa,{team:a,row:h,jump:n,canWrite:t},h.id))]},v)})}):(0,r.jsx)(
"div",{className:"ye-list",children:e.map(v=>(0,r.jsxs)("div",{className:"ye-issue-line",children:[(0,r.jsxs)("button",{className:"ye-task-link",onClick:()=>n(v),children:[(0,r.jsx)("span",{className:"\
ye-note",children:v.identifier}),(0,r.jsx)("strong",{children:v.title})]}),(0,r.jsx)(_e,{value:v.priority}),(0,r.jsx)("span",{children:F(a,v.assignee)}),(0,r.jsx)("span",{children:(0,r.jsx)(Ve,{row:v})}),
(0,r.jsx)(A,{label:v.identifier+" 状态",className:"ye-compact",items:ee,disabled:!t,value:v.status,onChange:b=>m(v,b)})]},v.id))})]})}function xa(e){let{team:a,canWrite:n,rows:s,projects:t,selected:p,
create:c,setProject:d,search:f,setSearch:l,jump:g}=e,[m,v]=(0,X.useState)("board"),[b,x]=(0,X.useState)(""),[h,I]=(0,X.useState)(""),[U,E]=(0,X.useState)(""),q=s.filter(L=>(!b||b===L.assignee)&&(!h||h===
L.priority)&&(!U||U===L.status)),j=s.filter(L=>L.status==="done").length,N=(0,r.jsx)(i.Button,{variant:p?"outline":"primary",icon:(0,r.jsx)(i.IconPlusOutlineRegular,{size:16}),onClick:()=>c("project"),
children:"新建项目"});return p?(0,r.jsxs)("div",{className:"ye-stack",children:[(0,r.jsxs)("div",{className:"ye-between ye-wrap",children:[(0,r.jsxs)("div",{className:"ye-row ye-project-picker",children:[
(0,r.jsx)(A,{label:"当前项目",value:p.id,items:le(t),onChange:L=>{d(L),l("")}}),(0,r.jsx)(C,{label:"项目详情",onClick:()=>g(p),icon:i.IconChevronRightOutlineRegular}),(0,r.jsxs)("span",{className:"\
ye-note",children:[j," / ",s.length," 已完成"]})]}),(0,r.jsxs)("div",{className:"ye-row",children:[n&&N,n&&(0,r.jsx)(i.Button,{variant:"primary",icon:(0,r.jsx)(i.IconPlusOutlineRegular,{size:16}),onClick:()=>c(
"issue"),children:"新建任务"})]})]}),(0,r.jsxs)("div",{className:"ye-between ye-wrap",children:[(0,r.jsxs)("div",{className:"ye-row ye-wrap ye-filters",children:[(0,r.jsx)(We,{...e}),(0,r.jsx)(A,{
label:"筛选负责人",value:b,items:{"":"所有负责人",[a.me.id]:"指派给我",...le(a.members.filter(L=>L.id!==a.me.id))},onChange:x}),(0,r.jsx)(A,{label:"筛选优先级",value:h,items:{"":"全部\
优先级",...se},onChange:I}),m==="list"&&(0,r.jsx)(A,{label:"筛选状态",value:U,items:{"":"所有状态",...ee},onChange:E})]}),(0,r.jsx)(fe,{label:"项目视图",id:"project",value:m,onChange:L=>{
v(L),E("")},items:{board:"看板",list:"列表"}})]}),q.length||!s.length&&!f&&m==="board"?(0,r.jsx)(ba,{...e,rows:q,mode:m}):(0,r.jsx)(ue,{icon:i.IconChecklistOutlineRegular,title:"没有匹配的任务",
description:"更换搜索词或清除筛选条件。"})]}):(0,r.jsx)(ue,{icon:i.IconChecklistOutlineRegular,title:"还没有项目",description:"为一组任务创建项目，指派负责人并跟进进度。",
children:n&&N})}function Xe(e){let{page:a,search:n,setSearch:s,lib:t,team:p,create:c,canWrite:d,selected:f,available:l,ctx:g}=e,m=a==="doc",[v,b]=(0,X.useState)(!1),[x,h]=(0,X.useState)(""),[I,U]=(0,X.useState)(
"recent"),[E,q]=(0,X.useState)(),[j,N]=(0,X.useState)(),L=n.trim(),D=a==="issue"?f?.id:void 0,T=!!(L||v||p.more);(0,X.useEffect)(()=>{if(!T){q(),N();return}let B=new AbortController,W=setTimeout(async()=>{
try{let Q=await z("search",{kind:a,libraryId:t.id,query:L,archived:v,projectId:D,limit:1e3},B.signal);B.signal.aborted||(q(Q),N())}catch(Q){B.signal.aborted||(N(Q),q())}},200);return()=>{clearTimeout(
W),B.abort()}},[p,L,v,a,t.id,D,T]);let M=(T?E?.items||[]:l).filter(B=>B.kind===a&&(!D||B.projectId===D)&&(!x||x===B.status));if(I==="score"&&M.sort((B,W)=>W.score-B.score),I==="name"&&M.sort((B,W)=>B.
title.localeCompare(W.title,"zh-CN")),a==="issue")return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)(R,{error:j}),(0,r.jsx)(xa,{...e,rows:M})]});let oe=v?"没有归档文档":m?"还没有文档":"还没有创新方\
案";return(0,r.jsxs)("div",{className:"ye-stack",children:[(0,r.jsxs)("div",{className:"ye-between ye-wrap",children:[(0,r.jsxs)("div",{className:"ye-row ye-wrap ye-filters",children:[(0,r.jsx)(We,{...e}),
!m&&(0,r.jsx)(A,{label:"阶段筛选",value:x,onChange:h,items:{"":"全部阶段",...de}}),(0,r.jsx)(A,{label:"排序",value:I,onChange:U,items:{recent:"最近更新",name:"按名称",...m?{}:{score:"\
评分优先"}}}),m&&(0,r.jsx)(C,{icon:i.IconArchiveOutlineRegular,"aria-pressed":v,onClick:()=>{b(!v),s("")},children:v?"返回文档":"已归档"})]}),d&&!v&&(0,r.jsxs)("div",{className:"ye-row ye-w\
rap",children:[m&&(0,r.jsx)(ga,{create:c}),(0,r.jsx)(i.Button,{variant:"primary",icon:(0,r.jsx)(i.IconPlusOutlineRegular,{size:16}),onClick:()=>c(a),children:m?"新建文档":"新建方案"})]})]}),(0,r.jsx)(
R,{error:j}),T&&!E&&!j?(0,r.jsx)("div",{role:"status",className:"ye-note",children:"正在检索…"}):M.length?(0,r.jsx)(ha,{...e,rows:M}):(0,r.jsx)(ue,{icon:m?i.IconFolderOpenOutlineRegular:i.IconLightOutlineRegular,
title:L||x?"没有匹配的结果":oe,description:L||x?"换个搜索词，或清除筛选条件。":v?"归档文档可以随时恢复。":m?"从一份会议纪要、操作规程或实验记录开始。":
"记录一个待解决的问题，引用资料，设计一次小试验。"}),E?.more&&(0,r.jsx)("div",{className:"ye-note",children:"还有更多结果，请缩小搜索范围。"}),(0,r.jsxs)("div",{
className:"ye-row ye-note ye-scope",children:[(0,r.jsx)(i.IconShieldOutlineRegular,{size:14}),t.title," · ",pe[t.access]," · ",M.length," ",m?"篇文档":"条方案"]})]})}var Y=require("react");var $e=require("@deepseek-ai/dsh-client-ui-primitives/client");var o=require("react/jsx-runtime"),Ye=require("react"),wa={code:{copyLabel:"复制",copiedLabel:"已复制"},footnotes:"脚注"};function Qe({body:e}){if(!e)return(0,o.jsx)("div",{className:"ye-note",
children:"暂无正文"});let a=e.replaceAll("![","！[");return(0,o.jsx)("div",{className:"ye-markdown",onClickCapture:n=>{let s=n.target.closest?.("a")?.getAttribute("href");s&&!/^(https?:|#)/i.test(
s)&&(n.preventDefault(),n.stopPropagation())},children:(0,o.jsx)($e.MarkdownText,{labels:wa,text:a,omitHtml:!0})})}function ka(e){let a=document.createElement("a");a.download=e.title.replace(/[/\\?%*:|"<>]/g,
"_").slice(0,120)+".md",a.href=URL.createObjectURL(new Blob([e.body],{type:"text/markdown;charset=utf-8"})),a.click(),setTimeout(()=>URL.revokeObjectURL(a.href),4e3)}function Na({item:e,team:a,draft:n,
setDraft:s,focus:t,update:p}){let{run:c,busy:d,error:f}=_(),l=we(e.access)&&!e.archived,g=n.match(/(?:^|\s)@([\p{L}\p{N}_-]*)$/u),m=a.libraries.find(x=>x.id===e.libraryId)?.readers??[],v=g?a.members.filter(
x=>m.includes(x.id)&&x.id!==a.me.id&&x.name.toLowerCase().startsWith(g[1].toLowerCase())).slice(0,8):[],b=()=>c(async()=>{let x=n.trim();x&&(await z("comment",{id:e.id,body:x}),s(""),await p())});return(0,o.jsxs)(
"section",{className:"ye-thread",children:[(0,o.jsxs)("h3",{children:["讨论 ",(0,o.jsx)("span",{className:"ye-note",children:e.comments.length})]}),e.comments.map(x=>(0,o.jsxs)("div",{className:"ye-\
comment",children:[(0,o.jsxs)("div",{className:"ye-row",children:[(0,o.jsx)($,{name:F(a,x.byId)}),(0,o.jsx)("strong",{children:F(a,x.byId)}),(0,o.jsx)("span",{className:"ye-note",children:Z(x.createdAt)})]}),
(0,o.jsx)("p",{children:x.body})]},x.id)),!e.comments.length&&(0,o.jsx)("p",{className:"ye-note",children:l?"输入 @ 提醒同事。":"还没有评论。"}),l&&(0,o.jsxs)("div",{className:"ye-compose\
r",children:[(0,o.jsx)("textarea",{ref:t,rows:3,"aria-label":"添加评论",maxLength:5e3,disabled:d,value:n,placeholder:"添加评论，@ 提醒成员",onChange:x=>s(x.target.value),onKeyDown:x=>{x.key===
"Enter"&&(x.ctrlKey||x.metaKey)&&!x.nativeEvent.isComposing&&(x.preventDefault(),b())}}),v.length>0&&(0,o.jsx)("div",{className:"ye-row ye-wrap",children:v.map(x=>(0,o.jsxs)(C,{onClick:()=>{s(n.slice(
0,n.lastIndexOf("@"))+"@"+x.name+" "),t.current?.focus()},children:["@",x.name]},x.id))}),(0,o.jsxs)("div",{className:"ye-between",children:[(0,o.jsx)(C,{label:"提及成员",onClick:()=>{s(n.trimEnd()+
(n.trim()?" ":"")+"@"),t.current?.focus()},children:"@"}),(0,o.jsx)(C,{variant:"primary",label:"发送评论",disabled:d||!n.trim(),icon:i.IconSendOutlineRegular,onClick:b,children:"发送"})]})]}),(0,o.jsx)(
R,{error:f})]})}function Ge(e){let{ids:a,byId:n}=e.sessions.list.getSnapshot(),s=new Set(e.workspaces.list.getSnapshot().archivedSessionIds);return a.map(t=>n[t]).filter(t=>t&&!t.blank&&!t.parentId&&t.
origin!=="subagent"&&!s.has(t.id))}function Ca({item:e,ctx:a,update:n,close:s}){let[t,p]=(0,Y.useState)(""),{run:c,busy:d,error:f}=_(),l=m=>c(async()=>{await z("session.bind",{id:e.id,sessionId:m.id}),
await n(),s()}),g=Ge(a).filter(m=>m.displayTitle.toLowerCase().includes(t.toLowerCase()));return(0,o.jsx)(ae,{title:"关联本机会话",close:s,busy:d,children:(0,o.jsxs)("div",{className:"ye-stack",
children:[(0,o.jsx)("span",{className:"ye-note",children:"团队只会看到你在跟进。会话标题和内容仅在本机可见。"}),(0,o.jsx)(i.Input,{placeholder:"搜索本机会话","data-modal\
-autofocus":!0,value:t,onChange:m=>p(m.target.value)}),(0,o.jsx)(R,{error:f}),(0,o.jsxs)("div",{className:"ye-choice-list",children:[g.map(m=>(0,o.jsxs)("button",{className:"ye-line",onClick:()=>l(m),
disabled:d,children:[(0,o.jsxs)("span",{className:"ye-row",children:[(0,o.jsx)(i.IconNewChatOutlineRegular,{size:16}),(0,o.jsx)("span",{children:m.displayTitle})]}),(0,o.jsx)("span",{className:"ye-not\
e",children:Z(m.updatedAt)})]},m.id)),!g.length&&(0,o.jsx)("p",{className:"ye-note",children:t?"没有匹配的会话。":"暂无可关联的会话，先用 DSH 跟进这条任务。"})]})]})})}function Ia({
team:e,ctx:a,item:n,nudge:s,update:t,ask:p}){let[c,d]=(0,Y.useState)(!1),[f,l]=(0,Y.useState)(!1),g=n.bindings.find(h=>h.local),m=g?.sessionId&&Ge(a).find(h=>h.id===g.sessionId),v=[...new Set(n.bindings.
filter(h=>!h.local).map(h=>h.memberId))],b=we(n.access),x=()=>a.uiWorkspace.openSession(m.id);return(0,o.jsxs)("div",{className:"ye-session-box ye-stack",children:[(0,o.jsxs)("div",{className:"ye-betw\
een",children:[(0,o.jsx)("h3",{children:"跟进会话"}),b&&(0,o.jsx)(C,{icon:i.IconLinkOutlineRegular,onClick:()=>d(!0),children:g?"更换关联":"关联本机会话"})]}),g&&(0,o.jsxs)("div",{className:"\
ye-stack ye-session",children:[m?(0,o.jsxs)(o.Fragment,{children:[(0,o.jsxs)("span",{className:"ye-row",children:[(0,o.jsx)(i.IconNewChatOutlineRegular,{size:16}),(0,o.jsx)("strong",{children:m.displayTitle})]}),
(0,o.jsx)(i.Button,{variant:"primary",onClick:x,children:"继续本机会话"})]}):(0,o.jsx)("p",{className:"ye-note",children:"本机会话已归档或不可用，可重新关联。"}),(0,o.jsx)(C,{onClick:()=>l(
!0),children:"解除关联"})]}),v.map(h=>(0,o.jsxs)("div",{className:"ye-between",children:[(0,o.jsxs)("span",{className:"ye-row",children:[(0,o.jsx)($,{name:F(e,h)}),h===e.me.id?"我在另一台设备跟进":
F(e,h)+" 正在跟进"]}),b&&h!==e.me.id&&(0,o.jsx)(C,{variant:"outline",onClick:()=>s(h),children:"催进度"})]},h)),n.details.assignee&&n.details.assignee!==e.me.id&&!v.includes(n.details.assignee)&&
b&&e.libraries.find(h=>h.id===n.libraryId)?.readers.includes(n.details.assignee)&&(0,o.jsx)(C,{variant:"outline",onClick:()=>s(n.details.assignee),children:"提醒负责人"}),!g&&b&&(0,o.jsx)(i.Button,
{variant:"outline",onClick:p,icon:(0,o.jsx)(i.IconNewChatOutlineRegular,{size:16}),children:"用 DSH 跟进"}),!n.bindings.length&&!b&&(0,o.jsx)("span",{className:"ye-note",children:"暂未关联会话"}),
c&&(0,o.jsx)(Ca,{item:n,ctx:a,update:t,close:()=>d(!1)}),f&&(0,o.jsx)(ce,{title:"解除本机关联？",description:"DSH 中的聊天记录会保留。",submit:"解除关联",close:()=>l(!1),act:async()=>{
await z("session.unbind",{id:n.id}),await t()}})]})}function Ce({id:e,version:a,team:n,jump:s,fallback:t}){let p=n.items.find(c=>c.id===e);return(0,o.jsxs)("button",{className:"ye-inline",onClick:()=>s(
p||{id:e},a),children:[(0,o.jsx)(i.IconLinkOutlineRegular,{size:14}),p?.identifier," ",p?.title||t,a?" · v"+a:""]})}function Sa({item:e,team:a,editable:n,jump:s,update:t,create:p,setDialog:c}){let d=e.
details,{run:f,busy:l,error:g}=_(),m=v=>f(async()=>{await z("issue.save",{id:e.id,version:e.version,status:v}),await t()});return e.kind==="issue"?(0,o.jsxs)("section",{className:"ye-facts",children:[
(0,o.jsxs)("div",{className:"ye-between",children:[(0,o.jsx)("span",{children:"状态"}),(0,o.jsx)(A,{label:"任务状态",items:ee,value:d.status,disabled:!n||l,onChange:m})]}),(0,o.jsxs)("div",{className:"\
ye-between",children:[(0,o.jsx)("span",{children:"负责人"}),(0,o.jsx)("strong",{children:F(a,d.assignee)})]}),(0,o.jsxs)("div",{className:"ye-between",children:[(0,o.jsx)("span",{children:"优先级"}),
(0,o.jsx)("strong",{children:se[d.priority]})]}),(0,o.jsxs)("div",{className:"ye-between",children:[(0,o.jsx)("span",{children:"截止日期"}),(0,o.jsx)("strong",{children:d.due||"未设置"})]}),(0,o.jsx)(
R,{error:g})]}):e.kind==="idea"?(0,o.jsxs)("section",{className:"ye-facts",children:[(0,o.jsxs)("div",{className:"ye-between",children:[(0,o.jsx)("span",{children:"阶段"}),(0,o.jsx)(be,{status:d.status})]}),
(0,o.jsxs)("div",{className:"ye-between",children:[(0,o.jsx)("span",{children:"综合评分"}),(0,o.jsxs)("strong",{children:[d.score," / 125"]})]}),(0,o.jsxs)("div",{className:"ye-note",children:["影响\
力 ",d.impact," × 把握程度 ",d.confidence," × 可行性 ",d.ease]}),d.issueId?(0,o.jsx)(Ce,{team:a,jump:s,id:d.issueId,fallback:"查看关联任务"}):n&&d.status!=="dropped"&&(0,o.jsx)(i.Button,
{variant:"primary",onClick:()=>c({type:"convert",item:e,libraryId:e.libraryId}),children:"转为项目任务"})]}):null}function za({item:e,team:a,jump:n,navigate:s}){let t=e.details,p=(d,f)=>(0,o.jsx)(
Ce,{team:a,jump:n,id:d,fallback:f},d),c=a.items.filter(d=>d.kind==="issue"&&d.projectId===e.id);return e.kind==="issue"?(0,o.jsxs)("div",{className:"ye-stack",children:[t.ideaId&&(0,o.jsxs)("div",{className:"\
ye-references",children:[(0,o.jsx)("h3",{children:"来源方案"}),p(t.ideaId,"查看方案")]}),t.dependsOn?.length>0&&(0,o.jsxs)("div",{className:"ye-references",children:[(0,o.jsx)("h3",{children:"\
前置任务"}),t.dependsOn.map(d=>p(d,"查看任务"))]})]}):e.kind==="project"?(0,o.jsxs)("div",{className:"ye-references",children:[(0,o.jsxs)("h3",{children:["项目任务 · ",c.length]}),c.map(d=>(0,o.jsxs)(
"div",{className:"ye-between",children:[p(d.id,"查看任务"),(0,o.jsx)(be,{status:d.status})]},d.id))]}):e.kind==="idea"?(0,o.jsxs)(o.Fragment,{children:[[["hypothesis","改进假设"],["experiment",
"验证方法"],["criteria","验收标准"],["outcome","验证结果"]].filter(([d])=>t[d]).map(([d,f])=>(0,o.jsxs)("section",{className:"ye-result",children:[(0,o.jsx)("h3",{children:f}),(0,o.jsx)(Qe,
{body:t[d]})]},d)),t.sources.length>0&&(0,o.jsxs)("section",{className:"ye-references",children:[(0,o.jsx)("h3",{children:"引用文档"}),t.sources.map(d=>(0,Ye.createElement)(Ce,{...d,key:d.id,team:a,
jump:n,fallback:"查看引用版本"}))]})]}):null}function Da({item:e,team:a,close:n,jump:s}){return(0,o.jsx)(ae,{title:"版本历史",close:n,children:(0,o.jsx)("div",{className:"ye-choice-list",children:e.
history.map((t,p)=>(0,o.jsxs)("button",{className:"ye-line",onClick:()=>{n(),s(e,p?t.version:void 0,!0)},children:[(0,o.jsxs)("span",{className:"ye-row",children:[(0,o.jsxs)("strong",{children:["v",t.
version]}),F(a,t.updatedBy),!p&&(0,o.jsx)(i.Tag,{tone:"success",children:"当前版本"})]}),(0,o.jsx)("span",{className:"ye-note",children:Z(t.updatedAt)})]},t.version))})})}function Je(e){let{ctx:a,
team:n,refresh:s,jump:t,back:p,create:c,target:d,setDialog:f}=e,[l,g]=(0,Y.useState)(),[m,v]=(0,Y.useState)(),[b,x]=(0,Y.useState)(!1),[h,I]=(0,Y.useState)(),[U,E]=(0,Y.useState)(""),q=(0,Y.useRef)(),
j=(0,Y.useRef)(0),N=async()=>{let re=++j.current;try{let S=await z("get",{id:d.id,version:d.version});re===j.current&&(g(S),v())}catch(S){re===j.current&&(v(S),[401,403,404].includes(S.status)&&g())}};
(0,Y.useEffect)(()=>(N(),()=>{j.current++}),[d,n]);let L=re=>{E(S=>(S.trimEnd()?S.trimEnd()+`
`:"")+"@"+F(n,re)+" 请更新一下进度，有需要协助的地方吗？"),q.current?.focus()},D=()=>{let re={doc:"请概括要点，标出待验证的信息。",idea:"请评估方案，给出下一轮验证计划。",
issue:"请先用 teamspace_bind 把当前会话关联到此任务，再梳理下一步和阻碍。",project:"请整理未完成的任务和阻碍。"}[l.kind];a.uiWorkspace.startSession(void 0,{prompt:"\
请用 teamspace_read 读取团队空间中的 "+(l.identifier||l.id)+"。"+re,whenDraftExists:"append"})},T=(0,o.jsx)(C,{icon:i.IconChevronLeftOutlineRegular,onClick:p,children:"返回"});if(!l)return(0,o.jsxs)(
"div",{className:"ye-stack",children:[T,m?(0,o.jsx)(R,{error:m}):(0,o.jsx)("span",{role:"status",children:"正在读取…"})]});let M=l.kind==="doc",oe=l.kind==="idea",B=l.kind==="issue",W=d.version!==
void 0&&l.history[0]?.version!==d.version,Q=me(l.access)&&!l.archived&&!W&&!(oe&&l.details.issueId),ve=async()=>{await z("doc.restore",{id:l.id,version:l.history[0].version,restoreVersion:d.version}),
await s(),t(l,void 0,!0)},ie=async()=>{await z("archive",{id:l.id,version:l.version,archived:!l.archived}),await s(),p()};return(0,o.jsxs)("div",{className:"ye-stack",children:[(0,o.jsxs)("div",{className:"\
ye-between ye-wrap",children:[(0,o.jsxs)("div",{className:"ye-row",children:[T,(0,o.jsxs)("span",{className:"ye-note",children:[l.identifier||ye[l.kind]," · v",l.version]}),!!l.archived&&(0,o.jsx)(i.Tag,
{children:"已归档"})]}),(0,o.jsxs)("div",{className:"ye-row ye-wrap ye-tools",children:[M&&(0,o.jsx)(C,{icon:i.IconDownloadOutlineRegular,label:"导出 Markdown",onClick:()=>ka(l)}),M&&(0,o.jsx)(C,
{icon:i.IconClockOutlineRegular,onClick:()=>x(!0),children:"版本历史"}),M&&!W&&me(l.access)&&(0,o.jsx)(C,{icon:i.IconArchiveOutlineRegular,onClick:()=>I("archive"),children:l.archived?"移出归档":
"归档"}),!B&&!W&&!l.archived&&(0,o.jsx)(C,{icon:i.IconNewChatOutlineRegular,variant:"outline",onClick:D,children:"询问 DSH"}),Q&&M&&(0,o.jsx)(C,{variant:"outline",icon:i.IconLightOutlineRegular,onClick:()=>c(
"idea",{seed:{sourceIds:[l.id]}}),children:"基于文档提方案"}),Q&&(0,o.jsxs)(C,{icon:i.IconEditOutlineRegular,variant:"primary",onClick:()=>c(l.kind,{item:l}),children:["编辑",ye[l.kind]]})]})]}),
(0,o.jsx)(R,{error:m}),W&&(0,o.jsxs)("div",{className:"ye-panel ye-between",children:[(0,o.jsxs)("span",{children:["正在查看历史版本 v",l.version]}),(0,o.jsxs)("div",{className:"ye-row",children:[
(0,o.jsx)(C,{onClick:()=>t(l,void 0,!0),children:"查看最新版"}),!l.archived&&me(l.access)&&(0,o.jsx)(C,{variant:"outline",onClick:()=>I("restore"),children:"恢复此版本"})]})]}),(0,o.jsxs)("d\
iv",{className:"ye-detail",children:[(0,o.jsxs)("article",{className:"ye-article",children:[(0,o.jsx)("h2",{children:l.title}),(0,o.jsxs)("div",{className:"ye-note ye-row",children:[(0,o.jsx)($,{name:F(
n,l.updatedBy)}),F(n,l.updatedBy)," · ",Z(l.updatedAt)," 更新 · ",pe[l.access]]}),M&&l.details.file&&(0,o.jsx)(He,{item:l}),(0,o.jsx)(Qe,{body:l.body}),(0,o.jsx)(za,{...e,item:l})]}),(0,o.jsxs)("a\
side",{children:[(0,o.jsx)(Sa,{...e,item:l,editable:Q,update:N}),B&&(0,o.jsx)(Ia,{ctx:a,item:l,team:n,nudge:L,ask:D,update:N}),(0,o.jsx)(Na,{item:l,team:n,update:N,focus:q,draft:U,setDraft:E})]})]}),b&&
(0,o.jsx)(Da,{item:l,team:n,jump:t,close:()=>x(!1)}),h==="restore"&&(0,o.jsx)(ce,{title:"恢复这个版本？",description:"将复制所选内容生成一个新版本，保留全部历史。",submit:"\
确认恢复",close:()=>I(),act:ve}),h==="archive"&&(0,o.jsx)(ce,{title:l.archived?"恢复这篇文档？":"将文档归档？",description:l.archived?"这篇文档会重新出现在文档列表中。":
"归档后暂时不能编辑，仍可从已归档列表找回。",submit:l.archived?"确认恢复":"确认归档",close:()=>I(),act:ie})]})}var Ze=`.ye-space,.ye-dialog{--ye-text: var(--dsw-alias-label-primary);--ye-muted: var(--dsw-alias-label-secondary);--ye-faint: var(--dsw-alias-label-tertiary);--ye-line: var(--dsw-alias-border-l2);--\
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
`;var k=require("react/jsx-runtime"),Ea=["slots","uiWorkspace","sessions","workspaces"],ta="yuanease-teamspace";function Ra(e){e.slots.inject("sidebar.panellist",()=>e.slots.register({name:"sidebar.pane\
llist",id:ta,order:5,label:()=>"团队空间"},Ta)),e.slots.inject("main",()=>e.slots.register({name:"main",key:ta},()=>(0,k.jsx)(Ba,{ctx:e})))}function Ta({size:e}){let[a,n]=(0,P.useState)(0);return(0,P.useEffect)(
()=>{let s=new AbortController,t=async()=>{if(!(document.hidden||document.querySelector(".ye-space")))try{if(!(await z("status",{},s.signal)).connected)return n(0);let{unread:d}=await z("unread",{},s.
signal);n(d)}catch{n(0)}},p=d=>n(d.detail);t();let c=setInterval(t,15e3);return window.addEventListener("ye-unread",p),document.addEventListener("visibilitychange",t),()=>{s.abort(),clearInterval(c),window.
removeEventListener("ye-unread",p),document.removeEventListener("visibilitychange",t)}},[]),(0,k.jsxs)("span",{style:{position:"relative",display:"inline-flex"},children:[(0,k.jsx)(i.IconUsersOutlineRegular,
{size:e}),a>0&&(0,k.jsx)("span",{"aria-label":a+" 条未读",style:{position:"absolute",right:-2,top:-2,background:"var(--dsw-alias-state-business-primary)",width:6,height:6,borderRadius:"50%"}})]})}function Ba({
ctx:e}){let[a,n]=(0,P.useState)(),[s,t]=(0,P.useState)(),[p,c]=(0,P.useState)(),d=(0,P.useRef)(0),f=(0,P.useRef)(!1),l=(0,P.useCallback)(async g=>{let m=++d.current;f.current=!0;try{let v=g||await z("\
status");if(d.current!==m)return;n(v);let b=v.connected?await ze(z):null;if(d.current!==m)return;t(b),c(),window.dispatchEvent(new CustomEvent("ye-unread",{detail:b?.unread||0}))}catch(v){if(d.current!==
m)return;c(v),(v.status===401||v.status===403)&&t(null)}finally{d.current===m&&(f.current=!1)}},[]);return(0,P.useEffect)(()=>{l();let g=()=>{!document.hidden&&!f.current&&l()},m=setInterval(g,6e3);return document.
addEventListener("visibilitychange",g),()=>{d.current++,clearInterval(m),document.removeEventListener("visibilitychange",g)}},[l]),(0,k.jsxs)("div",{className:"ye-space",children:[(0,k.jsx)("style",{children:Ze+
ea+aa}),p&&!s?(0,k.jsx)("div",{className:"ye-welcome",children:(0,k.jsxs)("div",{className:"ye-onboard",children:[(0,k.jsx)("h1",{children:"连接团队空间"}),a?.connected?(0,k.jsx)(ke,{status:a,error:p,
onReady:l,refresh:()=>l()}):(0,k.jsxs)(k.Fragment,{children:[(0,k.jsx)(R,{error:p}),(0,k.jsx)(i.Button,{onClick:()=>l(),children:"重试"})]})]})}):a&&!a.connected?(0,k.jsx)(Le,{status:a,onReady:l}):s?
(0,k.jsx)(Aa,{ctx:e,team:s,status:a,error:p,refresh:l},s.me.deviceId):(0,k.jsx)("div",{className:"ye-empty",role:"status",children:"正在连接团队空间…"})]})}var Fa={doc:i.IconFolderOpenOutlineRegular,
idea:i.IconLightOutlineRegular,issue:i.IconChecklistOutlineRegular,inbox:i.IconSendOutlineRegular};function Aa({ctx:e,team:a,status:n,error:s,refresh:t}){let[p,c]=(0,P.useState)("doc"),[d,f]=(0,P.useState)(),
[l,g]=(0,P.useState)(),[m,v]=(0,P.useState)(),[b,x]=(0,P.useState)(""),[h,I]=(0,P.useState)(""),[U,E]=(0,P.useState)(""),[q,j]=(0,P.useState)([]),N=a.libraries.find(w=>w.id===d)||a.libraries[0],L=l?.kind||
a.items.find(w=>w.id===l?.id)?.kind,D=L==="project"?"issue":L||p,T=a.items.filter(w=>w.libraryId===N?.id),M=T.filter(w=>w.kind==="project"),oe=M.find(w=>w.id===b)||M[0],B=me(N?.access),W=()=>v(),Q=(w,J,ne=!1)=>{
w.libraryId&&f(w.libraryId),w.projectId&&x(w.projectId),ne||j(ge=>[...ge,l]),g({id:w.id,kind:w.kind,libraryId:w.libraryId,version:J}),W()},ve=()=>{q.at(-1)?.libraryId&&f(q.at(-1).libraryId),g(q.at(-1)),
j(q.slice(0,-1))};function ie(w,J=N?.id){c(w),f(J),I(""),j([]),g(),W()}let G={ctx:e,team:a,status:n,lib:N,available:T,canWrite:B,projects:M,selected:oe,page:p,search:h,setSearch:I,setProject:x,setDialog:v,
create:(w,J={})=>v({type:"editor",kind:w,libraryId:N?.id,...J}),close:W,refresh:t,jump:Q,navigate:ie,saved:async w=>{W(),await t(),w.kind==="project"?(x(w.id),ie("issue",w.libraryId)):l?.id===w.id?Q(w,
void 0,!0):(w.kind==="issue"&&x(w.projectId),m?.type==="convert"?(c("issue"),I(""),f(w.libraryId),j([]),g({id:w.id,kind:w.kind,libraryId:w.libraryId})):Q(w))},back:ve};return(0,P.useEffect)(()=>{if(U){
let w=setTimeout(()=>E(""),3500);return()=>clearTimeout(w)}},[U]),(0,P.useEffect)(()=>{(l?.libraryId&&!a.libraries.some(w=>w.id===l.libraryId)||m?.libraryId&&!a.libraries.some(w=>w.id===m.libraryId))&&
(ie("doc"),E("对该资料库的访问权已变更。"))},[a]),(0,k.jsxs)("div",{className:"ye-shell",children:[(0,k.jsxs)("header",{className:"ye-head",children:[(0,k.jsxs)("div",{className:"ye-row y\
e-team-title",children:[(0,k.jsx)("h1",{title:a.team,children:a.team}),(0,k.jsxs)("span",{className:"ye-state",title:n.host+":"+n.port,children:[(0,k.jsx)("span",{className:"ye-dot"+(s?" ye-off":"")}),
s?"连接中断":n.hosting?"本机托管":"已连接"]})]}),(0,k.jsxs)("div",{className:"ye-row ye-controls",children:[(0,k.jsxs)(C,{label:"收件箱",icon:i.IconSendOutlineRegular,onClick:()=>ie("inb\
ox"),"aria-pressed":p==="inbox"&&!l,children:["收件箱",a.unread>0&&(0,k.jsx)("span",{className:"ye-count",children:a.unread})]}),(0,k.jsxs)(C,{label:"成员与连接",variant:"outline",icon:i.IconUsersOutlineRegular,
onClick:()=>v({type:"settings"}),children:[a.members.length," 人"]}),(0,k.jsxs)("span",{className:"ye-row ye-user",title:"@"+a.me.name,children:[(0,k.jsx)($,{name:a.me.name}),(0,k.jsx)("span",{children:a.
me.name})]})]})]}),(0,k.jsxs)("div",{className:"ye-nav",children:[(0,k.jsx)("nav",{"aria-label":"团队功能",children:["doc","idea","issue"].map(w=>{let J=Fa[w];return(0,k.jsxs)("button",{type:"butt\
on","aria-current":D===w?"page":void 0,onClick:()=>ie(w),children:[(0,k.jsx)(J,{size:17}),Ie[w]]},w)})}),(0,k.jsxs)("div",{className:"ye-row ye-lib",children:[N&&(0,k.jsxs)(k.Fragment,{children:[(0,k.jsx)(
A,{label:"当前资料库",items:le(a.libraries),value:N.id,onChange:w=>ie(p==="inbox"?"doc":p,w)}),N.access==="owner"?(0,k.jsx)(C,{icon:i.IconShareOutlineRegular,label:"管理资料库权限",onClick:()=>v(
{type:"library",lib:N,libraryId:N.id})}):(0,k.jsx)(i.Tag,{children:{view:"查看",comment:"评论",edit:"编辑"}[N.access]})]}),(0,k.jsx)(C,{icon:i.IconPlusOutlineRegular,label:"新建资料库",onClick:()=>v(
{type:"library"})})]})]}),s&&(0,k.jsxs)("div",{className:"ye-row ye-warning",children:[(0,k.jsx)(R,{error:s}),(0,k.jsx)(C,{onClick:()=>t(),icon:i.IconRefreshOutlineRegular,children:"重试"}),(0,k.jsx)(
C,{icon:i.IconSettingsOutlineRegular,onClick:()=>v({type:"settings",initial:"connection"}),children:"连接设置"})]}),U&&(0,k.jsx)("div",{role:"status",className:"ye-note",children:U}),l?(0,k.jsx)(Je,
{...G,target:l},l.id+"-"+l.version):p==="inbox"?(0,k.jsx)(Ke,{...G}):N?(0,k.jsx)(Xe,{...G},p+N.id):(0,k.jsx)(ue,{icon:i.IconFolderOpenOutlineRegular,title:"还没有可用的资料库",description:"创建\
一个资料库，或请同事为你开放访问权限。",children:(0,k.jsx)(i.Button,{variant:"primary",onClick:()=>v({type:"library"}),children:"新建资料库"})}),m?.type==="settings"&&(0,k.jsx)(
Oe,{...G,onReady:t,initial:m.initial}),m?.type==="library"&&(0,k.jsx)(Re,{...G,initial:m.lib}),m?.type==="editor"&&(0,k.jsx)(Ue,{...G,...m}),m?.type==="convert"&&(0,k.jsx)(Fe,{...G,...m})]})}
return module.exports; } });

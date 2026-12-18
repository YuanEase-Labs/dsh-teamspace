window.__ModuleLoader__.load({ id: "dsh-teamspace", factory: (require) => { var module = {exports: {}}; var exports = module.exports;
var ge=Object.defineProperty;var Je=Object.getOwnPropertyDescriptor;var Xe=Object.getOwnPropertyNames;var Ye=Object.prototype.hasOwnProperty;var Ze=(e,a)=>{for(var n in a)ge(e,n,{get:a[n],enumerable:!0})},ea=(e,a,n,r)=>{if(a&&typeof a=="object"||typeof a=="function")for(let i of Xe(a))!Ye.call(e,i)&&i!==n&&ge(e,i,{get:()=>a[i],enumerable:!(r=
Je(a,i))||r.enumerable});return e};var aa=e=>ea(ge({},"__esModule",{value:!0}),e);var Da={};Ze(Da,{apply:()=>Na,inject:()=>ka});module.exports=aa(Da);var F=require("react");var me=require("react"),t=require("@deepseek-ai/dsh-client-ui-primitives/client"),j=require("react/jsx-runtime");var le={none:"无权限",view:"可查看",comment:"可评论",edit:"可编辑",owner:"所有者"},te={backlog:"待规划",todo:"待开始",in_progress:"进行中",blocked:"受阻",done:"已完成"},ue={
draft:"构思中",testing:"验证中",validated:"已验证",dropped:"已搁置",converted:"已转任务"},se={urgent:"紧急",high:"高",medium:"中",low:"低"},ce={doc:"文档",idea:"方案",project:"\
项目",issue:"任务"};var ke={doc:"资料库",idea:"创新工坊",issue:"项目管理",inbox:"收件箱"},de=e=>e==="edit"||e==="owner",be=e=>de(e)||e==="comment",U=(e,a)=>a?e.members.find(n=>n.id===a)?.name||"已离开成员":
"未指派",oe=e=>Object.fromEntries(e.map(a=>[a.id,a.name??a.title])),Y=e=>new Date(e).toLocaleString("zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",hour12:!1}),ta=e=>Object.entries(
e).map(([a,n])=>({value:a,label:n})),Ne=()=>{let e=new Date;return new Date(+e-e.getTimezoneOffset()*6e4).toISOString().slice(0,10)};async function D(e,a={},n){let r=await fetch(new URL("./api/teamspa\
ce",document.baseURI),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...a,op:e}),signal:n,cache:"no-store"}),i=await r.json().catch(()=>null);if(!r.ok||!i)throw Object.
assign(Error(i?.error||"无法连接本机插件，请重新打开 DSH"),{code:i?.code,status:r.status});return i}function K(){let[e,a]=(0,me.useState)(!1),[n,r]=(0,me.useState)(),i=(0,me.useRef)(!1);
async function c(p){if(!i.current){i.current=!0,a(!0),r();try{return await p()}catch(d){r(d)}finally{i.current=!1,a(!1)}}}return{busy:e,error:n,setError:r,run:c}}function T({error:e}){return e?(0,j.jsx)(
"div",{className:"ye-error",role:"alert",children:e.message||String(e)}):null}function q({name:e,hint:a,children:n}){return(0,j.jsxs)("label",{className:"ye-field",children:[(0,j.jsx)("span",{children:e}),
n,a&&(0,j.jsx)("small",{children:a})]})}function B({label:e,items:a,value:n,onChange:r,className:i="",...c}){return(0,j.jsx)("select",{className:"ye-select "+i,"aria-label":e,value:n??"",onChange:p=>r(
p.target.value),...c,children:Object.entries(a).map(([p,d])=>(0,j.jsx)("option",{value:p,children:d},p))})}function ve({label:e,items:a,value:n,onChange:r,id:i}){return(0,j.jsx)(t.SegmentedControl,{label:e,
id:"ye-"+i,value:n,onChange:r,options:ta(a)})}function S({icon:e,label:a,children:n,...r}){return(0,j.jsx)(t.Button,{size:"sm","aria-label":a,title:a,icon:e&&(0,j.jsx)(e,{size:16}),...r,children:n})}function he({
status:e}){let a={in_progress:"info",testing:"info",done:"success",validated:"success",blocked:"danger",dropped:"warning",converted:"success"}[e]||"neutral";return(0,j.jsx)(t.Tag,{tone:a,children:te[e]||
ue[e]||e})}function $({name:e}){return(0,j.jsx)("span",{"aria-hidden":"true",className:"ye-avatar",children:[...e][0]?.toUpperCase()})}function pe({icon:e,title:a,description:n,children:r}){return(0,j.jsxs)(
"div",{className:"ye-empty",children:[(0,j.jsx)("div",{className:"ye-empty-icon",children:(0,j.jsx)(e,{size:26})}),(0,j.jsx)("h2",{children:a}),n&&(0,j.jsx)("p",{children:n}),r&&(0,j.jsx)("div",{className:"\
ye-row ye-center",children:r})]})}function ae({title:e,children:a,close:n,footer:r,wide:i=!1,busy:c=!1,tone:p}){return(0,j.jsx)(t.Modal,{open:!0,onClose:c?()=>{}:n,closeLabel:"关闭",title:e,tone:p,className:"\
ye-dialog"+(i?" ye-wide":""),contentClassName:"ye-dialog-scroll",footer:r,children:a})}function ye({title:e,description:a,submit:n,close:r,act:i}){let{busy:c,error:p,run:d}=K();return(0,j.jsx)(ae,{title:e,
close:r,busy:c,tone:"warning",footer:(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(t.Button,{onClick:r,children:"取消"}),(0,j.jsx)(t.Button,{variant:"primary",disabled:c,onClick:()=>d(async()=>{await i(),
r()}),children:n})]}),children:(0,j.jsxs)("div",{className:"ye-stack",children:[(0,j.jsx)("div",{children:a}),(0,j.jsx)(T,{error:p})]})})}var W=require("react");var u=require("react/jsx-runtime");function Ce({status:e,host:a,setHost:n,port:r,setPort:i}){let c=e.addresses.map(p=>[p,p==="127.0.0.1"?p+" · 仅本机":p+" · 内网"]);return(0,u.jsxs)("div",{className:"\
ye-host-fields",children:[(0,u.jsx)(q,{name:"主机地址",children:e.connected&&!e.hosting?(0,u.jsx)(t.Input,{"aria-label":"主机地址",value:a,onChange:p=>n(p.target.value)}):(0,u.jsx)(B,{label:"主\
机地址",items:Object.fromEntries(c),value:a,onChange:n})}),(0,u.jsx)(q,{name:"端口",children:(0,u.jsx)(t.Input,{type:"number","aria-label":"端口",min:"1024",max:"65535",required:!0,value:r,onChange:p=>i(
p.target.value)})})]})}function Ie({status:e,onReady:a}){let[n,r]=(0,W.useState)("create"),[i,c]=(0,W.useState)(e.addresses.find(L=>L!=="127.0.0.1")||"127.0.0.1"),[p,d]=(0,W.useState)(47821),[g,l]=(0,W.useState)(
""),[h,v]=(0,W.useState)(""),[m,f]=(0,W.useState)(""),[N,b]=(0,W.useState)(""),{busy:w,error:A,setError:O,run:R}=K(),E=n==="create",C=!E&&g.trim().endsWith("~D");return(0,u.jsx)("section",{className:"\
ye-welcome",children:(0,u.jsxs)("div",{className:"ye-onboard",children:[(0,u.jsx)("div",{className:"ye-mark",children:(0,u.jsx)(t.IconUsersOutlineRegular,{size:27})}),(0,u.jsx)("h1",{children:E?"创建团队空\
间":"配对团队空间"}),(0,u.jsx)("p",{children:E?"把文档、创新方案和项目留在团队内网。":"向管理员获取配对码，或从自己的设备中生成。"}),(0,u.jsx)(ve,{label:"\
连接方式",id:"join",value:n,onChange:L=>{r(L),O()},items:{create:"在本机创建",join:"配对已有空间"}}),(0,u.jsxs)("form",{onSubmit:L=>{L.preventDefault(),R(async()=>{let _=E?{host:i,port:Number(
p),team:h,name:m,label:N}:{invite:g,name:m,label:N};await a(await D(n,_))})},className:"ye-stack",children:[E?(0,u.jsx)(q,{name:"空间名称",children:(0,u.jsx)(t.Input,{"aria-label":"空间名称",placeholder:"\
例如，产品研发组",value:h,required:!0,maxLength:60,onChange:L=>v(L.target.value)})}):(0,u.jsx)(q,{name:"配对码",children:(0,u.jsx)("textarea",{"aria-label":"配对码",className:"ye-area ye\
-code",rows:3,required:!0,value:g,spellCheck:!1,onChange:L=>l(L.target.value),placeholder:"粘贴完整配对码"})}),(0,u.jsxs)("div",{className:"ye-pair",children:[!C&&(0,u.jsx)(q,{name:"成员名",
children:(0,u.jsx)(t.Input,{"aria-label":"成员名",placeholder:"同事用它 @ 你",value:m,required:!0,maxLength:32,onChange:L=>f(L.target.value)})}),(0,u.jsx)(q,{name:"设备名",children:(0,u.jsx)(
t.Input,{"aria-label":"设备名",value:N,placeholder:"例如，办公电脑",maxLength:50,onChange:L=>b(L.target.value)})})]}),E&&(0,u.jsx)(Ce,{status:e,host:i,setHost:c,port:p,setPort:d}),(0,u.jsx)(
T,{error:A}),(0,u.jsx)(t.Button,{type:"submit",variant:"primary",disabled:w,children:w?"正在连接…":E?"创建空间":C?"配对我的设备":"加入空间"})]}),(0,u.jsxs)("div",{className:"ye-not\
e ye-row",children:[(0,u.jsx)(t.IconShieldOutlineRegular,{size:15}),E?i==="127.0.0.1"?"仅本机可用，之后可切换内网地址。":"加密连接 · 其他成员连接时，请保持 DSH 运行。":
"仅使用来自可信成员的一次性配对码。"]})]})})}function fe({status:e,onReady:a,refresh:n,error:r}){let[i,c]=(0,W.useState)(e.hosting&&!e.addresses.includes(e.host)?e.addresses[0]:e.host),
[p,d]=(0,W.useState)(e.port),g=K(),[l,h]=(0,W.useState)(!1);return(0,u.jsxs)("div",{className:"ye-stack",children:[(0,u.jsx)(T,{error:r}),(0,u.jsx)(Ce,{status:e,host:i,setHost:c,port:p,setPort:d}),(0,u.jsx)(
"div",{className:"ye-note",children:e.hosting?"更换主机地址后，请通知成员更新连接。":"更换地址时会核验原主机证书。"}),(0,u.jsxs)("div",{className:"ye-row ye-wrap",children:[
n&&(0,u.jsx)(t.Button,{variant:"outline",onClick:n,icon:(0,u.jsx)(t.IconRefreshOutlineRegular,{size:15}),children:"重试"}),!e.hosting&&(0,u.jsx)(t.Button,{onClick:()=>h(!0),children:"解除配对"}),
(0,u.jsx)("span",{className:"ye-grow"}),(0,u.jsx)(t.Button,{variant:"primary",disabled:g.busy,onClick:()=>g.run(async()=>a(await D("relocate",{host:i,port:Number(p)}))),children:"更新连接"})]}),(0,u.jsx)(
T,{error:g.error}),l&&(0,u.jsx)(ye,{title:"解除这台设备的配对？",submit:"解除配对",close:()=>h(!1),description:r?"本机会话关联将被清除。若主机离线，请让管理员撤销本机的访问权。":
"本机关联会被清除。再次连接需要新的配对码。",act:async()=>a(await D("leave",{forget:!!r}))})]})}function ia({team:e,status:a,refresh:n}){let{run:r,error:i,busy:c}=K(),[p,d]=(0,W.useState)(),
[g,l]=(0,W.useState)(!1),h=(0,W.useRef)(),v=b=>r(async()=>{let w=await D("invite",{personal:b});d({...w,personal:b}),l(!1),await n()}),m=async()=>{try{await navigator.clipboard.writeText(p.invite),l(!0)}catch{
h.current?.select(),l(!1)}},f=b=>r(async()=>{await D("cancelInvite",{id:b}),p?.id===b&&d(),await n()}),N=p&&e.invites.some(b=>b.id===p.id);return(0,u.jsxs)("div",{className:"ye-stack",children:[a.host===
"127.0.0.1"&&(0,u.jsx)("div",{className:"ye-note",children:"当前仅本机可连接。跨电脑协作请先在「连接」选择内网地址。"}),(0,u.jsxs)("div",{className:"ye-row ye-wrap",children:[
e.me.role==="owner"&&(0,u.jsx)(t.Button,{variant:"primary",disabled:c,onClick:()=>v(!1),icon:(0,u.jsx)(t.IconUsersOutlineRegular,{size:16}),children:"邀请新成员"}),(0,u.jsx)(t.Button,{variant:"ou\
tline",disabled:c,onClick:()=>v(!0),children:"配对我的其他设备"})]}),N&&(0,u.jsxs)("div",{className:"ye-panel ye-stack",children:[(0,u.jsxs)("div",{className:"ye-between",children:[(0,u.jsx)("\
strong",{children:p.personal?"仅限本人使用":"新成员配对码"}),(0,u.jsx)(S,{variant:"outline",icon:g?t.IconCheckOutlineRegular:t.IconCopyOutlineRegular,onClick:m,children:g?"已复制":"复制配对\
码"})]}),(0,u.jsx)("textarea",{"aria-label":"一次性配对码",className:"ye-area ye-code",ref:h,spellCheck:!1,rows:3,value:p.invite,readOnly:!0,onClick:b=>b.currentTarget.select()}),(0,u.jsxs)("di\
v",{className:"ye-note",children:[p.personal?"持码者将以你的身份访问空间，请勿转发。":"请通过可信渠道发给一位成员。","10 分钟内有效，仅可用一次。"]})]}),(0,u.jsx)(
T,{error:i}),e.invites.length>0&&(0,u.jsxs)("div",{children:[(0,u.jsx)("h3",{children:"待使用的配对码"}),e.invites.map(b=>(0,u.jsxs)("div",{className:"ye-line",children:[(0,u.jsxs)("span",{children:[
b.asMember?"本人设备":"新成员"," · ",Y(b.expires)," 到期"]}),(0,u.jsx)(S,{label:"撤销配对码",disabled:c,onClick:()=>f(b.id),children:"撤销"})]},b.id))]})]})}function Se({team:e,status:a,
close:n,refresh:r,onReady:i,initial:c="invite"}){let[p,d]=(0,W.useState)(c),[g,l]=(0,W.useState)(),h=e.me.role==="owner",v=async()=>{await D(g.device?"revokeDevice":"revoke",g.device?{id:g.id}:{memberId:g.
id}),await r()};return(0,u.jsxs)(ae,{title:"成员与连接",close:n,children:[(0,u.jsxs)("div",{className:"ye-stack",children:[(0,u.jsx)(ve,{id:"manage",label:"管理空间",value:p,onChange:d,items:{
invite:"配对",members:"成员",devices:"设备",connection:"连接"}}),p==="invite"&&(0,u.jsx)(ia,{team:e,status:a,refresh:r}),p==="members"&&(0,u.jsx)("div",{children:e.members.map(m=>(0,u.jsxs)("d\
iv",{className:"ye-line",children:[(0,u.jsxs)("div",{className:"ye-row",children:[(0,u.jsx)($,{name:m.name}),"@",m.name,m.id===e.me.id&&"（我）"]}),m.role==="owner"?(0,u.jsx)(t.Tag,{tone:"info",children:"\
管理员"}):h?(0,u.jsx)(S,{onClick:()=>l(m),children:"移出团队"}):(0,u.jsx)(t.Tag,{children:"成员"})]},m.id))}),p==="devices"&&(0,u.jsx)("div",{children:e.devices.map(m=>(0,u.jsxs)("div",{className:"\
ye-line",children:[(0,u.jsxs)("div",{children:[(0,u.jsx)("strong",{children:m.label}),(0,u.jsxs)("div",{className:"ye-note",children:[U(e,m.memberId)," · ",Y(m.joined)," 加入"]})]}),m.id===e.me.deviceId?
(0,u.jsx)(t.Tag,{tone:"success",children:"本机"}):(0,u.jsx)(S,{onClick:()=>l({...m,device:!0}),children:"撤销设备"})]},m.id))}),p==="connection"&&(0,u.jsxs)(u.Fragment,{children:[(0,u.jsxs)("div",
{className:"ye-row",children:[(0,u.jsx)(t.IconDatabaseOutlineRegular,{size:16}),e.team,(0,u.jsx)(t.Tag,{tone:"success",children:a.hosting?"本机托管":"已加密连接"})]}),(0,u.jsx)(fe,{status:a,onReady:async m=>{
await i(m),n()}})]})]}),g&&(0,u.jsx)(ye,{title:g.device?"撤销「"+g.label+"」的访问权？":"将 @"+g.name+" 移出团队？",description:g.device?"该设备需重新配对，成员的其他设备仍可使用。":
"此成员的全部设备将失去访问权。已创建的内容会保留。",submit:g.device?"撤销":"移出团队",act:v,close:()=>l()})]})}var ie=require("react");var y=require("react/jsx-runtime"),ze=Object.fromEntries(Object.entries(le).filter(([e])=>e!=="owner"));function xe({busy:e,close:a,submit:n,form:r="ye-edit",error:i}){return(0,y.jsxs)("div",{className:"\
ye-between ye-footer",children:[(0,y.jsx)(T,{error:i}),(0,y.jsx)("span",{className:"ye-grow"}),(0,y.jsx)(t.Button,{disabled:e,onClick:a,children:"取消"}),(0,y.jsx)(t.Button,{variant:"primary",form:r,
type:"submit",disabled:e,children:e?"保存中…":n})]})}function Le({team:e,initial:a,close:n,refresh:r,navigate:i}){let[c,p]=(0,ie.useState)(a?.title||""),[d,g]=(0,ie.useState)(a?.teamRole||"none"),
[l,h]=(0,ie.useState)(a?.grants||{}),{run:v,error:m,busy:f}=K(),N=e.members.filter(w=>w.id!==e.me.id);return(0,y.jsx)(ae,{title:a?"管理资料库权限":"新建资料库",busy:f,close:n,footer:(0,y.jsx)(
xe,{busy:f,close:n,error:m,submit:a?"保存权限":"创建资料库"}),children:(0,y.jsxs)("form",{className:"ye-stack",id:"ye-edit",onSubmit:w=>{w.preventDefault(),v(async()=>{let A=Object.fromEntries(
N.filter(R=>l[R.id]).map(R=>[R.id,l[R.id]])),O=await D(a?"library.share":"library.create",{title:c,teamRole:d,grants:A,id:a?.id,version:a?.version});await r(),i("doc",O.id)})},children:[(0,y.jsx)(q,{name:"\
资料库名称",children:(0,y.jsx)(t.Input,{required:!0,"data-modal-autofocus":!0,maxLength:80,value:c,"aria-label":"资料库名称",onChange:w=>p(w.target.value),placeholder:"例如，产品设计资料"})}),
(0,y.jsx)(q,{name:"团队默认权限",hint:"文档、方案和项目共用这些权限。单独设置优先。",children:(0,y.jsx)(B,{label:"团队默认权限",items:{...ze,none:"仅自己和指定成员"},
value:d,onChange:g})}),(0,y.jsxs)("div",{children:[(0,y.jsx)("h3",{children:"指定成员"}),(0,y.jsxs)("div",{className:"ye-line",children:[(0,y.jsxs)("span",{className:"ye-row",children:[(0,y.jsx)($,
{name:e.me.name}),e.me.name,"（我）"]}),(0,y.jsx)(t.Tag,{children:"所有者"})]}),N.map(w=>(0,y.jsxs)("div",{className:"ye-line",children:[(0,y.jsxs)("span",{className:"ye-row",children:[(0,y.jsx)(
$,{name:w.name}),w.name]}),(0,y.jsx)(B,{label:w.name+" 的权限",items:{"":"跟随团队 · "+le[d],...ze},value:l[w.id],onChange:A=>h({...l,[w.id]:A})})]},w.id))]})]})})}function je({rows:e,values:a,
change:n,label:r}){return e.length?(0,y.jsxs)("details",{className:"ye-choice",children:[(0,y.jsxs)("summary",{children:[r," · 已选 ",a.length," 项"]}),(0,y.jsx)("div",{children:e.map(i=>(0,y.jsxs)(
"label",{className:"ye-row",children:[(0,y.jsx)("input",{type:"checkbox",checked:a.includes(i.id),onChange:c=>n(c.target.checked?[...a,i.id]:a.filter(p=>p!==i.id))}),i.identifier&&(0,y.jsx)("span",{className:"\
ye-note",children:i.identifier}),(0,y.jsx)("span",{children:i.title})]},i.id))})]}):null}var na=["assignee","priority","due"];function Oe({team:e,form:a,update:n}){return(0,y.jsxs)("div",{className:"y\
e-three",children:[(0,y.jsx)(q,{name:"负责人",children:(0,y.jsx)(B,{label:"负责人",items:{"":"未指派",...oe(e.members)},value:a.assignee,onChange:r=>n("assignee",r)})}),(0,y.jsx)(q,{name:"优先级",
children:(0,y.jsx)(B,{label:"优先级",items:se,value:a.priority,onChange:r=>n("priority",r)})}),(0,y.jsx)(q,{name:"截止日期",children:(0,y.jsx)(t.Input,{type:"date","aria-label":"截止日期",value:a.
due,onChange:r=>n("due",r.target.value)})})]})}function Ee({item:e,team:a,projects:n,selected:r,close:i,saved:c,create:p}){let{run:d,error:g,busy:l}=K(),[h,v]=(0,ie.useState)({projectId:r?.id,priority:"\
medium",assignee:"",due:""}),m=(N,b)=>v(w=>({...w,[N]:b})),f=N=>{N.preventDefault(),d(async()=>c(await D("idea.convert",{...h,id:e.id,version:e.version})))};return(0,y.jsx)(ae,{title:"转为项目任务",
close:i,busy:l,wide:!0,footer:n.length>0&&(0,y.jsx)(xe,{busy:l,close:i,error:g,submit:"创建关联任务"}),children:(0,y.jsxs)("form",{id:"ye-edit",onSubmit:f,className:"ye-stack",children:[(0,y.jsx)(
"strong",{children:e.title}),n.length>0?(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(q,{name:"目标项目",children:(0,y.jsx)(B,{label:"目标项目",items:oe(n),value:h.projectId,onChange:N=>m("projec\
tId",N)})}),(0,y.jsx)(Oe,{team:a,form:h,update:m}),(0,y.jsx)("div",{className:"ye-note",children:"任务会保留验证记录，并链接回这条方案。"})]}):(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(
"span",{children:"请先在当前资料库中创建项目。"}),(0,y.jsx)(t.Button,{variant:"primary",onClick:()=>p("project",{thenConvert:e}),children:"新建项目"})]})]})})}function sa({form:e,update:a,
rows:n}){let r={1:"1",2:"2",3:"3",4:"4",5:"5"};return(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)("div",{className:"ye-pair",children:[["hypothesis","改进假设","你预计什么改变会带来改善？"],
["experiment","验证方法","对照方案、样本和步骤"],["criteria","验收标准","可观察或量化的目标"],["outcome","验证结果","实测数据、结论和下一步"]].map(([c,p,d])=>(0,y.jsx)(
q,{name:p,children:(0,y.jsx)("textarea",{"aria-label":p,className:"ye-area",rows:3,maxLength:3e4,required:c==="outcome"&&e.status==="validated",placeholder:d,value:e[c],onChange:g=>a(c,g.target.value)})},
c))}),(0,y.jsx)(je,{label:"引用文档",rows:n.filter(c=>c.kind==="doc"),values:e.sourceIds,change:c=>a("sourceIds",c)}),(0,y.jsx)("div",{className:"ye-three",children:[["impact","影响力"],["confi\
dence","把握程度"],["ease","可行性"]].map(([c,p])=>(0,y.jsx)(q,{name:p,children:(0,y.jsx)(B,{label:p,value:e[c],items:r,onChange:d=>a(c,Number(d))})},c))}),(0,y.jsxs)("span",{className:"ye-note",
children:["三项评分相乘，当前为 ",e.impact*e.confidence*e.ease," / 125 分。"]})]})}function De(e,a,n,r){let i=e?.details??{};return{title:e?.title??"",body:e?.body??"",key:e?.identifier??"",
version:e?.version,status:i.status??(a==="idea"?"draft":"todo"),projectId:e?.projectId??r?.id,assignee:i.assignee??"",priority:i.priority??"medium",due:i.due??"",dependsOn:i.dependsOn??[],hypothesis:i.
hypothesis??"",experiment:i.experiment??"",criteria:i.criteria??"",outcome:i.outcome??"",sourceIds:i.sources?.map(c=>c.id)??[],impact:i.impact??3,confidence:i.confidence??3,ease:i.ease??3,...n}}function Re({
team:e,item:a,selected:n,lib:r,kind:i,seed:c,close:p,saved:d,available:g,thenConvert:l,setDialog:h,refresh:v}){let{run:m,error:f,busy:N,setError:b}=K(),[w,A]=(0,ie.useState)(()=>De(a,i,c,n)),[O,R]=(0,ie.useState)(),
E=(0,ie.useRef)(),C=(I,Q)=>A(X=>({...X,[I]:Q})),z=i==="doc",L=i==="idea",_=i==="project",P=i==="issue",ne=L?"待解决的问题":z?"正文":_?"项目目标":"任务描述",M=()=>m(async()=>{let I=await D(
"get",{id:a.id});R(I),E.current?.scrollIntoView({block:"start"})}),H=I=>{I.preventDefault(),!O&&m(async()=>{let Q=z?[]:_?["key"]:P?["projectId","status","dependsOn",...na]:["status","sourceIds","hypot\
hesis","experiment","criteria","outcome","impact","confidence","ease"],X={id:a?.id,version:w.version,title:w.title,body:w.body};!a&&!P&&(X.libraryId=r.id);for(let ee of Q)X[ee]=w[ee];let Z=await D(i+"\
.save",X);l?(await v(),h({type:"convert",item:l,selected:Z,libraryId:l.libraryId})):await d(Z)})},J=(a?"编辑":"新建")+ce[i];return(0,y.jsx)(ae,{title:J,close:p,busy:N,wide:!0,footer:f?.code==="con\
flict"?(0,y.jsxs)("div",{className:"ye-footer ye-between",children:[(0,y.jsx)(T,{error:f}),(0,y.jsx)(t.Button,{onClick:M,variant:"outline",children:"对比最新版"})]}):(0,y.jsx)(xe,{busy:N||!!O,close:p,
error:f,submit:"保存"+ce[i]}),children:(0,y.jsxs)("form",{ref:E,id:"ye-edit",className:"ye-stack",onSubmit:H,children:[O&&(0,y.jsxs)("section",{className:"ye-panel ye-stack",children:[(0,y.jsxs)("st\
rong",{children:[U(e,O.updatedBy)," 在 ",Y(O.updatedAt)," 保存了 v",O.version]}),(0,y.jsxs)("div",{className:"ye-comparison",children:[O.title,`
`,O.body,!z&&(0,y.jsx)("div",{children:Object.entries(O.details).filter(([,I])=>I!==null&&I!=="").map(([I,Q])=>(0,y.jsxs)("div",{children:[I," · ",String(Q)]},I))})]}),(0,y.jsxs)("div",{className:"ye\
-row ye-wrap",children:[(0,y.jsx)(S,{onClick:()=>{A(De(O,i,void 0,n)),R(),b()},children:"采用最新版"}),(0,y.jsx)(S,{variant:"outline",onClick:()=>{C("version",O.version),R(),b()},children:"保留我的草稿\
继续编辑"})]})]}),(0,y.jsxs)("div",{className:"ye-note",children:[r.title," ",P&&" / "+n?.title," ",a&&" · v"+w.version]}),(0,y.jsxs)("div",{className:"ye-row ye-topfields",children:[(0,y.jsx)(q,
{name:"标题",children:(0,y.jsx)(t.Input,{"aria-label":"标题",placeholder:"输入"+ce[i]+"标题","data-modal-autofocus":!0,required:!0,maxLength:180,value:w.title,onChange:I=>C("title",I.target.value)})}),
_&&(0,y.jsx)(q,{name:"项目代号",children:(0,y.jsx)(t.Input,{"aria-label":"项目代号",placeholder:"例如 QC",required:!0,disabled:!!a,minLength:2,maxLength:10,value:w.key,onChange:I=>C("key",I.
target.value.toUpperCase())})}),(L||P)&&(0,y.jsx)(q,{name:"状态",children:(0,y.jsx)(B,{label:"状态",value:w.status,items:L?Object.fromEntries(Object.entries(ue).filter(([I])=>I!=="converted")):te,
onChange:I=>C("status",I)})})]}),(0,y.jsx)(q,{name:ne,children:(0,y.jsx)("textarea",{"aria-label":ne,value:w.body,maxLength:5e5,className:"ye-area"+(z?" ye-document":""),rows:z?14:L?2:5,placeholder:z?
"支持 Markdown，按 ⌘ / Ctrl + Enter 保存":"补充背景、目标或约束…",onChange:I=>C("body",I.target.value),onKeyDown:I=>{(I.metaKey||I.ctrlKey)&&I.key==="Enter"&&(I.preventDefault(),I.
currentTarget.form.requestSubmit())}})}),L&&(0,y.jsx)(sa,{form:w,update:C,rows:g}),P&&(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(Oe,{team:e,form:w,update:C}),(0,y.jsx)(je,{rows:g.filter(I=>I.kind==="i\
ssue"&&I.projectId===w.projectId&&I.id!==a?.id),label:"前置任务",values:w.dependsOn,change:I=>C("dependsOn",I)})]})]})})}var V=require("react");var o=require("react/jsx-runtime");function Te({team:e,jump:a,refresh:n,navigate:r}){let[i,c]=(0,V.useState)(!1),{error:p,run:d}=K(),g=e.notifications.filter(h=>!i||!h.readAt),l=h=>d(async()=>{let v=await D(
"get",{id:h.itemId});h.readAt||await D("read",{id:h.id}),await n(),a(v)});return(0,o.jsxs)("section",{className:"ye-stack",children:[(0,o.jsxs)("div",{className:"ye-between",children:[(0,o.jsxs)("h2",
{children:["收件箱 · ",e.unread," 条未读"]}),(0,o.jsxs)("label",{className:"ye-row ye-note",children:[(0,o.jsx)("input",{type:"checkbox",checked:i,onChange:h=>c(h.target.checked)}),"只看未读"]})]}),
(0,o.jsx)(T,{error:p}),g.length?(0,o.jsx)("div",{className:"ye-list",children:g.map(h=>(0,o.jsxs)("button",{className:"ye-notification",onClick:()=>l(h),children:[(0,o.jsx)("span",{className:"ye-dot "+
(h.readAt?"ye-read":"ye-new")}),(0,o.jsx)($,{name:U(e,h.byId)}),(0,o.jsxs)("span",{className:"ye-grow",children:[(0,o.jsxs)("span",{className:"ye-note",children:[U(e,h.byId)," ",h.kind==="assignment"?
"将任务指派给你":"提到了你"," · ",h.identifier," ",h.title]}),(0,o.jsx)("span",{className:"ye-snippet",children:h.body||h.title})]}),(0,o.jsx)("span",{className:"ye-note",children:Y(h.createdAt)}),
(0,o.jsx)(t.IconChevronRightOutlineRegular,{size:16})]},h.id))}):(0,o.jsx)(pe,{icon:t.IconSendOutlineRegular,title:i?"未读消息已处理完":"暂无消息",description:"同事 @ 你或指派任务后，消息会出现在这里。"})]})}
function Be({page:e,search:a,setSearch:n}){let r={doc:"搜索标题或正文",idea:"搜索方案和验证结果",issue:"搜索任务或编号"}[e];return(0,o.jsx)(t.Input,{className:"ye-search",type:"\
search",icon:(0,o.jsx)(t.IconSearchOutlineRegular,{size:16}),"aria-label":r,placeholder:r,value:a,onChange:i=>n(i.target.value),maxLength:200})}function oa({create:e}){let a=(0,V.useRef)(),{error:n,run:r}=K();
return(0,o.jsxs)(o.Fragment,{children:[n&&(0,o.jsx)(T,{error:n}),(0,o.jsx)("input",{hidden:!0,ref:a,type:"file",accept:".md,.markdown,.txt,.csv",onChange:c=>{let p=c.target.files?.[0];c.target.value="",
p&&r(async()=>{if(p.size>2e6||!/\.(md|txt|markdown|csv)$/i.test(p.name))throw Error("请选择 2 MB 以内的 Markdown、TXT 或 CSV 文件。");let d=new TextDecoder("utf-8",{fatal:!0}).decode(await p.
arrayBuffer());if(d.length>5e5||d.includes("\0"))throw Error("请导入不超过 50 万字的 UTF-8 文本。");e("doc",{seed:{title:p.name.replace(/\.[^.]+$/,"").slice(0,180),body:d}})})}}),(0,o.jsx)(
t.Button,{variant:"outline",icon:(0,o.jsx)(t.IconUploadOutlineRegular,{size:16}),onClick:()=>a.current?.click(),children:"导入文本"})]})}function ra({team:e,rows:a,jump:n,page:r}){return(0,o.jsxs)(
"div",{className:"ye-list",children:[(0,o.jsxs)("div",{className:"ye-doc-row ye-table-head",children:[(0,o.jsx)("span",{children:r==="doc"?"文档名称":"方案名称"}),(0,o.jsx)("span",{children:r===
"doc"?"版本":"阶段"}),(0,o.jsx)("span",{children:r==="doc"?"评论":"评分"}),(0,o.jsx)("span",{children:"更新人"}),(0,o.jsx)("span",{children:"最近更新"})]}),a.map(i=>(0,o.jsxs)("button",
{className:"ye-doc-row",onClick:()=>n(i),children:[(0,o.jsxs)("span",{className:"ye-row",children:[r==="doc"?(0,o.jsx)(t.IconFolderOpenOutlineRegular,{size:17}):(0,o.jsx)(t.IconLightOutlineRegular,{size:17}),
(0,o.jsxs)("span",{className:"ye-flex-title",children:[(0,o.jsx)("strong",{children:i.title}),i.excerpt&&(0,o.jsx)("span",{className:"ye-note",children:i.excerpt})]})]}),(0,o.jsx)("span",{children:r===
"doc"?"v"+i.version:(0,o.jsx)(he,{status:i.status})}),(0,o.jsx)("span",{children:r==="doc"?i.commentCount:i.score}),(0,o.jsxs)("span",{className:"ye-row",children:[(0,o.jsx)($,{name:U(e,i.updatedBy)}),
(0,o.jsx)("span",{children:U(e,i.updatedBy)})]}),(0,o.jsx)("span",{children:Y(i.updatedAt)})]},i.id))]})}function Fe({value:e}){return(0,o.jsxs)("span",{className:"ye-priority ye-"+e,title:se[e]+"优先级",
children:[(0,o.jsxs)("span",{"aria-hidden":"true",children:[(0,o.jsx)("i",{}),(0,o.jsx)("i",{}),(0,o.jsx)("i",{})]}),se[e]]})}function Ae({row:e}){return e.due?(0,o.jsxs)("span",{className:e.status!==
"done"&&e.due<Ne()?"ye-late":"",children:[e.due.slice(5)," 到期"]}):null}function la({team:e,row:a,jump:n,canWrite:r}){let i=U(e,a.assignee);return(0,o.jsxs)("button",{className:"ye-task",onClick:()=>n(
a),draggable:r,onDragStart:c=>{c.dataTransfer.effectAllowed="move",c.dataTransfer.setData("application/x-teamspace-issue",a.id)},children:[(0,o.jsxs)("span",{className:"ye-between ye-note",children:[(0,o.jsx)(
"span",{children:a.identifier}),(0,o.jsx)(Fe,{value:a.priority})]}),(0,o.jsx)("strong",{children:a.title}),(0,o.jsxs)("span",{className:"ye-between ye-note",children:[(0,o.jsxs)("span",{className:"ye-\
row ye-assignee",children:[a.assignee&&(0,o.jsx)($,{name:i}),(0,o.jsx)("span",{children:i})]}),(0,o.jsx)(Ae,{row:a})]})]})}function ca({rows:e,team:a,jump:n,create:r,canWrite:i,refresh:c,mode:p}){let[
d,g]=(0,V.useState)(""),{error:l,run:h}=K(),v=(m,f)=>h(async()=>{!m||m.status===f||!i||(await D("issue.save",{id:m.id,version:m.version,status:f}),await c())});return(0,o.jsxs)(o.Fragment,{children:[(0,o.jsx)(
T,{error:l}),p==="board"?(0,o.jsx)("div",{className:"ye-board","aria-label":"项目看板",children:Object.entries(te).map(([m,f])=>{let N=e.filter(b=>b.status===m);return(0,o.jsxs)("section",{"aria-l\
abel":f,className:"ye-col ye-"+m+(d===m?" ye-drag":""),onDragOver:b=>{i&&b.dataTransfer.types.includes("application/x-teamspace-issue")&&(b.preventDefault(),g(m))},onDragLeave:b=>{b.currentTarget.contains(
b.relatedTarget)||g("")},onDrop:b=>{b.preventDefault(),g(""),v(e.find(w=>w.id===b.dataTransfer.getData("application/x-teamspace-issue")),m)},children:[(0,o.jsxs)("div",{className:"ye-between ye-col-he\
ad",children:[(0,o.jsxs)("h3",{className:"ye-row",children:[(0,o.jsx)("span",{className:"ye-dot"}),f,(0,o.jsx)("span",{className:"ye-note",children:N.length})]}),i&&(0,o.jsx)(S,{icon:t.IconPlusOutlineRegular,
label:"在"+f+"中添加任务",onClick:()=>r("issue",{seed:{status:m}})})]}),N.map(b=>(0,o.jsx)(la,{team:a,row:b,jump:n,canWrite:i},b.id))]},m)})}):(0,o.jsx)("div",{className:"ye-list",children:e.map(
m=>(0,o.jsxs)("div",{className:"ye-issue-line",children:[(0,o.jsxs)("button",{className:"ye-task-link",onClick:()=>n(m),children:[(0,o.jsx)("span",{className:"ye-note",children:m.identifier}),(0,o.jsx)(
"strong",{children:m.title})]}),(0,o.jsx)(Fe,{value:m.priority}),(0,o.jsx)("span",{children:U(a,m.assignee)}),(0,o.jsx)("span",{children:(0,o.jsx)(Ae,{row:m})}),(0,o.jsx)(B,{label:m.identifier+" 状态",
className:"ye-compact",items:te,disabled:!i,value:m.status,onChange:f=>v(m,f)})]},m.id))})]})}function da(e){let{team:a,canWrite:n,rows:r,projects:i,selected:c,create:p,setProject:d,search:g,setSearch:l,
jump:h}=e,[v,m]=(0,V.useState)("board"),[f,N]=(0,V.useState)(""),[b,w]=(0,V.useState)(""),[A,O]=(0,V.useState)(""),R=r.filter(z=>(!f||f===z.assignee)&&(!b||b===z.priority)&&(!A||A===z.status)),E=r.filter(
z=>z.status==="done").length,C=(0,o.jsx)(t.Button,{variant:c?"outline":"primary",icon:(0,o.jsx)(t.IconPlusOutlineRegular,{size:16}),onClick:()=>p("project"),children:"新建项目"});return c?(0,o.jsxs)(
"div",{className:"ye-stack",children:[(0,o.jsxs)("div",{className:"ye-between ye-wrap",children:[(0,o.jsxs)("div",{className:"ye-row ye-project-picker",children:[(0,o.jsx)(B,{label:"当前项目",value:c.
id,items:oe(i),onChange:z=>{d(z),l("")}}),(0,o.jsx)(S,{label:"项目详情",onClick:()=>h(c),icon:t.IconChevronRightOutlineRegular}),(0,o.jsxs)("span",{className:"ye-note",children:[E," / ",r.length,"\
 已完成"]})]}),(0,o.jsxs)("div",{className:"ye-row",children:[n&&C,n&&(0,o.jsx)(t.Button,{variant:"primary",icon:(0,o.jsx)(t.IconPlusOutlineRegular,{size:16}),onClick:()=>p("issue"),children:"新建任务"})]})]}),
(0,o.jsxs)("div",{className:"ye-between ye-wrap",children:[(0,o.jsxs)("div",{className:"ye-row ye-wrap ye-filters",children:[(0,o.jsx)(Be,{...e}),(0,o.jsx)(B,{label:"筛选负责人",value:f,items:{"":"\
所有负责人",[a.me.id]:"指派给我",...oe(a.members.filter(z=>z.id!==a.me.id))},onChange:N}),(0,o.jsx)(B,{label:"筛选优先级",value:b,items:{"":"全部优先级",...se},onChange:w}),v==="lis\
t"&&(0,o.jsx)(B,{label:"筛选状态",value:A,items:{"":"所有状态",...te},onChange:O})]}),(0,o.jsx)(ve,{label:"项目视图",id:"project",value:v,onChange:z=>{m(z),O("")},items:{board:"看板",list:"\
列表"}})]}),R.length||!r.length&&!g&&v==="board"?(0,o.jsx)(ca,{...e,rows:R,mode:v}):(0,o.jsx)(pe,{icon:t.IconChecklistOutlineRegular,title:"没有匹配的任务",description:"更换搜索词或清除筛选条件。"})]}):
(0,o.jsx)(pe,{icon:t.IconChecklistOutlineRegular,title:"还没有项目",description:"为一组任务创建项目，指派负责人并跟进进度。",children:n&&C})}function Pe(e){let{page:a,search:n,
setSearch:r,lib:i,team:c,create:p,canWrite:d,selected:g,available:l,ctx:h}=e,v=a==="doc",[m,f]=(0,V.useState)(!1),[N,b]=(0,V.useState)(""),[w,A]=(0,V.useState)("recent"),[O,R]=(0,V.useState)(),[E,C]=(0,V.useState)(),
z=n.trim(),L=a==="issue"?g?.id:void 0,_=!!(z||m||c.more);(0,V.useEffect)(()=>{if(!_){R(),C();return}let M=new AbortController,H=setTimeout(async()=>{try{let J=await D("search",{kind:a,libraryId:i.id,query:z,
archived:m,projectId:L,limit:1e3},M.signal);M.signal.aborted||(R(J),C())}catch(J){M.signal.aborted||(C(J),R())}},200);return()=>{clearTimeout(H),M.abort()}},[c,z,m,a,i.id,L,_]);let P=(_?O?.items||[]:l).
filter(M=>M.kind===a&&(!L||M.projectId===L)&&(!N||N===M.status));if(w==="score"&&P.sort((M,H)=>H.score-M.score),w==="name"&&P.sort((M,H)=>M.title.localeCompare(H.title,"zh-CN")),a==="issue")return(0,o.jsxs)(
o.Fragment,{children:[(0,o.jsx)(T,{error:E}),(0,o.jsx)(da,{...e,rows:P})]});let ne=m?"没有归档文档":v?"还没有文档":"还没有创新方案";return(0,o.jsxs)("div",{className:"ye-stack",children:[
(0,o.jsxs)("div",{className:"ye-between ye-wrap",children:[(0,o.jsxs)("div",{className:"ye-row ye-wrap ye-filters",children:[(0,o.jsx)(Be,{...e}),!v&&(0,o.jsx)(B,{label:"阶段筛选",value:N,onChange:b,
items:{"":"全部阶段",...ue}}),(0,o.jsx)(B,{label:"排序",value:w,onChange:A,items:{recent:"最近更新",name:"按名称",...v?{}:{score:"评分优先"}}}),v&&(0,o.jsx)(S,{icon:t.IconArchiveOutlineRegular,
"aria-pressed":m,onClick:()=>{f(!m),r("")},children:m?"返回文档":"已归档"})]}),d&&!m&&(0,o.jsxs)("div",{className:"ye-row ye-wrap",children:[v&&(0,o.jsx)(oa,{create:p}),(0,o.jsx)(t.Button,{variant:"\
primary",icon:(0,o.jsx)(t.IconPlusOutlineRegular,{size:16}),onClick:()=>p(a),children:v?"新建文档":"新建方案"})]})]}),(0,o.jsx)(T,{error:E}),_&&!O&&!E?(0,o.jsx)("div",{role:"status",className:"\
ye-note",children:"正在检索…"}):P.length?(0,o.jsx)(ra,{...e,rows:P}):(0,o.jsx)(pe,{icon:v?t.IconFolderOpenOutlineRegular:t.IconLightOutlineRegular,title:z||N?"没有匹配的结果":ne,description:z||
N?"换个搜索词，或清除筛选条件。":m?"归档文档可以随时恢复。":v?"从一份会议纪要、操作规程或实验记录开始。":"记录一个待解决的问题，引用资料，设计一次小试验。"}),
O?.more&&(0,o.jsx)("div",{className:"ye-note",children:"还有更多结果，请缩小搜索范围。"}),(0,o.jsxs)("div",{className:"ye-row ye-note ye-scope",children:[(0,o.jsx)(t.IconShieldOutlineRegular,
{size:14}),i.title," · ",le[i.access]," · ",P.length," ",v?"篇文档":"条方案"]})]})}var G=require("react"),Ue=require("@deepseek-ai/dsh-client-ui-primitives/client");var s=require("react/jsx-runtime"),Ke=require("react"),pa={code:{copyLabel:"复制",copiedLabel:"已复制"},footnotes:"脚注"};function qe({body:e}){if(!e)return(0,s.jsx)("div",{className:"ye-note",
children:"暂无正文"});let a=e.replaceAll("![","！[");return(0,s.jsx)("div",{className:"ye-markdown",onClickCapture:n=>{let r=n.target.closest?.("a")?.getAttribute("href");r&&!/^(https?:|#)/i.test(
r)&&(n.preventDefault(),n.stopPropagation())},children:(0,s.jsx)(Ue.MarkdownText,{labels:pa,text:a,omitHtml:!0})})}function ya(e){let a=document.createElement("a");a.download=e.title.replace(/[/\\?%*:|"<>]/g,
"_").slice(0,120)+".md",a.href=URL.createObjectURL(new Blob([e.body],{type:"text/markdown;charset=utf-8"})),a.click(),setTimeout(()=>URL.revokeObjectURL(a.href),4e3)}function ma({item:e,team:a,draft:n,
setDraft:r,focus:i,update:c}){let{run:p,busy:d,error:g}=K(),l=be(e.access)&&!e.archived,h=n.match(/(?:^|\s)@([\p{L}\p{N}_-]*)$/u),v=h?a.members.filter(f=>f.id!==a.me.id&&f.name.toLowerCase().startsWith(
h[1].toLowerCase())).slice(0,8):[],m=()=>p(async()=>{let f=n.trim();f&&(await D("comment",{id:e.id,body:f}),r(""),await c())});return(0,s.jsxs)("section",{className:"ye-thread",children:[(0,s.jsxs)("h\
3",{children:["讨论 ",(0,s.jsx)("span",{className:"ye-note",children:e.comments.length})]}),e.comments.map(f=>(0,s.jsxs)("div",{className:"ye-comment",children:[(0,s.jsxs)("div",{className:"ye-row",
children:[(0,s.jsx)($,{name:U(a,f.byId)}),(0,s.jsx)("strong",{children:U(a,f.byId)}),(0,s.jsx)("span",{className:"ye-note",children:Y(f.createdAt)})]}),(0,s.jsx)("p",{children:f.body})]},f.id)),!e.comments.
length&&(0,s.jsx)("p",{className:"ye-note",children:l?"输入 @ 提醒同事。":"还没有评论。"}),l&&(0,s.jsxs)("div",{className:"ye-composer",children:[(0,s.jsx)("textarea",{ref:i,rows:3,"aria-\
label":"添加评论",maxLength:5e3,disabled:d,value:n,placeholder:"添加评论，@ 提醒成员",onChange:f=>r(f.target.value),onKeyDown:f=>{f.key==="Enter"&&(f.ctrlKey||f.metaKey)&&!f.nativeEvent.isComposing&&
(f.preventDefault(),m())}}),v.length>0&&(0,s.jsx)("div",{className:"ye-row ye-wrap",children:v.map(f=>(0,s.jsxs)(S,{onClick:()=>{r(n.slice(0,n.lastIndexOf("@"))+"@"+f.name+" "),i.current?.focus()},children:[
"@",f.name]},f.id))}),(0,s.jsxs)("div",{className:"ye-between",children:[(0,s.jsx)(S,{label:"提及成员",onClick:()=>{r(n.trimEnd()+(n.trim()?" ":"")+"@"),i.current?.focus()},children:"@"}),(0,s.jsx)(
S,{variant:"primary",label:"发送评论",disabled:d||!n.trim(),icon:t.IconSendOutlineRegular,onClick:m,children:"发送"})]})]}),(0,s.jsx)(T,{error:g})]})}function Me(e){let{ids:a,byId:n}=e.sessions.
list.getSnapshot(),r=new Set(e.workspaces.list.getSnapshot().archivedSessionIds);return a.map(i=>n[i]).filter(i=>i&&!i.blank&&!i.parentId&&i.origin!=="subagent"&&!r.has(i.id))}function ua({item:e,ctx:a,
update:n,close:r}){let[i,c]=(0,G.useState)(""),{run:p,busy:d,error:g}=K(),l=v=>p(async()=>{await D("session.bind",{id:e.id,sessionId:v.id}),await n(),r()}),h=Me(a).filter(v=>v.displayTitle.toLowerCase().
includes(i.toLowerCase()));return(0,s.jsx)(ae,{title:"关联本机会话",close:r,busy:d,children:(0,s.jsxs)("div",{className:"ye-stack",children:[(0,s.jsx)("span",{className:"ye-note",children:"团队只会看\
到你在跟进。会话标题和内容仅在本机可见。"}),(0,s.jsx)(t.Input,{placeholder:"搜索本机会话","data-modal-autofocus":!0,value:i,onChange:v=>c(v.target.value)}),(0,s.jsx)(T,{error:g}),
(0,s.jsxs)("div",{className:"ye-choice-list",children:[h.map(v=>(0,s.jsxs)("button",{className:"ye-line",onClick:()=>l(v),disabled:d,children:[(0,s.jsxs)("span",{className:"ye-row",children:[(0,s.jsx)(
t.IconNewChatOutlineRegular,{size:16}),(0,s.jsx)("span",{children:v.displayTitle})]}),(0,s.jsx)("span",{className:"ye-note",children:Y(v.updatedAt)})]},v.id)),!h.length&&(0,s.jsx)("p",{className:"ye-n\
ote",children:i?"没有匹配的会话。":"暂无可关联的会话，先用 DSH 跟进这条任务。"})]})]})})}function va({team:e,ctx:a,item:n,nudge:r,update:i,ask:c}){let[p,d]=(0,G.useState)(!1),
[g,l]=(0,G.useState)(!1),h=n.bindings.find(b=>b.local),v=h?.sessionId&&Me(a).find(b=>b.id===h.sessionId),m=[...new Set(n.bindings.filter(b=>!b.local).map(b=>b.memberId))],f=be(n.access),N=()=>a.uiWorkspace.
openSession(v.id);return(0,s.jsxs)("div",{className:"ye-session-box ye-stack",children:[(0,s.jsxs)("div",{className:"ye-between",children:[(0,s.jsx)("h3",{children:"跟进会话"}),f&&(0,s.jsx)(S,{icon:t.IconLinkOutlineRegular,
onClick:()=>d(!0),children:h?"更换关联":"关联本机会话"})]}),h&&(0,s.jsxs)("div",{className:"ye-stack ye-session",children:[v?(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)("span",{className:"ye\
-row",children:[(0,s.jsx)(t.IconNewChatOutlineRegular,{size:16}),(0,s.jsx)("strong",{children:v.displayTitle})]}),(0,s.jsx)(t.Button,{variant:"primary",onClick:N,children:"继续本机会话"})]}):(0,s.jsx)(
"p",{className:"ye-note",children:"本机会话已归档或不可用，可重新关联。"}),(0,s.jsx)(S,{onClick:()=>l(!0),children:"解除关联"})]}),m.map(b=>(0,s.jsxs)("div",{className:"ye-betwee\
n",children:[(0,s.jsxs)("span",{className:"ye-row",children:[(0,s.jsx)($,{name:U(e,b)}),b===e.me.id?"我在另一台设备跟进":U(e,b)+" 正在跟进"]}),f&&b!==e.me.id&&(0,s.jsx)(S,{variant:"outlin\
e",onClick:()=>r(b),children:"催进度"})]},b)),n.details.assignee&&n.details.assignee!==e.me.id&&!m.includes(n.details.assignee)&&f&&e.members.some(b=>b.id===n.details.assignee)&&(0,s.jsx)(S,{variant:"\
outline",onClick:()=>r(n.details.assignee),children:"提醒负责人"}),!h&&f&&(0,s.jsx)(t.Button,{variant:"outline",onClick:c,icon:(0,s.jsx)(t.IconNewChatOutlineRegular,{size:16}),children:"用 DSH 跟进"}),
!n.bindings.length&&!f&&(0,s.jsx)("span",{className:"ye-note",children:"暂未关联会话"}),p&&(0,s.jsx)(ua,{item:n,ctx:a,update:i,close:()=>d(!1)}),g&&(0,s.jsx)(ye,{title:"解除本机关联？",description:"\
DSH 中的聊天记录会保留。",submit:"解除关联",close:()=>l(!1),act:async()=>{await D("session.unbind",{id:n.id}),await i()}})]})}function we({id:e,version:a,team:n,jump:r,fallback:i}){let c=n.
items.find(p=>p.id===e);return(0,s.jsxs)("button",{className:"ye-inline",onClick:()=>r(c||{id:e},a),children:[(0,s.jsx)(t.IconLinkOutlineRegular,{size:14}),c?.identifier," ",c?.title||i,a?" · v"+a:""]})}
function ha({item:e,team:a,editable:n,jump:r,update:i,create:c,setDialog:p}){let d=e.details,{run:g,busy:l,error:h}=K(),v=m=>g(async()=>{await D("issue.save",{id:e.id,version:e.version,status:m}),await i()});
return e.kind==="issue"?(0,s.jsxs)("section",{className:"ye-facts",children:[(0,s.jsxs)("div",{className:"ye-between",children:[(0,s.jsx)("span",{children:"状态"}),(0,s.jsx)(B,{label:"任务状态",
items:te,value:d.status,disabled:!n||l,onChange:v})]}),(0,s.jsxs)("div",{className:"ye-between",children:[(0,s.jsx)("span",{children:"负责人"}),(0,s.jsx)("strong",{children:U(a,d.assignee)})]}),(0,s.jsxs)(
"div",{className:"ye-between",children:[(0,s.jsx)("span",{children:"优先级"}),(0,s.jsx)("strong",{children:se[d.priority]})]}),(0,s.jsxs)("div",{className:"ye-between",children:[(0,s.jsx)("span",{children:"\
截止日期"}),(0,s.jsx)("strong",{children:d.due||"未设置"})]}),(0,s.jsx)(T,{error:h})]}):e.kind==="idea"?(0,s.jsxs)("section",{className:"ye-facts",children:[(0,s.jsxs)("div",{className:"ye-betw\
een",children:[(0,s.jsx)("span",{children:"阶段"}),(0,s.jsx)(he,{status:d.status})]}),(0,s.jsxs)("div",{className:"ye-between",children:[(0,s.jsx)("span",{children:"综合评分"}),(0,s.jsxs)("stron\
g",{children:[d.score," / 125"]})]}),(0,s.jsxs)("div",{className:"ye-note",children:["影响力 ",d.impact," × 把握程度 ",d.confidence," × 可行性 ",d.ease]}),d.issueId?(0,s.jsx)(we,{team:a,jump:r,
id:d.issueId,fallback:"查看关联任务"}):n&&d.status!=="dropped"&&(0,s.jsx)(t.Button,{variant:"primary",onClick:()=>p({type:"convert",item:e,libraryId:e.libraryId}),children:"转为项目任务"})]}):
null}function ga({item:e,team:a,jump:n,navigate:r}){let i=e.details,c=(d,g)=>(0,s.jsx)(we,{team:a,jump:n,id:d,fallback:g},d),p=a.items.filter(d=>d.kind==="issue"&&d.projectId===e.id);return e.kind==="\
issue"?(0,s.jsxs)("div",{className:"ye-stack",children:[i.ideaId&&(0,s.jsxs)("div",{className:"ye-references",children:[(0,s.jsx)("h3",{children:"来源方案"}),c(i.ideaId,"查看方案")]}),i.dependsOn?.
length>0&&(0,s.jsxs)("div",{className:"ye-references",children:[(0,s.jsx)("h3",{children:"前置任务"}),i.dependsOn.map(d=>c(d,"查看任务"))]})]}):e.kind==="project"?(0,s.jsxs)("div",{className:"\
ye-references",children:[(0,s.jsxs)("h3",{children:["项目任务 · ",p.length]}),p.map(d=>(0,s.jsxs)("div",{className:"ye-between",children:[c(d.id,"查看任务"),(0,s.jsx)(he,{status:d.status})]},
d.id))]}):e.kind==="idea"?(0,s.jsxs)(s.Fragment,{children:[[["hypothesis","改进假设"],["experiment","验证方法"],["criteria","验收标准"],["outcome","验证结果"]].filter(([d])=>i[d]).map(
([d,g])=>(0,s.jsxs)("section",{className:"ye-result",children:[(0,s.jsx)("h3",{children:g}),(0,s.jsx)(qe,{body:i[d]})]},d)),i.sources.length>0&&(0,s.jsxs)("section",{className:"ye-references",children:[
(0,s.jsx)("h3",{children:"引用文档"}),i.sources.map(d=>(0,Ke.createElement)(we,{...d,key:d.id,team:a,jump:n,fallback:"查看引用版本"}))]})]}):null}function ba({item:e,team:a,close:n,jump:r}){
return(0,s.jsx)(ae,{title:"版本历史",close:n,children:(0,s.jsx)("div",{className:"ye-choice-list",children:e.history.map((i,c)=>(0,s.jsxs)("button",{className:"ye-line",onClick:()=>{n(),r(e,c?i.version:
void 0,!0)},children:[(0,s.jsxs)("span",{className:"ye-row",children:[(0,s.jsxs)("strong",{children:["v",i.version]}),U(a,i.updatedBy),!c&&(0,s.jsx)(t.Tag,{tone:"success",children:"当前版本"})]}),
(0,s.jsx)("span",{className:"ye-note",children:Y(i.updatedAt)})]},i.version))})})}function He(e){let{ctx:a,team:n,refresh:r,jump:i,back:c,create:p,target:d,setDialog:g}=e,[l,h]=(0,G.useState)(),[v,m]=(0,G.useState)(),
[f,N]=(0,G.useState)(!1),[b,w]=(0,G.useState)(),[A,O]=(0,G.useState)(""),R=(0,G.useRef)(),E=(0,G.useRef)(0),C=async()=>{let X=++E.current;try{let Z=await D("get",{id:d.id,version:d.version});X===E.current&&
(h(Z),m())}catch(Z){X===E.current&&(m(Z),[401,403,404].includes(Z.status)&&h())}};(0,G.useEffect)(()=>(C(),()=>{E.current++}),[d,n]);let z=X=>{O(Z=>(Z.trimEnd()?Z.trimEnd()+`
`:"")+"@"+U(n,X)+" 请更新一下进度，有需要协助的地方吗？"),R.current?.focus()},L=()=>{let X={doc:"请概括要点，标出待验证的信息。",idea:"请评估方案，给出下一轮验证计划。",
issue:"请先用 teamspace_bind 把当前会话关联到此任务，再梳理下一步和阻碍。",project:"请整理未完成的任务和阻碍。"}[l.kind];a.uiWorkspace.startSession(void 0,{prompt:"\
请用 teamspace_read 读取团队空间中的 "+(l.identifier||l.id)+"。"+X,whenDraftExists:"append"})},_=(0,s.jsx)(S,{icon:t.IconChevronLeftOutlineRegular,onClick:c,children:"返回"});if(!l)return(0,s.jsxs)(
"div",{className:"ye-stack",children:[_,v?(0,s.jsx)(T,{error:v}):(0,s.jsx)("span",{role:"status",children:"正在读取…"})]});let P=l.kind==="doc",ne=l.kind==="idea",M=l.kind==="issue",H=d.version!==
void 0&&l.history[0]?.version!==d.version,J=de(l.access)&&!l.archived&&!H&&!(ne&&l.details.issueId),I=async()=>{await D("doc.restore",{id:l.id,version:l.history[0].version,restoreVersion:d.version}),await r(),
i(l,void 0,!0)},Q=async()=>{await D("archive",{id:l.id,version:l.version,archived:!l.archived}),await r(),c()};return(0,s.jsxs)("div",{className:"ye-stack",children:[(0,s.jsxs)("div",{className:"ye-be\
tween ye-wrap",children:[(0,s.jsxs)("div",{className:"ye-row",children:[_,(0,s.jsxs)("span",{className:"ye-note",children:[l.identifier||ce[l.kind]," · v",l.version]}),!!l.archived&&(0,s.jsx)(t.Tag,{
children:"已归档"})]}),(0,s.jsxs)("div",{className:"ye-row ye-wrap ye-tools",children:[P&&(0,s.jsx)(S,{icon:t.IconDownloadOutlineRegular,label:"导出 Markdown",onClick:()=>ya(l)}),P&&(0,s.jsx)(S,{
icon:t.IconClockOutlineRegular,onClick:()=>N(!0),children:"版本历史"}),P&&!H&&de(l.access)&&(0,s.jsx)(S,{icon:t.IconArchiveOutlineRegular,onClick:()=>w("archive"),children:l.archived?"移出归档":
"归档"}),!M&&!H&&!l.archived&&(0,s.jsx)(S,{icon:t.IconNewChatOutlineRegular,variant:"outline",onClick:L,children:"询问 DSH"}),J&&P&&(0,s.jsx)(S,{variant:"outline",icon:t.IconLightOutlineRegular,onClick:()=>p(
"idea",{seed:{sourceIds:[l.id]}}),children:"基于文档提方案"}),J&&(0,s.jsxs)(S,{icon:t.IconEditOutlineRegular,variant:"primary",onClick:()=>p(l.kind,{item:l}),children:["编辑",ce[l.kind]]})]})]}),
(0,s.jsx)(T,{error:v}),H&&(0,s.jsxs)("div",{className:"ye-panel ye-between",children:[(0,s.jsxs)("span",{children:["正在查看历史版本 v",l.version]}),(0,s.jsxs)("div",{className:"ye-row",children:[
(0,s.jsx)(S,{onClick:()=>i(l,void 0,!0),children:"查看最新版"}),!l.archived&&de(l.access)&&(0,s.jsx)(S,{variant:"outline",onClick:()=>w("restore"),children:"恢复此版本"})]})]}),(0,s.jsxs)("d\
iv",{className:"ye-detail",children:[(0,s.jsxs)("article",{className:"ye-article",children:[(0,s.jsx)("h2",{children:l.title}),(0,s.jsxs)("div",{className:"ye-note ye-row",children:[(0,s.jsx)($,{name:U(
n,l.updatedBy)}),U(n,l.updatedBy)," · ",Y(l.updatedAt)," 更新 · ",le[l.access]]}),(0,s.jsx)(qe,{body:l.body}),(0,s.jsx)(ga,{...e,item:l})]}),(0,s.jsxs)("aside",{children:[(0,s.jsx)(ha,{...e,item:l,
editable:J,update:C}),M&&(0,s.jsx)(va,{ctx:a,item:l,team:n,nudge:z,ask:L,update:C}),(0,s.jsx)(ma,{item:l,team:n,update:C,focus:R,draft:A,setDraft:O})]})]}),f&&(0,s.jsx)(ba,{item:l,team:n,jump:i,close:()=>N(
!1)}),b==="restore"&&(0,s.jsx)(ye,{title:"恢复这个版本？",description:"将复制所选内容生成一个新版本，保留全部历史。",submit:"确认恢复",close:()=>w(),act:I}),b==="archi\
ve"&&(0,s.jsx)(ye,{title:l.archived?"恢复这篇文档？":"将文档归档？",description:l.archived?"这篇文档会重新出现在文档列表中。":"归档后暂时不能编辑，仍可从已归档列表找回。",
submit:l.archived?"确认恢复":"确认归档",close:()=>w(),act:Q})]})}var We=`/* Consume DSH's semantic palette, control radii, frame inset and native dialog elevation. */
.ye-space,
.ye-dialog {
  --ye-text: var(--dsw-alias-label-primary);
  --ye-muted: var(--dsw-alias-label-secondary);
  --ye-faint: var(--dsw-alias-label-tertiary);
  --ye-line: var(--dsw-alias-border-l2);
  --ye-outline: var(--dsw-alias-border-l4);
  --ye-hover: var(--dsw-alias-interactive-bg-hover);
  --ye-shade: var(--dsw-alias-bg-module-platform);
  --ye-card: var(--dsw-alias-bg-layer-1);
  --ye-blue: var(--dsw-alias-state-business-primary);
  --ye-ok: var(--dsw-alias-state-success-primary);
  --ye-warn: var(--dsw-alias-state-warn-primary);
  --ye-red: var(--dsw-alias-state-error-primary);
  --ye-r: var(--dsw-radius-md);
  --ye-lg: var(--dsw-radius-lg);
  color: var(--ye-text);
  font-size: 14px;
  line-height: 1.6;
  min-width: 0;
  text-align: left;
}
.ye-space {
  background: var(--dsw-alias-bg-base);
  width: 100%;
  min-height: 0;
  height: 100%;
  overflow: auto;
  container-type: inline-size;
}
.ye-space *,
.ye-dialog * {
  box-sizing: border-box;
}
.ye-space h1,
.ye-space h2,
.ye-space h3,
.ye-dialog h3,
.ye-space p {
  margin: 0;
}
.ye-space h1 {
  font-size: 20px;
  font-weight: 500;
  line-height: 28px;
}
.ye-space h2 {
  font-size: 16px;
  font-weight: 500;
  line-height: 24px;
}
.ye-space h3,
.ye-dialog h3 {
  font-size: 14px;
  font-weight: 500;
  line-height: 22px;
}
.ye-space strong,
.ye-dialog strong {
  font-weight: 500;
}
.ye-space button,
.ye-dialog button {
  cursor: pointer;
}
.ye-space button:disabled,
.ye-dialog button:disabled {
  cursor: default;
}
.ye-space svg,
.ye-dialog svg {
  flex-shrink: 0;
}
.ye-space button:focus-visible,
.ye-dialog button:focus-visible {
  outline: 2px solid var(--ye-blue);
  outline-offset: 2px;
}
.ye-row,
.ye-between,
.ye-line,
.ye-head,
.ye-nav {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.ye-row > * {
  min-width: 0;
}
.ye-between,
.ye-head,
.ye-nav,
.ye-line {
  justify-content: space-between;
}
.ye-line {
  gap: 12px;
  min-height: 50px;
  padding: 9px 0;
  border-bottom: 1px solid var(--ye-line);
}
.ye-line:last-child {
  border-bottom: none;
}
.ye-grow {
  flex: 1;
  min-width: 0;
}
.ye-wrap {
  flex-wrap: wrap;
}
.ye-center {
  justify-content: center;
}
.ye-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}
.ye-note,
.ye-field small,
.ye-error {
  color: var(--ye-muted);
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  overflow-wrap: anywhere;
}
.ye-error {
  color: var(--ye-red);
}
.ye-warning {
  margin-block: 14px;
  flex-wrap: wrap;
}
.ye-panel {
  padding: 16px;
  border: 1px solid var(--ye-line);
  border-radius: var(--ye-lg);
}
.ye-pair,
.ye-host-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
.ye-host-fields {
  grid-template-columns: minmax(0, 1fr) 104px;
}
.ye-field {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 14px;
  line-height: 22px;
}
.ye-area,
.ye-select {
  display: block;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
  border: 0.5px solid var(--ye-outline);
  border-radius: var(--ye-r);
  color: inherit;
  background: var(--ye-card);
  font: inherit;
  outline: none;
}
.ye-area {
  width: 100%;
  padding: 9px 11px;
  resize: vertical;
  line-height: 1.65;
  min-height: 66px;
  user-select: text;
}
.ye-code {
  font-size: 12px;
  line-height: 18px;
  word-break: break-all;
  font-family: ui-monospace, monospace;
}
.ye-select {
  height: 32px;
  padding: 0 8px;
  cursor: pointer;
  text-overflow: ellipsis;
}
.ye-select:disabled {
  opacity: 0.7;
  cursor: default;
}
.ye-select:focus-visible,
.ye-area:focus {
  border-color: var(--ye-blue);
  box-shadow: 0 0 0 1px var(--ye-blue);
}
.ye-area::placeholder {
  color: var(--ye-faint);
}
.ye-welcome {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  padding: calc(40px + var(--dsh-frame-top-clearance, 0px)) 24px 56px;
}
.ye-onboard {
  width: min(416px, 100%);
  margin: auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.ye-mark,
.ye-empty-icon {
  display: grid;
  place-items: center;
  align-self: center;
  color: var(--ye-blue);
  width: 54px;
  height: 54px;
  border-radius: 18px;
  background: color-mix(in srgb, var(--ye-blue) 9%, transparent);
}
.ye-onboard h1,
.ye-onboard p {
  text-align: center;
}
.ye-onboard h1 {
  font-size: 23px;
  line-height: 32px;
  letter-spacing: 0.01em;
  margin-top: -3px;
}
.ye-onboard p {
  font-size: 14px;
  margin-top: -14px;
  color: var(--ye-muted);
  margin-bottom: 5px;
}
.ye-onboard > .ye-note {
  justify-content: center;
  text-align: center;
  margin-top: -6px;
}
.ye-onboard .ye-field > span:has(input),
.ye-onboard .ye-select {
  height: 36px;
}
.ye-onboard form > button {
  margin-top: 4px;
  height: 38px;
}
.ye-shell {
  width: 100%;
  min-height: 100%;
  max-width: 1520px;
  margin: 0 auto;
  padding: calc(28px + var(--dsh-frame-top-clearance, 0px)) clamp(22px, 3.5vw, 52px) 42px;
}
.ye-head {
  margin-bottom: 18px;
  gap: 16px;
}
.ye-head h1,
.ye-user > span:last-child {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.ye-state {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  font-size: 12px;
  line-height: 18px;
  color: var(--ye-muted);
}
.ye-dot {
  width: 7px;
  height: 7px;
  background: var(--ye-ok);
  border-radius: 50%;
  display: inline-block;
  flex: none;
}
.ye-dot.ye-off {
  background: var(--ye-red);
}
.ye-team-title {
  gap: 14px;
}
.ye-controls {
  flex: none;
  gap: 10px;
}
.ye-user {
  max-width: 130px;
  font-size: 13px;
  gap: 6px;
  margin-left: 4px;
}
.ye-avatar {
  background: color-mix(in srgb, var(--ye-blue) 10%, var(--ye-card));
  color: var(--ye-blue);
  font-size: 12px;
  display: inline-grid;
  place-items: center;
  flex: none;
  border-radius: 50%;
  height: 24px;
  width: 24px;
  font-weight: 500;
}
.ye-count {
  min-width: 17px;
  line-height: 17px;
  padding: 0 5px;
  background: var(--ye-blue);
  color: var(--dsw-alias-label-primary-foreground);
  border-radius: 10px;
  font-size: 11px;
}
.ye-nav {
  gap: 10px;
  border-bottom: 1px solid var(--ye-line);
  margin-bottom: 22px;
}
.ye-nav nav {
  display: flex;
  gap: 22px;
  flex: none;
}
.ye-nav nav button {
  display: inline-flex;
  background: transparent;
  align-items: center;
  gap: 7px;
  position: relative;
  white-space: nowrap;
  padding: 10px 1px 13px;
  color: var(--ye-muted);
  font: inherit;
  border: 0;
}
.ye-nav nav button:hover,
.ye-nav nav button[aria-current] {
  color: var(--ye-text);
}
.ye-nav nav button[aria-current] {
  font-weight: 500;
}
.ye-nav nav button[aria-current]::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  right: 0;
  height: 2px;
  background: currentColor;
  border-radius: 1px;
}
.ye-lib {
  gap: 3px;
  padding-bottom: 4px;
}
.ye-lib .ye-select {
  font-size: 13px;
  max-width: 196px;
  border-color: transparent;
  background: transparent;
}
.ye-lib .ye-select:hover {
  background: var(--ye-hover);
}
.ye-empty {
  min-height: 340px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 44px 18px;
  text-align: center;
}
.ye-empty p {
  color: var(--ye-muted);
  max-width: 430px;
  margin-bottom: 6px;
}
.ye-empty-icon {
  margin-bottom: 7px;
  color: var(--ye-muted);
  background: var(--ye-shade);
}
.ye-dialog[role='dialog'] {
  width: min(500px, 100%);
  max-height: 100%;
}
.ye-dialog.ye-wide[role='dialog'] {
  width: min(720px, 100%);
}
.ye-dialog .ye-dialog-scroll {
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.ye-dialog .ye-dialog-scroll h2 {
  font-size: 16px;
}
@container (max-width:720px) {
  .ye-nav {
    flex-wrap: wrap-reverse;
  }
  .ye-lib {
    padding-bottom: 0;
  }
  .ye-state,
  .ye-user > span:last-child {
    display: none;
  }
  .ye-nav nav {
    gap: 16px;
  }
  .ye-controls {
    gap: 5px;
  }
  .ye-team-title {
    max-width: 55%;
  }
}
@container (max-width:480px) {
  .ye-head {
    flex-wrap: wrap;
    gap: 10px;
  }
  .ye-team-title {
    max-width: 100%;
  }
  .ye-shell {
    padding-inline: 16px;
  }
  .ye-nav nav {
    gap: 12px;
  }
  .ye-nav nav button {
    font-size: 13px;
    gap: 4px;
  }
  .ye-nav nav button > svg {
    display: none;
  }
}
@media (max-width: 560px) {
  .ye-pair {
    grid-template-columns: 1fr;
  }
}
`;var _e=`.ye-filters .ye-select,
.ye-select.ye-compact {
  font-size: 13px;
  border-color: var(--ye-line);
}
.ye-filters .ye-select {
  max-width: 144px;
}
.ye-search {
  width: 230px;
  max-width: 100%;
}
.ye-project-picker .ye-select {
  font-weight: 500;
  max-width: min(320px, 65vw);
  font-size: 15px;
}
.ye-project-picker {
  flex-wrap: wrap;
}
.ye-list {
  width: 100%;
  overflow: hidden;
  border-top: 1px solid var(--ye-line);
}
.ye-list button,
.ye-inline,
.ye-choice-list button,
.ye-task {
  display: flex;
  align-items: center;
  font: inherit;
  border: 0;
  gap: 8px;
  background: transparent;
  color: inherit;
  padding: 0;
  text-align: left;
  min-width: 0;
  border-radius: var(--ye-r);
}
.ye-list .ye-doc-row {
  width: 100%;
  display: grid;
  align-items: center;
  gap: 14px;
  text-align: left;
  padding: 13px 10px;
  grid-template-columns: minmax(160px, 1fr) 90px 64px minmax(75px, 120px) 112px;
  font-size: 13px;
  color: var(--ye-muted);
  border-bottom: 1px solid var(--ye-line);
  border-radius: 0;
}
.ye-doc-row > span {
  min-width: 0;
}
.ye-doc-row > span:not(:first-child) > span:last-child,
.ye-flex-title > *,
.ye-assignee > span:last-child,
.ye-issue-line .ye-task-link > strong,
.ye-issue-line > span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ye-doc-row .ye-row > svg {
  color: var(--ye-muted);
}
.ye-doc-row > span:first-child {
  font-size: 14px;
  color: var(--ye-text);
  gap: 10px;
}
.ye-list .ye-table-head,
.ye-table-head > span:first-child {
  color: var(--ye-muted);
  font-size: 12px;
}
.ye-list .ye-table-head {
  padding-block: 9px;
}
.ye-flex-title {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.ye-doc-row .ye-avatar {
  height: 21px;
  width: 21px;
  font-size: 11px;
}
.ye-list button.ye-doc-row:hover,
.ye-list button.ye-notification:hover,
.ye-issue-line:hover,
.ye-choice-list button:hover {
  background: var(--ye-hover);
}
.ye-doc-row:focus-visible,
.ye-notification:focus-visible {
  outline-offset: -2px !important;
}
.ye-list .ye-notification {
  width: 100%;
  border-radius: 0;
  gap: 13px;
  border-bottom: 1px solid var(--ye-line);
  padding: 15px 12px;
}
.ye-notification .ye-grow > * {
  display: block;
  overflow-wrap: anywhere;
}
.ye-notification .ye-snippet {
  margin-top: 2px;
  white-space: pre-wrap;
}
.ye-notification > .ye-note {
  white-space: nowrap;
}
.ye-read {
  visibility: hidden;
}
.ye-new {
  background: var(--ye-blue);
}
.ye-scope {
  margin-top: 4px;
  font-size: 12px;
}
.ye-board {
  display: grid;
  grid-template-columns: repeat(5, minmax(174px, 1fr));
  gap: 10px;
  align-items: stretch;
  min-height: clamp(260px, calc(100vh - 290px), 1024px);
  overflow-x: auto;
  padding-bottom: 12px;
  scroll-snap-type: x proximity;
}
.ye-col {
  background: var(--ye-shade);
  border-radius: var(--ye-lg);
  padding: 10px 9px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-width: 0;
  scroll-snap-align: start;
}
.ye-col.ye-drag {
  box-shadow: inset 0 0 0 1.5px var(--ye-blue);
}
.ye-col-head {
  padding: 0 0 0 4px;
  min-height: 28px;
}
.ye-col-head h3 {
  font-size: 13px;
  gap: 7px;
}
.ye-col-head .ye-note {
  font-size: 12px;
}
.ye-col-head button {
  width: 25px;
  color: var(--ye-muted);
}
.ye-col .ye-dot {
  width: 9px;
  height: 9px;
  position: relative;
}
.ye-backlog .ye-dot {
  background: none;
  border: 1.5px dashed var(--ye-muted);
}
.ye-todo .ye-dot {
  background: none;
  border: 1.5px solid var(--ye-muted);
}
.ye-in_progress .ye-dot {
  background: linear-gradient(to right, transparent 50%, var(--ye-blue) 50%);
  border: 1.5px solid var(--ye-blue);
}
.ye-blocked .ye-dot {
  background: var(--ye-warn);
}
.ye-done .ye-dot {
  background: var(--ye-ok);
}
.ye-task {
  background: var(--ye-card);
  border: 1px solid var(--ye-line);
  padding: 12px;
  gap: 8px;
  align-items: stretch;
  flex-direction: column;
  box-shadow: 0 1px 2px color-mix(in srgb, var(--ye-text) 3%, transparent);
  word-break: break-word;
}
.ye-task[draggable='true'] {
  cursor: grab;
}
.ye-task[draggable='true']:active {
  cursor: grabbing;
}
.ye-task .ye-note,
.ye-task .ye-priority,
.ye-priority {
  font-size: 12px;
}
.ye-task strong {
  font-size: 14px;
  line-height: 21px;
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
}
.ye-task:hover {
  border-color: var(--ye-outline);
  box-shadow: 0 2px 5px color-mix(in srgb, var(--ye-text) 6%, transparent);
}
.ye-task .ye-avatar {
  height: 20px;
  width: 20px;
  font-size: 11px;
}
.ye-assignee {
  gap: 5px;
}
.ye-assignee + span {
  white-space: nowrap;
}
.ye-priority {
  display: inline-flex;
  align-items: center;
  color: var(--ye-muted);
  gap: 5px;
}
.ye-priority > span {
  display: inline-flex;
  align-items: flex-end;
  gap: 2px;
}
.ye-priority i {
  height: 3px;
  width: 2.5px;
  background: currentColor;
  border-radius: 1px;
}
.ye-priority i:nth-child(2) {
  height: 6px;
}
.ye-priority i:last-child {
  height: 9px;
}
.ye-low i:not(:first-child),
.ye-medium i:last-child {
  opacity: 0.2;
}
.ye-high {
  color: var(--dsw-alias-state-warn-label);
}
.ye-urgent,
.ye-late {
  color: var(--ye-red);
}
.ye-issue-line {
  display: grid;
  grid-template-columns: minmax(200px, 1fr) 68px 86px 100px 96px;
  gap: 10px;
  padding: 10px;
  align-items: center;
  font-size: 13px;
  border-bottom: 1px solid var(--ye-line);
}
.ye-issue-line .ye-task-link {
  font-size: 14px;
  gap: 13px;
  padding: 4px 0;
}
.ye-issue-line .ye-task-link .ye-note {
  white-space: nowrap;
}
@container (max-width:760px) {
  .ye-list .ye-doc-row {
    grid-template-columns: minmax(130px, 1fr) 76px 90px 108px;
    gap: 8px;
  }
  .ye-doc-row > span:nth-child(3) {
    display: none;
  }
  .ye-issue-line {
    grid-template-columns: minmax(150px, 1fr) 58px 70px 88px;
  }
  .ye-issue-line > span:nth-child(4) {
    display: none;
  }
}
@container (max-width:530px) {
  .ye-list .ye-doc-row {
    grid-template-columns: minmax(100px, 1fr) 72px;
  }
  .ye-doc-row > span:nth-child(n + 3),
  .ye-issue-line > span,
  .ye-notification > .ye-note {
    display: none;
  }
  .ye-issue-line {
    grid-template-columns: minmax(115px, 1fr) 88px;
  }
  .ye-search {
    width: 100%;
  }
}
`;var Ve=`.ye-detail {
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(270px, 30%, 350px);
  gap: clamp(24px, 3vw, 44px);
}
.ye-detail > aside {
  border-left: 1px solid var(--ye-line);
  padding-left: clamp(18px, 2vw, 30px);
  min-height: 400px;
  min-width: 0;
}
.ye-article {
  padding: 3px 0;
  min-width: 0;
  overflow-wrap: anywhere;
}
.ye-article > h2 {
  font-weight: 550;
  font-size: 24px;
  line-height: 1.4;
  margin-bottom: 10px;
  user-select: text;
}
.ye-article > .ye-note {
  margin-bottom: 24px;
}
.ye-markdown {
  user-select: text;
  max-width: 100%;
  overflow: auto;
  font-size: 15px;
  line-height: 1.75;
}
.ye-markdown p {
  margin-block: 0 12px;
}
.ye-markdown :is(h1, h2, h3) {
  font-weight: 550;
  line-height: 1.45;
  margin: 18px 0 10px;
}
.ye-markdown h1 {
  font-size: 20px;
}
.ye-markdown h2 {
  font-size: 18px;
}
.ye-markdown h3 {
  font-size: 16px;
}
.ye-markdown ul,
.ye-markdown ol {
  padding-inline-start: 22px;
}
.ye-markdown > :first-child > :first-child {
  margin-top: 0;
}
.ye-markdown a {
  color: var(--ye-blue);
}
.ye-result {
  padding-top: 14px;
}
.ye-result h3,
.ye-references h3 {
  color: var(--ye-muted);
  font-size: 13px;
  margin-bottom: 8px;
}
.ye-references {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  padding-top: 16px;
  border-top: 1px solid var(--ye-line);
}
.ye-references > .ye-between {
  width: 100%;
}
.ye-inline {
  color: var(--ye-blue);
  overflow-wrap: anywhere;
}
.ye-inline:hover {
  text-decoration: underline;
}
.ye-thread,
.ye-session-box,
.ye-facts {
  display: flex;
  flex-direction: column;
  gap: 13px;
  min-width: 0;
  overflow-wrap: anywhere;
}
.ye-thread h3,
.ye-session-box h3 {
  font-size: 14px;
}
.ye-facts,
.ye-session-box {
  padding-bottom: 20px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--ye-line);
}
.ye-facts .ye-between > span:first-child {
  color: var(--ye-muted);
}
.ye-facts .ye-between {
  font-size: 13px;
}
.ye-facts select {
  height: 28px;
}
.ye-session {
  gap: 5px;
}
.ye-session .ye-row {
  margin-bottom: 6px;
}
.ye-comment {
  padding-block: 3px;
  min-width: 0;
}
.ye-comment .ye-note {
  font-size: 12px;
  margin-left: auto;
  white-space: nowrap;
}
.ye-comment p {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  user-select: text;
  margin: 6px 0 0 32px;
}
.ye-composer {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px;
  border: 1px solid var(--ye-outline);
  border-radius: var(--ye-lg);
}
.ye-composer:focus-within {
  border-color: var(--ye-blue);
}
.ye-composer textarea {
  border: 0;
  resize: vertical;
  outline: none;
  background: none;
  font: inherit;
  color: inherit;
  padding: 1px 2px;
  min-height: 56px;
  user-select: text;
}
.ye-composer textarea::placeholder {
  color: var(--ye-faint);
}
.ye-dialog .ye-topfields {
  align-items: flex-start;
  gap: 14px;
}
.ye-topfields > label:first-child {
  flex: 1;
}
.ye-topfields > label:nth-child(2) {
  width: 128px;
}
.ye-footer {
  width: 100%;
  align-items: center;
}
.ye-footer button {
  flex: none;
}
.ye-three {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.ye-document {
  min-height: 210px;
  max-height: 52vh;
  line-height: 1.7;
}
.ye-comparison {
  max-height: 180px;
  overflow: auto;
  white-space: pre-wrap;
  user-select: text;
  overflow-wrap: anywhere;
}
.ye-choice {
  max-width: 100%;
  color: var(--ye-text);
}
.ye-choice > summary {
  cursor: pointer;
  font-weight: 500;
}
.ye-choice > div {
  margin-top: 8px;
  max-height: 142px;
  overflow-y: auto;
}
.ye-choice label {
  padding-block: 4px;
  overflow-wrap: anywhere;
}
.ye-choice-list button {
  border-bottom: 1px solid var(--ye-line);
  font-size: 14px;
  border-radius: 0;
  width: 100%;
  padding: 10px 6px;
}
.ye-choice-list .ye-row > span:last-child {
  overflow-wrap: anywhere;
}
.ye-choice-list .ye-note {
  white-space: nowrap;
}
@container (max-width:780px) {
  .ye-detail {
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
  }
  .ye-detail > aside {
    border-left: 0;
    border-top: 1px solid var(--ye-line);
    padding: 18px 0;
    min-height: 0;
  }
  .ye-article > h2 {
    font-size: 21px;
  }
  .ye-tools {
    gap: 4px;
  }
}
@media (max-width: 600px) {
  .ye-three {
    grid-template-columns: minmax(0, 1fr);
  }
  .ye-topfields {
    flex-wrap: wrap;
  }
  .ye-topfields > label:first-child {
    min-width: 140px;
  }
  .ye-footer {
    flex-wrap: wrap;
  }
}
`;var x=require("react/jsx-runtime"),ka=["slots","uiWorkspace","sessions","workspaces"],$e="yuanease-teamspace";function Na(e){e.slots.inject("sidebar.panellist",()=>e.slots.register({name:"sidebar.pane\
llist",id:$e,order:5,label:()=>"团队空间"},Ca)),e.slots.inject("main",()=>e.slots.register({name:"main",key:$e},()=>(0,x.jsx)(Ia,{ctx:e})))}function Ca({size:e}){let[a,n]=(0,F.useState)(0);return(0,F.useEffect)(
()=>{let r=new AbortController,i=async()=>{if(!(document.hidden||document.querySelector(".ye-space")))try{if(!(await D("status",{},r.signal)).connected)return n(0);let{unread:d}=await D("unread",{},r.
signal);n(d)}catch{n(0)}},c=d=>n(d.detail);i();let p=setInterval(i,15e3);return window.addEventListener("ye-unread",c),document.addEventListener("visibilitychange",i),()=>{r.abort(),clearInterval(p),window.
removeEventListener("ye-unread",c),document.removeEventListener("visibilitychange",i)}},[]),(0,x.jsxs)("span",{style:{position:"relative",display:"inline-flex"},children:[(0,x.jsx)(t.IconUsersOutlineRegular,
{size:e}),a>0&&(0,x.jsx)("span",{"aria-label":a+" 条未读",style:{position:"absolute",right:-2,top:-2,background:"var(--dsw-alias-state-business-primary)",width:6,height:6,borderRadius:"50%"}})]})}function Ia({
ctx:e}){let[a,n]=(0,F.useState)(),[r,i]=(0,F.useState)(),[c,p]=(0,F.useState)(),d=(0,F.useRef)(0),g=(0,F.useCallback)(async l=>{let h=++d.current;try{let v=l||await D("status");if(d.current!==h)return;
n(v);let m=v.connected?await D("overview"):null;if(d.current!==h)return;i(m),p(),window.dispatchEvent(new CustomEvent("ye-unread",{detail:m?.unread||0}))}catch(v){if(d.current!==h)return;p(v),(v.status===
401||v.status===403)&&i(null)}},[]);return(0,F.useEffect)(()=>{g();let l=()=>{document.hidden||g()},h=setInterval(l,6e3);return document.addEventListener("visibilitychange",l),()=>{d.current++,clearInterval(
h),document.removeEventListener("visibilitychange",l)}},[g]),(0,x.jsxs)("div",{className:"ye-space",children:[(0,x.jsx)("style",{children:We+_e+Ve}),c&&!r?(0,x.jsx)("div",{className:"ye-welcome",children:(0,x.jsxs)(
"div",{className:"ye-onboard",children:[(0,x.jsx)("h1",{children:"连接团队空间"}),a?.connected?(0,x.jsx)(fe,{status:a,error:c,onReady:g,refresh:()=>g()}):(0,x.jsxs)(x.Fragment,{children:[(0,x.jsx)(
T,{error:c}),(0,x.jsx)(t.Button,{onClick:()=>g(),children:"重试"})]})]})}):a&&!a.connected?(0,x.jsx)(Ie,{status:a,onReady:g}):r?(0,x.jsx)(za,{ctx:e,team:r,status:a,error:c,refresh:g},r.me.deviceId):
(0,x.jsx)("div",{className:"ye-empty",role:"status",children:"正在连接团队空间…"})]})}var Sa={doc:t.IconFolderOpenOutlineRegular,idea:t.IconLightOutlineRegular,issue:t.IconChecklistOutlineRegular,
inbox:t.IconSendOutlineRegular};function za({ctx:e,team:a,status:n,error:r,refresh:i}){let[c,p]=(0,F.useState)("doc"),[d,g]=(0,F.useState)(),[l,h]=(0,F.useState)(),[v,m]=(0,F.useState)(),[f,N]=(0,F.useState)(
""),[b,w]=(0,F.useState)(""),[A,O]=(0,F.useState)(""),[R,E]=(0,F.useState)([]),C=a.libraries.find(k=>k.id===d)||a.libraries[0],z=l?.kind||a.items.find(k=>k.id===l?.id)?.kind,L=z==="project"?"issue":z||
c,_=a.items.filter(k=>k.libraryId===C?.id),P=_.filter(k=>k.kind==="project"),ne=P.find(k=>k.id===f)||P[0],M=de(C?.access),H=()=>m(),J=(k,re,Qe=!1)=>{k.libraryId&&g(k.libraryId),k.projectId&&N(k.projectId),
Qe||E(Ge=>[...Ge,l]),h({id:k.id,kind:k.kind,libraryId:k.libraryId,version:re}),H()},I=()=>{R.at(-1)?.libraryId&&g(R.at(-1).libraryId),h(R.at(-1)),E(R.slice(0,-1))};function Q(k,re=C?.id){p(k),g(re),w(
""),E([]),h(),H()}let ee={ctx:e,team:a,status:n,lib:C,available:_,canWrite:M,projects:P,selected:ne,page:c,search:b,setSearch:w,setProject:N,setDialog:m,create:(k,re={})=>m({type:"editor",kind:k,libraryId:C?.
id,...re}),close:H,refresh:i,jump:J,navigate:Q,saved:async k=>{H(),await i(),k.kind==="project"?(N(k.id),Q("issue",k.libraryId)):l?.id===k.id?J(k,void 0,!0):(k.kind==="issue"&&N(k.projectId),v?.type===
"convert"?(p("issue"),w(""),g(k.libraryId),E([]),h({id:k.id,kind:k.kind,libraryId:k.libraryId})):J(k))},back:I};return(0,F.useEffect)(()=>{if(A){let k=setTimeout(()=>O(""),3500);return()=>clearTimeout(
k)}},[A]),(0,F.useEffect)(()=>{(l?.libraryId&&!a.libraries.some(k=>k.id===l.libraryId)||v?.libraryId&&!a.libraries.some(k=>k.id===v.libraryId))&&(Q("doc"),O("对该资料库的访问权已变更。"))},
[a]),(0,x.jsxs)("div",{className:"ye-shell",children:[(0,x.jsxs)("header",{className:"ye-head",children:[(0,x.jsxs)("div",{className:"ye-row ye-team-title",children:[(0,x.jsx)("h1",{title:a.team,children:a.
team}),(0,x.jsxs)("span",{className:"ye-state",title:n.host+":"+n.port,children:[(0,x.jsx)("span",{className:"ye-dot"+(r?" ye-off":"")}),r?"连接中断":n.hosting?"本机托管":"已连接"]})]}),(0,x.jsxs)(
"div",{className:"ye-row ye-controls",children:[(0,x.jsxs)(S,{label:"收件箱",icon:t.IconSendOutlineRegular,onClick:()=>Q("inbox"),"aria-pressed":c==="inbox"&&!l,children:["收件箱",a.unread>0&&(0,x.jsx)(
"span",{className:"ye-count",children:a.unread})]}),(0,x.jsxs)(S,{label:"成员与连接",variant:"outline",icon:t.IconUsersOutlineRegular,onClick:()=>m({type:"settings"}),children:[a.members.length,"\
 人"]}),(0,x.jsxs)("span",{className:"ye-row ye-user",title:"@"+a.me.name,children:[(0,x.jsx)($,{name:a.me.name}),(0,x.jsx)("span",{children:a.me.name})]})]})]}),(0,x.jsxs)("div",{className:"ye-nav",
children:[(0,x.jsx)("nav",{"aria-label":"团队功能",children:["doc","idea","issue"].map(k=>{let re=Sa[k];return(0,x.jsxs)("button",{type:"button","aria-current":L===k?"page":void 0,onClick:()=>Q(k),
children:[(0,x.jsx)(re,{size:17}),ke[k]]},k)})}),(0,x.jsxs)("div",{className:"ye-row ye-lib",children:[C&&(0,x.jsxs)(x.Fragment,{children:[(0,x.jsx)(B,{label:"当前资料库",items:oe(a.libraries),value:C.
id,onChange:k=>Q(c==="inbox"?"doc":c,k)}),C.access==="owner"?(0,x.jsx)(S,{icon:t.IconShareOutlineRegular,label:"管理资料库权限",onClick:()=>m({type:"library",lib:C,libraryId:C.id})}):(0,x.jsx)(
t.Tag,{children:{view:"查看",comment:"评论",edit:"编辑"}[C.access]})]}),(0,x.jsx)(S,{icon:t.IconPlusOutlineRegular,label:"新建资料库",onClick:()=>m({type:"library"})})]})]}),r&&(0,x.jsxs)("\
div",{className:"ye-row ye-warning",children:[(0,x.jsx)(T,{error:r}),(0,x.jsx)(S,{onClick:()=>i(),icon:t.IconRefreshOutlineRegular,children:"重试"}),(0,x.jsx)(S,{icon:t.IconSettingsOutlineRegular,onClick:()=>m(
{type:"settings",initial:"connection"}),children:"连接设置"})]}),A&&(0,x.jsx)("div",{role:"status",className:"ye-note",children:A}),l?(0,x.jsx)(He,{...ee,target:l},l.id+"-"+l.version):c==="inbox"?
(0,x.jsx)(Te,{...ee}):C?(0,x.jsx)(Pe,{...ee},c+C.id):(0,x.jsx)(pe,{icon:t.IconFolderOpenOutlineRegular,title:"还没有可用的资料库",description:"创建一个资料库，或请同事为你开放访问权限。",
children:(0,x.jsx)(t.Button,{variant:"primary",onClick:()=>m({type:"library"}),children:"新建资料库"})}),v?.type==="settings"&&(0,x.jsx)(Se,{...ee,onReady:i,initial:v.initial}),v?.type==="library"&&
(0,x.jsx)(Le,{...ee,initial:v.lib}),v?.type==="editor"&&(0,x.jsx)(Re,{...ee,...v}),v?.type==="convert"&&(0,x.jsx)(Ee,{...ee,...v})]})}
return module.exports; } });

window.__ModuleLoader__.load({ id: "dsh-teamspace", factory: (require) => { var module = {exports: {}}; var exports = module.exports;
var be=Object.defineProperty;var ea=Object.getOwnPropertyDescriptor;var aa=Object.getOwnPropertyNames;var ta=Object.prototype.hasOwnProperty;var ia=(e,a)=>{for(var n in a)be(e,n,{get:a[n],enumerable:!0})},na=(e,a,n,o)=>{if(a&&typeof a=="object"||typeof a=="function")for(let t of aa(a))!ta.call(e,t)&&t!==n&&be(e,t,{get:()=>a[t],enumerable:!(o=
ea(a,t))||o.enumerable});return e};var sa=e=>na(be({},"__esModule",{value:!0}),e);var ja={};ia(ja,{apply:()=>za,inject:()=>Sa});module.exports=sa(ja);var P=require("react");var ue=require("react"),i=require("@deepseek-ai/dsh-client-ui-primitives/client"),O=require("react/jsx-runtime");var le={none:"无权限",view:"可查看",comment:"可评论",edit:"可编辑",owner:"所有者"},ie={backlog:"待规划",todo:"待开始",in_progress:"进行中",blocked:"受阻",done:"已完成"},ve={
draft:"构思中",testing:"验证中",validated:"已验证",dropped:"已搁置",converted:"已转任务"},se={urgent:"紧急",high:"高",medium:"中",low:"低"},ce={doc:"文档",idea:"方案",project:"\
项目",issue:"任务"};var Ne={doc:"资料库",idea:"创新工坊",issue:"项目管理",inbox:"收件箱"},de=e=>e==="edit"||e==="owner",fe=e=>de(e)||e==="comment",q=(e,a)=>a?e.members.find(n=>n.id===a)?.name||"已离开成员":
"未指派",oe=e=>Object.fromEntries(e.map(a=>[a.id,a.name??a.title])),Z=e=>new Date(e).toLocaleString("zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",hour12:!1}),oa=e=>Object.entries(
e).map(([a,n])=>({value:a,label:n})),Ce=()=>{let e=new Date;return new Date(+e-e.getTimezoneOffset()*6e4).toISOString().slice(0,10)};async function z(e,a={},n){let o=await fetch(new URL("./api/teamspa\
ce",document.baseURI),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...a,op:e}),signal:n,cache:"no-store"}),t=await o.json().catch(()=>null);if(!o.ok||!t)throw Object.
assign(Error(t?.error||"无法连接本机插件，请重新打开 DSH"),{code:t?.code,status:o.status});return t}function K(){let[e,a]=(0,ue.useState)(!1),[n,o]=(0,ue.useState)(),t=(0,ue.useRef)(!1);
async function c(d){if(!t.current){t.current=!0,a(!0),o();try{return await d()}catch(p){o(p)}finally{t.current=!1,a(!1)}}}return{busy:e,error:n,setError:o,run:c}}function R({error:e}){return e?(0,O.jsx)(
"div",{className:"ye-error",role:"alert",children:e.message||String(e)}):null}function H({name:e,hint:a,children:n}){return(0,O.jsxs)("label",{className:"ye-field",children:[(0,O.jsx)("span",{children:e}),
n,a&&(0,O.jsx)("small",{children:a})]})}function F({label:e,items:a,value:n,onChange:o,className:t="",...c}){return(0,O.jsx)("select",{className:"ye-select "+t,"aria-label":e,value:n??"",onChange:d=>o(
d.target.value),...c,children:Object.entries(a).map(([d,p])=>(0,O.jsx)("option",{value:d,children:p},d))})}function ge({label:e,items:a,value:n,onChange:o,id:t}){return(0,O.jsx)(i.SegmentedControl,{label:e,
id:"ye-"+t,value:n,onChange:o,options:oa(a)})}function C({icon:e,label:a,children:n,...o}){return(0,O.jsx)(i.Button,{size:"sm","aria-label":a,title:a,icon:e&&(0,O.jsx)(e,{size:16}),...o,children:n})}function he({
status:e}){let a={in_progress:"info",testing:"info",done:"success",validated:"success",blocked:"danger",dropped:"warning",converted:"success"}[e]||"neutral";return(0,O.jsx)(i.Tag,{tone:a,children:ie[e]||
ve[e]||e})}function Q({name:e}){return(0,O.jsx)("span",{"aria-hidden":"true",className:"ye-avatar",children:[...e][0]?.toUpperCase()})}function pe({icon:e,title:a,description:n,children:o}){return(0,O.jsxs)(
"div",{className:"ye-empty",children:[(0,O.jsx)("div",{className:"ye-empty-icon",children:(0,O.jsx)(e,{size:26})}),(0,O.jsx)("h2",{children:a}),n&&(0,O.jsx)("p",{children:n}),o&&(0,O.jsx)("div",{className:"\
ye-row ye-center",children:o})]})}function ee({title:e,children:a,close:n,footer:o,wide:t=!1,busy:c=!1,tone:d}){return(0,O.jsx)(i.Modal,{open:!0,onClose:c?()=>{}:n,closeLabel:"关闭",title:e,tone:d,className:"\
ye-dialog"+(t?" ye-wide":""),contentClassName:"ye-dialog-scroll",footer:o,children:a})}function ye({title:e,description:a,submit:n,close:o,act:t}){let{busy:c,error:d,run:p}=K();return(0,O.jsx)(ee,{title:e,
close:o,busy:c,tone:"warning",footer:(0,O.jsxs)(O.Fragment,{children:[(0,O.jsx)(i.Button,{onClick:o,children:"取消"}),(0,O.jsx)(i.Button,{variant:"primary",disabled:c,onClick:()=>p(async()=>{await t(),
o()}),children:n})]}),children:(0,O.jsxs)("div",{className:"ye-stack",children:[(0,O.jsx)("div",{children:a}),(0,O.jsx)(R,{error:d})]})})}var _=require("react");var u=require("react/jsx-runtime");function Ie({status:e,host:a,setHost:n,port:o,setPort:t}){let c=e.addresses.map(d=>[d,d==="127.0.0.1"?d+" · 仅本机":d+" · 内网"]);return(0,u.jsxs)("div",{className:"\
ye-host-fields",children:[(0,u.jsx)(H,{name:"主机地址",children:e.connected&&!e.hosting?(0,u.jsx)(i.Input,{"aria-label":"主机地址",value:a,onChange:d=>n(d.target.value)}):(0,u.jsx)(F,{label:"主\
机地址",items:Object.fromEntries(c),value:a,onChange:n})}),(0,u.jsx)(H,{name:"端口",children:(0,u.jsx)(i.Input,{type:"number","aria-label":"端口",min:"1024",max:"65535",required:!0,value:o,onChange:d=>t(
d.target.value)})})]})}function Se({status:e,onReady:a}){let[n,o]=(0,_.useState)("create"),[t,c]=(0,_.useState)(e.addresses.find(L=>L!=="127.0.0.1")||"127.0.0.1"),[d,p]=(0,_.useState)(47821),[h,l]=(0,_.useState)(
""),[g,v]=(0,_.useState)(""),[m,f]=(0,_.useState)(""),[I,b]=(0,_.useState)(""),{busy:k,error:U,setError:E,run:B}=K(),j=n==="create",S=!j&&h.trim().endsWith("~D");return(0,u.jsx)("section",{className:"\
ye-welcome",children:(0,u.jsxs)("div",{className:"ye-onboard",children:[(0,u.jsx)("div",{className:"ye-mark",children:(0,u.jsx)(i.IconUsersOutlineRegular,{size:27})}),(0,u.jsx)("h1",{children:j?"创建团队空\
间":"配对团队空间"}),(0,u.jsx)("p",{children:j?"把文档、创新方案和项目留在团队内网。":"向管理员获取配对码，或从自己的设备中生成。"}),(0,u.jsx)(ge,{label:"\
连接方式",id:"join",value:n,onChange:L=>{o(L),E()},items:{create:"在本机创建",join:"配对已有空间"}}),(0,u.jsxs)("form",{onSubmit:L=>{L.preventDefault(),B(async()=>{let X=j?{host:t,port:Number(
d),team:g,name:m,label:I}:{invite:h,name:m,label:I};await a(await z(n,X))})},className:"ye-stack",children:[j?(0,u.jsx)(H,{name:"空间名称",children:(0,u.jsx)(i.Input,{"aria-label":"空间名称",placeholder:"\
例如，产品研发组",value:g,required:!0,maxLength:60,onChange:L=>v(L.target.value)})}):(0,u.jsx)(H,{name:"配对码",children:(0,u.jsx)("textarea",{"aria-label":"配对码",className:"ye-area ye\
-code",rows:3,required:!0,value:h,spellCheck:!1,onChange:L=>l(L.target.value),placeholder:"粘贴完整配对码"})}),(0,u.jsxs)("div",{className:"ye-pair",children:[!S&&(0,u.jsx)(H,{name:"成员名",
children:(0,u.jsx)(i.Input,{"aria-label":"成员名",placeholder:"同事用它 @ 你",value:m,required:!0,maxLength:32,onChange:L=>f(L.target.value)})}),(0,u.jsx)(H,{name:"设备名",children:(0,u.jsx)(
i.Input,{"aria-label":"设备名",value:I,placeholder:"例如，办公电脑",maxLength:50,onChange:L=>b(L.target.value)})})]}),j&&(0,u.jsx)(Ie,{status:e,host:t,setHost:c,port:d,setPort:p}),(0,u.jsx)(
R,{error:U}),(0,u.jsx)(i.Button,{type:"submit",variant:"primary",disabled:k,children:k?"正在连接…":j?"创建空间":S?"配对我的设备":"加入空间"})]}),(0,u.jsxs)("div",{className:"ye-not\
e ye-row",children:[(0,u.jsx)(i.IconShieldOutlineRegular,{size:15}),j?t==="127.0.0.1"?"仅本机可用，之后可切换内网地址。":"加密连接 · 其他成员连接时，请保持 DSH 运行。":
"仅使用来自可信成员的一次性配对码。"]})]})})}function xe({status:e,onReady:a,refresh:n,error:o}){let[t,c]=(0,_.useState)(e.hosting&&!e.addresses.includes(e.host)?e.addresses[0]:e.host),
[d,p]=(0,_.useState)(e.port),h=K(),[l,g]=(0,_.useState)(!1);return(0,u.jsxs)("div",{className:"ye-stack",children:[(0,u.jsx)(R,{error:o}),(0,u.jsx)(Ie,{status:e,host:t,setHost:c,port:d,setPort:p}),(0,u.jsx)(
"div",{className:"ye-note",children:e.hosting?"更换主机地址后，请通知成员更新连接。":"更换地址时会核验原主机证书。"}),(0,u.jsxs)("div",{className:"ye-row ye-wrap",children:[
n&&(0,u.jsx)(i.Button,{variant:"outline",onClick:n,icon:(0,u.jsx)(i.IconRefreshOutlineRegular,{size:15}),children:"重试"}),!e.hosting&&(0,u.jsx)(i.Button,{onClick:()=>g(!0),children:"解除配对"}),
(0,u.jsx)("span",{className:"ye-grow"}),(0,u.jsx)(i.Button,{variant:"primary",disabled:h.busy,onClick:()=>h.run(async()=>a(await z("relocate",{host:t,port:Number(d)}))),children:"更新连接"})]}),(0,u.jsx)(
R,{error:h.error}),l&&(0,u.jsx)(ye,{title:"解除这台设备的配对？",submit:"解除配对",close:()=>g(!1),description:o?"本机会话关联将被清除。若主机离线，请让管理员撤销本机的访问权。":
"本机关联会被清除。再次连接需要新的配对码。",act:async()=>a(await z("leave",{forget:!!o}))})]})}function ra({team:e,status:a,refresh:n}){let{run:o,error:t,busy:c}=K(),[d,p]=(0,_.useState)(),
[h,l]=(0,_.useState)(!1),g=(0,_.useRef)(),v=b=>o(async()=>{let k=await z("invite",{personal:b});p({...k,personal:b}),l(!1),await n()}),m=async()=>{try{await navigator.clipboard.writeText(d.invite),l(!0)}catch{
g.current?.select(),l(!1)}},f=b=>o(async()=>{await z("cancelInvite",{id:b}),d?.id===b&&p(),await n()}),I=d&&e.invites.some(b=>b.id===d.id);return(0,u.jsxs)("div",{className:"ye-stack",children:[a.host===
"127.0.0.1"&&(0,u.jsx)("div",{className:"ye-note",children:"当前仅本机可连接。跨电脑协作请先在「连接」选择内网地址。"}),(0,u.jsxs)("div",{className:"ye-row ye-wrap",children:[
e.me.role==="owner"&&(0,u.jsx)(i.Button,{variant:"primary",disabled:c,onClick:()=>v(!1),icon:(0,u.jsx)(i.IconUsersOutlineRegular,{size:16}),children:"邀请新成员"}),(0,u.jsx)(i.Button,{variant:"ou\
tline",disabled:c,onClick:()=>v(!0),children:"配对我的其他设备"})]}),I&&(0,u.jsxs)("div",{className:"ye-panel ye-stack",children:[(0,u.jsxs)("div",{className:"ye-between",children:[(0,u.jsx)("\
strong",{children:d.personal?"仅限本人使用":"新成员配对码"}),(0,u.jsx)(C,{variant:"outline",icon:h?i.IconCheckOutlineRegular:i.IconCopyOutlineRegular,onClick:m,children:h?"已复制":"复制配对\
码"})]}),(0,u.jsx)("textarea",{"aria-label":"一次性配对码",className:"ye-area ye-code",ref:g,spellCheck:!1,rows:3,value:d.invite,readOnly:!0,onClick:b=>b.currentTarget.select()}),(0,u.jsxs)("di\
v",{className:"ye-note",children:[d.personal?"持码者将以你的身份访问空间，请勿转发。":"请通过可信渠道发给一位成员。","10 分钟内有效，仅可用一次。"]})]}),(0,u.jsx)(
R,{error:t}),e.invites.length>0&&(0,u.jsxs)("div",{children:[(0,u.jsx)("h3",{children:"待使用的配对码"}),e.invites.map(b=>(0,u.jsxs)("div",{className:"ye-line",children:[(0,u.jsxs)("span",{children:[
b.asMember?"本人设备":"新成员"," · ",Z(b.expires)," 到期"]}),(0,u.jsx)(C,{label:"撤销配对码",disabled:c,onClick:()=>f(b.id),children:"撤销"})]},b.id))]})]})}function ze({team:e,status:a,
close:n,refresh:o,onReady:t,initial:c="invite"}){let[d,p]=(0,_.useState)(c),[h,l]=(0,_.useState)(),g=e.me.role==="owner",v=async()=>{await z(h.device?"revokeDevice":"revoke",h.device?{id:h.id}:{memberId:h.
id}),await o()};return(0,u.jsxs)(ee,{title:"成员与连接",close:n,children:[(0,u.jsxs)("div",{className:"ye-stack",children:[(0,u.jsx)(ge,{id:"manage",label:"管理空间",value:d,onChange:p,items:{
invite:"配对",members:"成员",devices:"设备",connection:"连接"}}),d==="invite"&&(0,u.jsx)(ra,{team:e,status:a,refresh:o}),d==="members"&&(0,u.jsx)("div",{children:e.members.map(m=>(0,u.jsxs)("d\
iv",{className:"ye-line",children:[(0,u.jsxs)("div",{className:"ye-row",children:[(0,u.jsx)(Q,{name:m.name}),"@",m.name,m.id===e.me.id&&"（我）"]}),m.role==="owner"?(0,u.jsx)(i.Tag,{tone:"info",children:"\
管理员"}):g?(0,u.jsx)(C,{onClick:()=>l(m),children:"移出团队"}):(0,u.jsx)(i.Tag,{children:"成员"})]},m.id))}),d==="devices"&&(0,u.jsx)("div",{children:e.devices.map(m=>(0,u.jsxs)("div",{className:"\
ye-line",children:[(0,u.jsxs)("div",{children:[(0,u.jsx)("strong",{children:m.label}),(0,u.jsxs)("div",{className:"ye-note",children:[q(e,m.memberId)," · ",Z(m.joined)," 加入"]})]}),m.id===e.me.deviceId?
(0,u.jsx)(i.Tag,{tone:"success",children:"本机"}):(0,u.jsx)(C,{onClick:()=>l({...m,device:!0}),children:"撤销设备"})]},m.id))}),d==="connection"&&(0,u.jsxs)(u.Fragment,{children:[(0,u.jsxs)("div",
{className:"ye-row",children:[(0,u.jsx)(i.IconDatabaseOutlineRegular,{size:16}),e.team,(0,u.jsx)(i.Tag,{tone:"success",children:a.hosting?"本机托管":"已加密连接"})]}),(0,u.jsx)(xe,{status:a,onReady:async m=>{
await t(m),n()}})]})]}),h&&(0,u.jsx)(ye,{title:h.device?"撤销「"+h.label+"」的访问权？":"将 @"+h.name+" 移出团队？",description:h.device?"该设备需重新配对，成员的其他设备仍可使用。":
"此成员的全部设备将失去访问权。已创建的内容会保留。",submit:h.device?"撤销":"移出团队",act:v,close:()=>l()})]})}var ne=require("react");var y=require("react/jsx-runtime"),De=Object.fromEntries(Object.entries(le).filter(([e])=>e!=="owner"));function we({busy:e,close:a,submit:n,form:o="ye-edit",error:t}){return(0,y.jsxs)("div",{className:"\
ye-between ye-footer",children:[(0,y.jsx)(R,{error:t}),(0,y.jsx)("span",{className:"ye-grow"}),(0,y.jsx)(i.Button,{disabled:e,onClick:a,children:"取消"}),(0,y.jsx)(i.Button,{variant:"primary",form:o,
type:"submit",disabled:e,children:e?"保存中…":n})]})}function Oe({team:e,initial:a,close:n,refresh:o,navigate:t}){let[c,d]=(0,ne.useState)(a?.title||""),[p,h]=(0,ne.useState)(a?.teamRole||"none"),
[l,g]=(0,ne.useState)(a?.grants||{}),{run:v,error:m,busy:f}=K(),I=e.members.filter(k=>k.id!==e.me.id);return(0,y.jsx)(ee,{title:a?"管理资料库权限":"新建资料库",busy:f,close:n,footer:(0,y.jsx)(
we,{busy:f,close:n,error:m,submit:a?"保存权限":"创建资料库"}),children:(0,y.jsxs)("form",{className:"ye-stack",id:"ye-edit",onSubmit:k=>{k.preventDefault(),v(async()=>{let U=Object.fromEntries(
I.filter(B=>l[B.id]).map(B=>[B.id,l[B.id]])),E=await z(a?"library.share":"library.create",{title:c,teamRole:p,grants:U,id:a?.id,version:a?.version});await o(),t("doc",E.id)})},children:[(0,y.jsx)(H,{name:"\
资料库名称",children:(0,y.jsx)(i.Input,{required:!0,"data-modal-autofocus":!0,maxLength:80,value:c,"aria-label":"资料库名称",onChange:k=>d(k.target.value),placeholder:"例如，产品设计资料"})}),
(0,y.jsx)(H,{name:"团队默认权限",hint:"文档、方案和项目共用这些权限。单独设置优先。",children:(0,y.jsx)(F,{label:"团队默认权限",items:{...De,none:"仅自己和指定成员"},
value:p,onChange:h})}),(0,y.jsxs)("div",{children:[(0,y.jsx)("h3",{children:"指定成员"}),(0,y.jsxs)("div",{className:"ye-line",children:[(0,y.jsxs)("span",{className:"ye-row",children:[(0,y.jsx)(Q,
{name:e.me.name}),e.me.name,"（我）"]}),(0,y.jsx)(i.Tag,{children:"所有者"})]}),I.map(k=>(0,y.jsxs)("div",{className:"ye-line",children:[(0,y.jsxs)("span",{className:"ye-row",children:[(0,y.jsx)(
Q,{name:k.name}),k.name]}),(0,y.jsx)(F,{label:k.name+" 的权限",items:{"":"跟随团队 · "+le[p],...De},value:l[k.id],onChange:U=>g({...l,[k.id]:U})})]},k.id))]})]})})}function Ee({rows:e,values:a,
change:n,label:o}){return e.length?(0,y.jsxs)("details",{className:"ye-choice",children:[(0,y.jsxs)("summary",{children:[o," · 已选 ",a.length," 项"]}),(0,y.jsx)("div",{children:e.map(t=>(0,y.jsxs)(
"label",{className:"ye-row",children:[(0,y.jsx)("input",{type:"checkbox",checked:a.includes(t.id),onChange:c=>n(c.target.checked?[...a,t.id]:a.filter(d=>d!==t.id))}),t.identifier&&(0,y.jsx)("span",{className:"\
ye-note",children:t.identifier}),(0,y.jsx)("span",{children:t.title})]},t.id))})]}):null}var la=["assignee","priority","due"];function je({team:e,form:a,update:n}){return(0,y.jsxs)("div",{className:"y\
e-three",children:[(0,y.jsx)(H,{name:"负责人",children:(0,y.jsx)(F,{label:"负责人",items:{"":"未指派",...oe(e.members)},value:a.assignee,onChange:o=>n("assignee",o)})}),(0,y.jsx)(H,{name:"优先级",
children:(0,y.jsx)(F,{label:"优先级",items:se,value:a.priority,onChange:o=>n("priority",o)})}),(0,y.jsx)(H,{name:"截止日期",children:(0,y.jsx)(i.Input,{type:"date","aria-label":"截止日期",value:a.
due,onChange:o=>n("due",o.target.value)})})]})}function Re({item:e,team:a,projects:n,selected:o,close:t,saved:c,create:d}){let{run:p,error:h,busy:l}=K(),[g,v]=(0,ne.useState)({projectId:o?.id,priority:"\
medium",assignee:"",due:""}),m=(I,b)=>v(k=>({...k,[I]:b})),f=I=>{I.preventDefault(),p(async()=>c(await z("idea.convert",{...g,id:e.id,version:e.version})))};return(0,y.jsx)(ee,{title:"转为项目任务",
close:t,busy:l,wide:!0,footer:n.length>0&&(0,y.jsx)(we,{busy:l,close:t,error:h,submit:"创建关联任务"}),children:(0,y.jsxs)("form",{id:"ye-edit",onSubmit:f,className:"ye-stack",children:[(0,y.jsx)(
"strong",{children:e.title}),n.length>0?(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(H,{name:"目标项目",children:(0,y.jsx)(F,{label:"目标项目",items:oe(n),value:g.projectId,onChange:I=>m("projec\
tId",I)})}),(0,y.jsx)(je,{team:a,form:g,update:m}),(0,y.jsx)("div",{className:"ye-note",children:"任务会保留验证记录，并链接回这条方案。"})]}):(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(
"span",{children:"请先在当前资料库中创建项目。"}),(0,y.jsx)(i.Button,{variant:"primary",onClick:()=>d("project",{thenConvert:e}),children:"新建项目"})]})]})})}function ca({form:e,update:a,
rows:n}){let o={1:"1",2:"2",3:"3",4:"4",5:"5"};return(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)("div",{className:"ye-pair",children:[["hypothesis","改进假设","你预计什么改变会带来改善？"],
["experiment","验证方法","对照方案、样本和步骤"],["criteria","验收标准","可观察或量化的目标"],["outcome","验证结果","实测数据、结论和下一步"]].map(([c,d,p])=>(0,y.jsx)(
H,{name:d,children:(0,y.jsx)("textarea",{"aria-label":d,className:"ye-area",rows:3,maxLength:3e4,required:c==="outcome"&&e.status==="validated",placeholder:p,value:e[c],onChange:h=>a(c,h.target.value)})},
c))}),(0,y.jsx)(Ee,{label:"引用文档",rows:n.filter(c=>c.kind==="doc"),values:e.sourceIds,change:c=>a("sourceIds",c)}),(0,y.jsx)("div",{className:"ye-three",children:[["impact","影响力"],["confi\
dence","把握程度"],["ease","可行性"]].map(([c,d])=>(0,y.jsx)(H,{name:d,children:(0,y.jsx)(F,{label:d,value:e[c],items:o,onChange:p=>a(c,Number(p))})},c))}),(0,y.jsxs)("span",{className:"ye-note",
children:["三项评分相乘，当前为 ",e.impact*e.confidence*e.ease," / 125 分。"]})]})}function Le(e,a,n,o){let t=e?.details??{};return{title:e?.title??"",body:e?.body??"",key:e?.identifier??"",
version:e?.version,status:t.status??(a==="idea"?"draft":"todo"),projectId:e?.projectId??o?.id,assignee:t.assignee??"",priority:t.priority??"medium",due:t.due??"",dependsOn:t.dependsOn??[],hypothesis:t.
hypothesis??"",experiment:t.experiment??"",criteria:t.criteria??"",outcome:t.outcome??"",sourceIds:t.sources?.map(c=>c.id)??[],impact:t.impact??3,confidence:t.confidence??3,ease:t.ease??3,...n}}function Be({
team:e,item:a,selected:n,lib:o,kind:t,seed:c,close:d,saved:p,available:h,thenConvert:l,setDialog:g,refresh:v}){let{run:m,error:f,busy:I,setError:b}=K(),[k,U]=(0,ne.useState)(()=>Le(a,t,c,n)),[E,B]=(0,ne.useState)(),
j=(0,ne.useRef)(),S=(N,Y)=>U(V=>({...V,[N]:Y})),D=t==="doc",L=t==="idea",X=t==="project",T=t==="issue",te=c?.source?.name||a?.details?.file?.name,M=L?"待解决的问题":D?te?"协作笔记":"正文":
X?"项目目标":"任务描述",W=()=>m(async()=>{let N=await z("get",{id:a.id});B(N),j.current?.scrollIntoView({block:"start"})}),J=N=>{N.preventDefault(),!E&&m(async()=>{let Y=D?[]:X?["key"]:T?["pro\
jectId","status","dependsOn",...la]:["status","sourceIds","hypothesis","experiment","criteria","outcome","impact","confidence","ease"],V={id:a?.id,version:k.version,title:k.title,body:k.body};!a&&D&&c?.
source&&(V.source=c.source),!a&&!T&&(V.libraryId=o.id);for(let w of Y)V[w]=k[w];let ae=await z(t+".save",V);l?(await v(),g({type:"convert",item:l,selected:ae,libraryId:l.libraryId})):await p(ae)})},me=(a?
"编辑":"新建")+ce[t];return(0,y.jsx)(ee,{title:me,close:d,busy:I,wide:!0,footer:f?.code==="conflict"?(0,y.jsxs)("div",{className:"ye-footer ye-between",children:[(0,y.jsx)(R,{error:f}),(0,y.jsx)(i.Button,
{onClick:W,variant:"outline",children:"对比最新版"})]}):(0,y.jsx)(we,{busy:I||!!E,close:d,error:f,submit:"保存"+ce[t]}),children:(0,y.jsxs)("form",{ref:j,id:"ye-edit",className:"ye-stack",onSubmit:J,
children:[E&&(0,y.jsxs)("section",{className:"ye-panel ye-stack",children:[(0,y.jsxs)("strong",{children:[q(e,E.updatedBy)," 在 ",Z(E.updatedAt)," 保存了 v",E.version]}),(0,y.jsxs)("div",{className:"\
ye-comparison",children:[E.title,`
`,E.body,!D&&(0,y.jsx)("div",{children:Object.entries(E.details).filter(([,N])=>N!==null&&N!=="").map(([N,Y])=>(0,y.jsxs)("div",{children:[N," · ",String(Y)]},N))})]}),(0,y.jsxs)("div",{className:"ye\
-row ye-wrap",children:[(0,y.jsx)(C,{onClick:()=>{U(Le(E,t,void 0,n)),B(),b()},children:"采用最新版"}),(0,y.jsx)(C,{variant:"outline",onClick:()=>{S("version",E.version),B(),b()},children:"保留我的草稿\
继续编辑"})]})]}),(0,y.jsxs)("div",{className:"ye-note",children:[o.title," ",T&&" / "+n?.title," ",a&&" · v"+k.version]}),te&&(0,y.jsxs)("div",{className:"ye-panel",children:["原件 · ",te,(0,y.jsx)(
"p",{className:"ye-note",children:"协作笔记可编辑，原件将保留。"})]}),(0,y.jsxs)("div",{className:"ye-row ye-topfields",children:[(0,y.jsx)(H,{name:"标题",children:(0,y.jsx)(i.Input,{"\
aria-label":"标题",placeholder:"输入"+ce[t]+"标题","data-modal-autofocus":!0,required:!0,maxLength:180,value:k.title,onChange:N=>S("title",N.target.value)})}),X&&(0,y.jsx)(H,{name:"项目代号",
children:(0,y.jsx)(i.Input,{"aria-label":"项目代号",placeholder:"例如 QC",required:!0,disabled:!!a,minLength:2,maxLength:10,value:k.key,onChange:N=>S("key",N.target.value.toUpperCase())})}),(L||
T)&&(0,y.jsx)(H,{name:"状态",children:(0,y.jsx)(F,{label:"状态",value:k.status,items:L?Object.fromEntries(Object.entries(ve).filter(([N])=>N!=="converted")):ie,onChange:N=>S("status",N)})})]}),(0,y.jsx)(
H,{name:M,children:(0,y.jsx)("textarea",{"aria-label":M,value:k.body,maxLength:5e5,className:"ye-area"+(D?" ye-document":""),rows:D?14:L?2:5,placeholder:D?"支持 Markdown，按 ⌘ / Ctrl + Enter 保存":
"补充背景、目标或约束…",onChange:N=>S("body",N.target.value),onKeyDown:N=>{(N.metaKey||N.ctrlKey)&&N.key==="Enter"&&(N.preventDefault(),N.currentTarget.form.requestSubmit())}})}),L&&(0,y.jsx)(
ca,{form:k,update:S,rows:h}),T&&(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(je,{team:e,form:k,update:S}),(0,y.jsx)(Ee,{rows:h.filter(N=>N.kind==="issue"&&N.projectId===k.projectId&&N.id!==a?.id),label:"\
前置任务",values:k.dependsOn,change:N=>S("dependsOn",N)})]})]})})}var Te=require("react");var A=require("react/jsx-runtime");async function Fe(e){let a=e.name.replace(/\.[^.]+$/,"").slice(0,180);if(/\.(pdf|docx|xlsx|pptx)$/i.test(e.name)){if(e.size>8*1024*1024)throw Error("原件不能超过 8 MB。");
let o=await new Promise((t,c)=>{let d=new FileReader;d.onerror=()=>c(Error("无法读取原件")),d.onload=()=>t(d.result.split(",")[1]),d.readAsDataURL(e)});return{title:a,source:{name:e.name,data:o}}}
if(e.size>2e6||!/\.(md|txt|markdown|csv)$/i.test(e.name))throw Error("请选择文本、PDF、DOCX、XLSX 或 PPTX 文件。");let n;try{n=new TextDecoder("utf-8",{fatal:!0}).decode(await e.arrayBuffer())}catch{
throw Error("请将文本保存为 UTF-8 编码再导入。")}if(n.length>5e5||n.includes("\0"))throw Error("请导入不超过 50 万字的 UTF-8 文本。");return{title:a,body:n}}function Ae({item:e}){
let{run:a,error:n,busy:o}=K(),[t,c]=(0,Te.useState)(),d=e.details.file,p=()=>a(async()=>{let{data:l}=await z("file.read",{id:e.id}),g=Uint8Array.from(atob(l),m=>m.charCodeAt(0)),v=document.createElement(
"a");v.href=URL.createObjectURL(new Blob([g],{type:"application/octet-stream"})),v.download=d.name,v.click(),setTimeout(()=>URL.revokeObjectURL(v.href),4e3)}),h=l=>a(async()=>{let g=await z("file.prev\
iew",{id:e.id,page:l});c({...g,page:l})});return(0,A.jsxs)(A.Fragment,{children:[(0,A.jsxs)("div",{className:"ye-original ye-panel ye-between ye-wrap",children:[(0,A.jsxs)("div",{className:"ye-row",children:[
(0,A.jsx)(i.IconFolderOpenOutlineRegular,{size:18}),(0,A.jsxs)("span",{children:[d.name," ",(0,A.jsxs)("span",{className:"ye-note",children:[" · ",Math.ceil(d.size/1024)," KB"]})]})]}),(0,A.jsxs)("di\
v",{className:"ye-row",children:[(0,A.jsx)(C,{disabled:o,onClick:()=>h(1),variant:"outline",children:o?"正在读取…":"预览原件"}),(0,A.jsx)(C,{disabled:o,onClick:p,icon:i.IconDownloadOutlineRegular,
children:"下载原件"})]}),(0,A.jsx)(R,{error:n})]}),t&&(0,A.jsxs)(ee,{title:d.name,wide:!0,close:()=>c(),footer:(0,A.jsxs)("div",{className:"ye-footer ye-between",children:[(0,A.jsx)(C,{disabled:o||
t.page===1,icon:i.IconChevronLeftOutlineRegular,onClick:()=>h(t.page-1),children:"上一页"}),(0,A.jsxs)("span",{children:[t.page," / ",t.pages]}),(0,A.jsx)(C,{disabled:o||t.page>=t.pages,icon:i.IconChevronRightOutlineRegular,
onClick:()=>h(t.page+1),children:"下一页"})]}),children:[(0,A.jsx)(R,{error:n}),(0,A.jsx)("div",{className:"ye-preview",children:t.images.map((l,g)=>(0,A.jsx)("img",{alt:l.name,src:"data:image/png;\
base64,"+l.png},g))},t.page)]})]})}var $=require("react");var r=require("react/jsx-runtime");function Pe({team:e,jump:a,refresh:n,navigate:o}){let[t,c]=(0,$.useState)(!1),{error:d,run:p}=K(),h=e.notifications.filter(g=>!t||!g.readAt),l=g=>p(async()=>{let v=await z(
"get",{id:g.itemId});g.readAt||await z("read",{id:g.id}),await n(),a(v)});return(0,r.jsxs)("section",{className:"ye-stack",children:[(0,r.jsxs)("div",{className:"ye-between",children:[(0,r.jsxs)("h2",
{children:["收件箱 · ",e.unread," 条未读"]}),(0,r.jsxs)("label",{className:"ye-row ye-note",children:[(0,r.jsx)("input",{type:"checkbox",checked:t,onChange:g=>c(g.target.checked)}),"只看未读"]})]}),
(0,r.jsx)(R,{error:d}),h.length?(0,r.jsx)("div",{className:"ye-list",children:h.map(g=>(0,r.jsxs)("button",{className:"ye-notification",onClick:()=>l(g),children:[(0,r.jsx)("span",{className:"ye-dot "+
(g.readAt?"ye-read":"ye-new")}),(0,r.jsx)(Q,{name:q(e,g.byId)}),(0,r.jsxs)("span",{className:"ye-grow",children:[(0,r.jsxs)("span",{className:"ye-note",children:[q(e,g.byId)," ",g.kind==="assignment"?
"将任务指派给你":"提到了你"," · ",g.identifier," ",g.title]}),(0,r.jsx)("span",{className:"ye-snippet",children:g.body||g.title})]}),(0,r.jsx)("span",{className:"ye-note",children:Z(g.createdAt)}),
(0,r.jsx)(i.IconChevronRightOutlineRegular,{size:16})]},g.id))}):(0,r.jsx)(pe,{icon:i.IconSendOutlineRegular,title:t?"未读消息已处理完":"暂无消息",description:"同事 @ 你或指派任务后，消息会出现在这里。"})]})}
function Ue({page:e,search:a,setSearch:n}){let o={doc:"搜索标题或正文",idea:"搜索方案和验证结果",issue:"搜索任务或编号"}[e];return(0,r.jsx)(i.Input,{className:"ye-search",type:"\
search",icon:(0,r.jsx)(i.IconSearchOutlineRegular,{size:16}),"aria-label":o,placeholder:o,value:a,onChange:t=>n(t.target.value),maxLength:200})}function da({create:e}){let a=(0,$.useRef)(),{error:n,run:o}=K();
return(0,r.jsxs)(r.Fragment,{children:[n&&(0,r.jsx)(R,{error:n}),(0,r.jsx)("input",{hidden:!0,ref:a,type:"file",accept:".md,.markdown,.txt,.csv,.pdf,.docx,.xlsx,.pptx",onChange:c=>{let d=c.target.files?.[0];
c.target.value="",d&&o(async()=>{e("doc",{seed:await Fe(d)})})}}),(0,r.jsx)(i.Button,{variant:"outline",icon:(0,r.jsx)(i.IconUploadOutlineRegular,{size:16}),onClick:()=>a.current?.click(),children:"导入\
文件"})]})}function pa({team:e,rows:a,jump:n,page:o}){return(0,r.jsxs)("div",{className:"ye-list",children:[(0,r.jsxs)("div",{className:"ye-doc-row ye-table-head",children:[(0,r.jsx)("span",{children:o===
"doc"?"文档名称":"方案名称"}),(0,r.jsx)("span",{children:o==="doc"?"版本":"阶段"}),(0,r.jsx)("span",{children:o==="doc"?"评论":"评分"}),(0,r.jsx)("span",{children:"更新人"}),(0,r.jsx)(
"span",{children:"最近更新"})]}),a.map(t=>(0,r.jsxs)("button",{className:"ye-doc-row",onClick:()=>n(t),children:[(0,r.jsxs)("span",{className:"ye-row",children:[o==="doc"?(0,r.jsx)(i.IconFolderOpenOutlineRegular,
{size:17}):(0,r.jsx)(i.IconLightOutlineRegular,{size:17}),(0,r.jsxs)("span",{className:"ye-flex-title",children:[(0,r.jsx)("strong",{children:t.title}),t.excerpt&&(0,r.jsx)("span",{className:"ye-note",
children:t.excerpt})]})]}),(0,r.jsx)("span",{children:o==="doc"?"v"+t.version:(0,r.jsx)(he,{status:t.status})}),(0,r.jsx)("span",{children:o==="doc"?t.commentCount:t.score}),(0,r.jsxs)("span",{className:"\
ye-row",children:[(0,r.jsx)(Q,{name:q(e,t.updatedBy)}),(0,r.jsx)("span",{children:q(e,t.updatedBy)})]}),(0,r.jsx)("span",{children:Z(t.updatedAt)})]},t.id))]})}function qe({value:e}){return(0,r.jsxs)(
"span",{className:"ye-priority ye-"+e,title:se[e]+"优先级",children:[(0,r.jsxs)("span",{"aria-hidden":"true",children:[(0,r.jsx)("i",{}),(0,r.jsx)("i",{}),(0,r.jsx)("i",{})]}),se[e]]})}function Me({
row:e}){return e.due?(0,r.jsxs)("span",{className:e.status!=="done"&&e.due<Ce()?"ye-late":"",children:[e.due.slice(5)," 到期"]}):null}function ya({team:e,row:a,jump:n,canWrite:o}){let t=q(e,a.assignee);
return(0,r.jsxs)("button",{className:"ye-task",onClick:()=>n(a),draggable:o,onDragStart:c=>{c.dataTransfer.effectAllowed="move",c.dataTransfer.setData("application/x-teamspace-issue",a.id)},children:[
(0,r.jsxs)("span",{className:"ye-between ye-note",children:[(0,r.jsx)("span",{children:a.identifier}),(0,r.jsx)(qe,{value:a.priority})]}),(0,r.jsx)("strong",{children:a.title}),(0,r.jsxs)("span",{className:"\
ye-between ye-note",children:[(0,r.jsxs)("span",{className:"ye-row ye-assignee",children:[a.assignee&&(0,r.jsx)(Q,{name:t}),(0,r.jsx)("span",{children:t})]}),(0,r.jsx)(Me,{row:a})]})]})}function ma({rows:e,
team:a,jump:n,create:o,canWrite:t,refresh:c,mode:d}){let[p,h]=(0,$.useState)(""),{error:l,run:g}=K(),v=(m,f)=>g(async()=>{!m||m.status===f||!t||(await z("issue.save",{id:m.id,version:m.version,status:f}),
await c())});return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)(R,{error:l}),d==="board"?(0,r.jsx)("div",{className:"ye-board","aria-label":"项目看板",children:Object.entries(ie).map(([m,f])=>{let I=e.
filter(b=>b.status===m);return(0,r.jsxs)("section",{"aria-label":f,className:"ye-col ye-"+m+(p===m?" ye-drag":""),onDragOver:b=>{t&&b.dataTransfer.types.includes("application/x-teamspace-issue")&&(b.preventDefault(),
h(m))},onDragLeave:b=>{b.currentTarget.contains(b.relatedTarget)||h("")},onDrop:b=>{b.preventDefault(),h(""),v(e.find(k=>k.id===b.dataTransfer.getData("application/x-teamspace-issue")),m)},children:[(0,r.jsxs)(
"div",{className:"ye-between ye-col-head",children:[(0,r.jsxs)("h3",{className:"ye-row",children:[(0,r.jsx)("span",{className:"ye-dot"}),f,(0,r.jsx)("span",{className:"ye-note",children:I.length})]}),
t&&(0,r.jsx)(C,{icon:i.IconPlusOutlineRegular,label:"在"+f+"中添加任务",onClick:()=>o("issue",{seed:{status:m}})})]}),I.map(b=>(0,r.jsx)(ya,{team:a,row:b,jump:n,canWrite:t},b.id))]},m)})}):(0,r.jsx)(
"div",{className:"ye-list",children:e.map(m=>(0,r.jsxs)("div",{className:"ye-issue-line",children:[(0,r.jsxs)("button",{className:"ye-task-link",onClick:()=>n(m),children:[(0,r.jsx)("span",{className:"\
ye-note",children:m.identifier}),(0,r.jsx)("strong",{children:m.title})]}),(0,r.jsx)(qe,{value:m.priority}),(0,r.jsx)("span",{children:q(a,m.assignee)}),(0,r.jsx)("span",{children:(0,r.jsx)(Me,{row:m})}),
(0,r.jsx)(F,{label:m.identifier+" 状态",className:"ye-compact",items:ie,disabled:!t,value:m.status,onChange:f=>v(m,f)})]},m.id))})]})}function ua(e){let{team:a,canWrite:n,rows:o,projects:t,selected:c,
create:d,setProject:p,search:h,setSearch:l,jump:g}=e,[v,m]=(0,$.useState)("board"),[f,I]=(0,$.useState)(""),[b,k]=(0,$.useState)(""),[U,E]=(0,$.useState)(""),B=o.filter(D=>(!f||f===D.assignee)&&(!b||b===
D.priority)&&(!U||U===D.status)),j=o.filter(D=>D.status==="done").length,S=(0,r.jsx)(i.Button,{variant:c?"outline":"primary",icon:(0,r.jsx)(i.IconPlusOutlineRegular,{size:16}),onClick:()=>d("project"),
children:"新建项目"});return c?(0,r.jsxs)("div",{className:"ye-stack",children:[(0,r.jsxs)("div",{className:"ye-between ye-wrap",children:[(0,r.jsxs)("div",{className:"ye-row ye-project-picker",children:[
(0,r.jsx)(F,{label:"当前项目",value:c.id,items:oe(t),onChange:D=>{p(D),l("")}}),(0,r.jsx)(C,{label:"项目详情",onClick:()=>g(c),icon:i.IconChevronRightOutlineRegular}),(0,r.jsxs)("span",{className:"\
ye-note",children:[j," / ",o.length," 已完成"]})]}),(0,r.jsxs)("div",{className:"ye-row",children:[n&&S,n&&(0,r.jsx)(i.Button,{variant:"primary",icon:(0,r.jsx)(i.IconPlusOutlineRegular,{size:16}),onClick:()=>d(
"issue"),children:"新建任务"})]})]}),(0,r.jsxs)("div",{className:"ye-between ye-wrap",children:[(0,r.jsxs)("div",{className:"ye-row ye-wrap ye-filters",children:[(0,r.jsx)(Ue,{...e}),(0,r.jsx)(F,{
label:"筛选负责人",value:f,items:{"":"所有负责人",[a.me.id]:"指派给我",...oe(a.members.filter(D=>D.id!==a.me.id))},onChange:I}),(0,r.jsx)(F,{label:"筛选优先级",value:b,items:{"":"全部\
优先级",...se},onChange:k}),v==="list"&&(0,r.jsx)(F,{label:"筛选状态",value:U,items:{"":"所有状态",...ie},onChange:E})]}),(0,r.jsx)(ge,{label:"项目视图",id:"project",value:v,onChange:D=>{
m(D),E("")},items:{board:"看板",list:"列表"}})]}),B.length||!o.length&&!h&&v==="board"?(0,r.jsx)(ma,{...e,rows:B,mode:v}):(0,r.jsx)(pe,{icon:i.IconChecklistOutlineRegular,title:"没有匹配的任务",
description:"更换搜索词或清除筛选条件。"})]}):(0,r.jsx)(pe,{icon:i.IconChecklistOutlineRegular,title:"还没有项目",description:"为一组任务创建项目，指派负责人并跟进进度。",
children:n&&S})}function He(e){let{page:a,search:n,setSearch:o,lib:t,team:c,create:d,canWrite:p,selected:h,available:l,ctx:g}=e,v=a==="doc",[m,f]=(0,$.useState)(!1),[I,b]=(0,$.useState)(""),[k,U]=(0,$.useState)(
"recent"),[E,B]=(0,$.useState)(),[j,S]=(0,$.useState)(),D=n.trim(),L=a==="issue"?h?.id:void 0,X=!!(D||m||c.more);(0,$.useEffect)(()=>{if(!X){B(),S();return}let M=new AbortController,W=setTimeout(async()=>{
try{let J=await z("search",{kind:a,libraryId:t.id,query:D,archived:m,projectId:L,limit:1e3},M.signal);M.signal.aborted||(B(J),S())}catch(J){M.signal.aborted||(S(J),B())}},200);return()=>{clearTimeout(
W),M.abort()}},[c,D,m,a,t.id,L,X]);let T=(X?E?.items||[]:l).filter(M=>M.kind===a&&(!L||M.projectId===L)&&(!I||I===M.status));if(k==="score"&&T.sort((M,W)=>W.score-M.score),k==="name"&&T.sort((M,W)=>M.
title.localeCompare(W.title,"zh-CN")),a==="issue")return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)(R,{error:j}),(0,r.jsx)(ua,{...e,rows:T})]});let te=m?"没有归档文档":v?"还没有文档":"还没有创新方\
案";return(0,r.jsxs)("div",{className:"ye-stack",children:[(0,r.jsxs)("div",{className:"ye-between ye-wrap",children:[(0,r.jsxs)("div",{className:"ye-row ye-wrap ye-filters",children:[(0,r.jsx)(Ue,{...e}),
!v&&(0,r.jsx)(F,{label:"阶段筛选",value:I,onChange:b,items:{"":"全部阶段",...ve}}),(0,r.jsx)(F,{label:"排序",value:k,onChange:U,items:{recent:"最近更新",name:"按名称",...v?{}:{score:"\
评分优先"}}}),v&&(0,r.jsx)(C,{icon:i.IconArchiveOutlineRegular,"aria-pressed":m,onClick:()=>{f(!m),o("")},children:m?"返回文档":"已归档"})]}),p&&!m&&(0,r.jsxs)("div",{className:"ye-row ye-w\
rap",children:[v&&(0,r.jsx)(da,{create:d}),(0,r.jsx)(i.Button,{variant:"primary",icon:(0,r.jsx)(i.IconPlusOutlineRegular,{size:16}),onClick:()=>d(a),children:v?"新建文档":"新建方案"})]})]}),(0,r.jsx)(
R,{error:j}),X&&!E&&!j?(0,r.jsx)("div",{role:"status",className:"ye-note",children:"正在检索…"}):T.length?(0,r.jsx)(pa,{...e,rows:T}):(0,r.jsx)(pe,{icon:v?i.IconFolderOpenOutlineRegular:i.IconLightOutlineRegular,
title:D||I?"没有匹配的结果":te,description:D||I?"换个搜索词，或清除筛选条件。":m?"归档文档可以随时恢复。":v?"从一份会议纪要、操作规程或实验记录开始。":
"记录一个待解决的问题，引用资料，设计一次小试验。"}),E?.more&&(0,r.jsx)("div",{className:"ye-note",children:"还有更多结果，请缩小搜索范围。"}),(0,r.jsxs)("div",{
className:"ye-row ye-note ye-scope",children:[(0,r.jsx)(i.IconShieldOutlineRegular,{size:14}),t.title," · ",le[t.access]," · ",T.length," ",v?"篇文档":"条方案"]})]})}var G=require("react");var Ke=require("@deepseek-ai/dsh-client-ui-primitives/client");var s=require("react/jsx-runtime"),$e=require("react"),va={code:{copyLabel:"复制",copiedLabel:"已复制"},footnotes:"脚注"};function We({body:e}){if(!e)return(0,s.jsx)("div",{className:"ye-note",
children:"暂无正文"});let a=e.replaceAll("![","！[");return(0,s.jsx)("div",{className:"ye-markdown",onClickCapture:n=>{let o=n.target.closest?.("a")?.getAttribute("href");o&&!/^(https?:|#)/i.test(
o)&&(n.preventDefault(),n.stopPropagation())},children:(0,s.jsx)(Ke.MarkdownText,{labels:va,text:a,omitHtml:!0})})}function ga(e){let a=document.createElement("a");a.download=e.title.replace(/[/\\?%*:|"<>]/g,
"_").slice(0,120)+".md",a.href=URL.createObjectURL(new Blob([e.body],{type:"text/markdown;charset=utf-8"})),a.click(),setTimeout(()=>URL.revokeObjectURL(a.href),4e3)}function ha({item:e,team:a,draft:n,
setDraft:o,focus:t,update:c}){let{run:d,busy:p,error:h}=K(),l=fe(e.access)&&!e.archived,g=n.match(/(?:^|\s)@([\p{L}\p{N}_-]*)$/u),v=g?a.members.filter(f=>f.id!==a.me.id&&f.name.toLowerCase().startsWith(
g[1].toLowerCase())).slice(0,8):[],m=()=>d(async()=>{let f=n.trim();f&&(await z("comment",{id:e.id,body:f}),o(""),await c())});return(0,s.jsxs)("section",{className:"ye-thread",children:[(0,s.jsxs)("h\
3",{children:["讨论 ",(0,s.jsx)("span",{className:"ye-note",children:e.comments.length})]}),e.comments.map(f=>(0,s.jsxs)("div",{className:"ye-comment",children:[(0,s.jsxs)("div",{className:"ye-row",
children:[(0,s.jsx)(Q,{name:q(a,f.byId)}),(0,s.jsx)("strong",{children:q(a,f.byId)}),(0,s.jsx)("span",{className:"ye-note",children:Z(f.createdAt)})]}),(0,s.jsx)("p",{children:f.body})]},f.id)),!e.comments.
length&&(0,s.jsx)("p",{className:"ye-note",children:l?"输入 @ 提醒同事。":"还没有评论。"}),l&&(0,s.jsxs)("div",{className:"ye-composer",children:[(0,s.jsx)("textarea",{ref:t,rows:3,"aria-\
label":"添加评论",maxLength:5e3,disabled:p,value:n,placeholder:"添加评论，@ 提醒成员",onChange:f=>o(f.target.value),onKeyDown:f=>{f.key==="Enter"&&(f.ctrlKey||f.metaKey)&&!f.nativeEvent.isComposing&&
(f.preventDefault(),m())}}),v.length>0&&(0,s.jsx)("div",{className:"ye-row ye-wrap",children:v.map(f=>(0,s.jsxs)(C,{onClick:()=>{o(n.slice(0,n.lastIndexOf("@"))+"@"+f.name+" "),t.current?.focus()},children:[
"@",f.name]},f.id))}),(0,s.jsxs)("div",{className:"ye-between",children:[(0,s.jsx)(C,{label:"提及成员",onClick:()=>{o(n.trimEnd()+(n.trim()?" ":"")+"@"),t.current?.focus()},children:"@"}),(0,s.jsx)(
C,{variant:"primary",label:"发送评论",disabled:p||!n.trim(),icon:i.IconSendOutlineRegular,onClick:m,children:"发送"})]})]}),(0,s.jsx)(R,{error:h})]})}function _e(e){let{ids:a,byId:n}=e.sessions.
list.getSnapshot(),o=new Set(e.workspaces.list.getSnapshot().archivedSessionIds);return a.map(t=>n[t]).filter(t=>t&&!t.blank&&!t.parentId&&t.origin!=="subagent"&&!o.has(t.id))}function ba({item:e,ctx:a,
update:n,close:o}){let[t,c]=(0,G.useState)(""),{run:d,busy:p,error:h}=K(),l=v=>d(async()=>{await z("session.bind",{id:e.id,sessionId:v.id}),await n(),o()}),g=_e(a).filter(v=>v.displayTitle.toLowerCase().
includes(t.toLowerCase()));return(0,s.jsx)(ee,{title:"关联本机会话",close:o,busy:p,children:(0,s.jsxs)("div",{className:"ye-stack",children:[(0,s.jsx)("span",{className:"ye-note",children:"团队只会看\
到你在跟进。会话标题和内容仅在本机可见。"}),(0,s.jsx)(i.Input,{placeholder:"搜索本机会话","data-modal-autofocus":!0,value:t,onChange:v=>c(v.target.value)}),(0,s.jsx)(R,{error:h}),
(0,s.jsxs)("div",{className:"ye-choice-list",children:[g.map(v=>(0,s.jsxs)("button",{className:"ye-line",onClick:()=>l(v),disabled:p,children:[(0,s.jsxs)("span",{className:"ye-row",children:[(0,s.jsx)(
i.IconNewChatOutlineRegular,{size:16}),(0,s.jsx)("span",{children:v.displayTitle})]}),(0,s.jsx)("span",{className:"ye-note",children:Z(v.updatedAt)})]},v.id)),!g.length&&(0,s.jsx)("p",{className:"ye-n\
ote",children:t?"没有匹配的会话。":"暂无可关联的会话，先用 DSH 跟进这条任务。"})]})]})})}function fa({team:e,ctx:a,item:n,nudge:o,update:t,ask:c}){let[d,p]=(0,G.useState)(!1),
[h,l]=(0,G.useState)(!1),g=n.bindings.find(b=>b.local),v=g?.sessionId&&_e(a).find(b=>b.id===g.sessionId),m=[...new Set(n.bindings.filter(b=>!b.local).map(b=>b.memberId))],f=fe(n.access),I=()=>a.uiWorkspace.
openSession(v.id);return(0,s.jsxs)("div",{className:"ye-session-box ye-stack",children:[(0,s.jsxs)("div",{className:"ye-between",children:[(0,s.jsx)("h3",{children:"跟进会话"}),f&&(0,s.jsx)(C,{icon:i.IconLinkOutlineRegular,
onClick:()=>p(!0),children:g?"更换关联":"关联本机会话"})]}),g&&(0,s.jsxs)("div",{className:"ye-stack ye-session",children:[v?(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)("span",{className:"ye\
-row",children:[(0,s.jsx)(i.IconNewChatOutlineRegular,{size:16}),(0,s.jsx)("strong",{children:v.displayTitle})]}),(0,s.jsx)(i.Button,{variant:"primary",onClick:I,children:"继续本机会话"})]}):(0,s.jsx)(
"p",{className:"ye-note",children:"本机会话已归档或不可用，可重新关联。"}),(0,s.jsx)(C,{onClick:()=>l(!0),children:"解除关联"})]}),m.map(b=>(0,s.jsxs)("div",{className:"ye-betwee\
n",children:[(0,s.jsxs)("span",{className:"ye-row",children:[(0,s.jsx)(Q,{name:q(e,b)}),b===e.me.id?"我在另一台设备跟进":q(e,b)+" 正在跟进"]}),f&&b!==e.me.id&&(0,s.jsx)(C,{variant:"outlin\
e",onClick:()=>o(b),children:"催进度"})]},b)),n.details.assignee&&n.details.assignee!==e.me.id&&!m.includes(n.details.assignee)&&f&&e.members.some(b=>b.id===n.details.assignee)&&(0,s.jsx)(C,{variant:"\
outline",onClick:()=>o(n.details.assignee),children:"提醒负责人"}),!g&&f&&(0,s.jsx)(i.Button,{variant:"outline",onClick:c,icon:(0,s.jsx)(i.IconNewChatOutlineRegular,{size:16}),children:"用 DSH 跟进"}),
!n.bindings.length&&!f&&(0,s.jsx)("span",{className:"ye-note",children:"暂未关联会话"}),d&&(0,s.jsx)(ba,{item:n,ctx:a,update:t,close:()=>p(!1)}),h&&(0,s.jsx)(ye,{title:"解除本机关联？",description:"\
DSH 中的聊天记录会保留。",submit:"解除关联",close:()=>l(!1),act:async()=>{await z("session.unbind",{id:n.id}),await t()}})]})}function ke({id:e,version:a,team:n,jump:o,fallback:t}){let c=n.
items.find(d=>d.id===e);return(0,s.jsxs)("button",{className:"ye-inline",onClick:()=>o(c||{id:e},a),children:[(0,s.jsx)(i.IconLinkOutlineRegular,{size:14}),c?.identifier," ",c?.title||t,a?" · v"+a:""]})}
function xa({item:e,team:a,editable:n,jump:o,update:t,create:c,setDialog:d}){let p=e.details,{run:h,busy:l,error:g}=K(),v=m=>h(async()=>{await z("issue.save",{id:e.id,version:e.version,status:m}),await t()});
return e.kind==="issue"?(0,s.jsxs)("section",{className:"ye-facts",children:[(0,s.jsxs)("div",{className:"ye-between",children:[(0,s.jsx)("span",{children:"状态"}),(0,s.jsx)(F,{label:"任务状态",
items:ie,value:p.status,disabled:!n||l,onChange:v})]}),(0,s.jsxs)("div",{className:"ye-between",children:[(0,s.jsx)("span",{children:"负责人"}),(0,s.jsx)("strong",{children:q(a,p.assignee)})]}),(0,s.jsxs)(
"div",{className:"ye-between",children:[(0,s.jsx)("span",{children:"优先级"}),(0,s.jsx)("strong",{children:se[p.priority]})]}),(0,s.jsxs)("div",{className:"ye-between",children:[(0,s.jsx)("span",{children:"\
截止日期"}),(0,s.jsx)("strong",{children:p.due||"未设置"})]}),(0,s.jsx)(R,{error:g})]}):e.kind==="idea"?(0,s.jsxs)("section",{className:"ye-facts",children:[(0,s.jsxs)("div",{className:"ye-betw\
een",children:[(0,s.jsx)("span",{children:"阶段"}),(0,s.jsx)(he,{status:p.status})]}),(0,s.jsxs)("div",{className:"ye-between",children:[(0,s.jsx)("span",{children:"综合评分"}),(0,s.jsxs)("stron\
g",{children:[p.score," / 125"]})]}),(0,s.jsxs)("div",{className:"ye-note",children:["影响力 ",p.impact," × 把握程度 ",p.confidence," × 可行性 ",p.ease]}),p.issueId?(0,s.jsx)(ke,{team:a,jump:o,
id:p.issueId,fallback:"查看关联任务"}):n&&p.status!=="dropped"&&(0,s.jsx)(i.Button,{variant:"primary",onClick:()=>d({type:"convert",item:e,libraryId:e.libraryId}),children:"转为项目任务"})]}):
null}function wa({item:e,team:a,jump:n,navigate:o}){let t=e.details,c=(p,h)=>(0,s.jsx)(ke,{team:a,jump:n,id:p,fallback:h},p),d=a.items.filter(p=>p.kind==="issue"&&p.projectId===e.id);return e.kind==="\
issue"?(0,s.jsxs)("div",{className:"ye-stack",children:[t.ideaId&&(0,s.jsxs)("div",{className:"ye-references",children:[(0,s.jsx)("h3",{children:"来源方案"}),c(t.ideaId,"查看方案")]}),t.dependsOn?.
length>0&&(0,s.jsxs)("div",{className:"ye-references",children:[(0,s.jsx)("h3",{children:"前置任务"}),t.dependsOn.map(p=>c(p,"查看任务"))]})]}):e.kind==="project"?(0,s.jsxs)("div",{className:"\
ye-references",children:[(0,s.jsxs)("h3",{children:["项目任务 · ",d.length]}),d.map(p=>(0,s.jsxs)("div",{className:"ye-between",children:[c(p.id,"查看任务"),(0,s.jsx)(he,{status:p.status})]},
p.id))]}):e.kind==="idea"?(0,s.jsxs)(s.Fragment,{children:[[["hypothesis","改进假设"],["experiment","验证方法"],["criteria","验收标准"],["outcome","验证结果"]].filter(([p])=>t[p]).map(
([p,h])=>(0,s.jsxs)("section",{className:"ye-result",children:[(0,s.jsx)("h3",{children:h}),(0,s.jsx)(We,{body:t[p]})]},p)),t.sources.length>0&&(0,s.jsxs)("section",{className:"ye-references",children:[
(0,s.jsx)("h3",{children:"引用文档"}),t.sources.map(p=>(0,$e.createElement)(ke,{...p,key:p.id,team:a,jump:n,fallback:"查看引用版本"}))]})]}):null}function ka({item:e,team:a,close:n,jump:o}){
return(0,s.jsx)(ee,{title:"版本历史",close:n,children:(0,s.jsx)("div",{className:"ye-choice-list",children:e.history.map((t,c)=>(0,s.jsxs)("button",{className:"ye-line",onClick:()=>{n(),o(e,c?t.version:
void 0,!0)},children:[(0,s.jsxs)("span",{className:"ye-row",children:[(0,s.jsxs)("strong",{children:["v",t.version]}),q(a,t.updatedBy),!c&&(0,s.jsx)(i.Tag,{tone:"success",children:"当前版本"})]}),
(0,s.jsx)("span",{className:"ye-note",children:Z(t.updatedAt)})]},t.version))})})}function Xe(e){let{ctx:a,team:n,refresh:o,jump:t,back:c,create:d,target:p,setDialog:h}=e,[l,g]=(0,G.useState)(),[v,m]=(0,G.useState)(),
[f,I]=(0,G.useState)(!1),[b,k]=(0,G.useState)(),[U,E]=(0,G.useState)(""),B=(0,G.useRef)(),j=(0,G.useRef)(0),S=async()=>{let Y=++j.current;try{let V=await z("get",{id:p.id,version:p.version});Y===j.current&&
(g(V),m())}catch(V){Y===j.current&&(m(V),[401,403,404].includes(V.status)&&g())}};(0,G.useEffect)(()=>(S(),()=>{j.current++}),[p,n]);let D=Y=>{E(V=>(V.trimEnd()?V.trimEnd()+`
`:"")+"@"+q(n,Y)+" 请更新一下进度，有需要协助的地方吗？"),B.current?.focus()},L=()=>{let Y={doc:"请概括要点，标出待验证的信息。",idea:"请评估方案，给出下一轮验证计划。",
issue:"请先用 teamspace_bind 把当前会话关联到此任务，再梳理下一步和阻碍。",project:"请整理未完成的任务和阻碍。"}[l.kind];a.uiWorkspace.startSession(void 0,{prompt:"\
请用 teamspace_read 读取团队空间中的 "+(l.identifier||l.id)+"。"+Y,whenDraftExists:"append"})},X=(0,s.jsx)(C,{icon:i.IconChevronLeftOutlineRegular,onClick:c,children:"返回"});if(!l)return(0,s.jsxs)(
"div",{className:"ye-stack",children:[X,v?(0,s.jsx)(R,{error:v}):(0,s.jsx)("span",{role:"status",children:"正在读取…"})]});let T=l.kind==="doc",te=l.kind==="idea",M=l.kind==="issue",W=p.version!==
void 0&&l.history[0]?.version!==p.version,J=de(l.access)&&!l.archived&&!W&&!(te&&l.details.issueId),me=async()=>{await z("doc.restore",{id:l.id,version:l.history[0].version,restoreVersion:p.version}),
await o(),t(l,void 0,!0)},N=async()=>{await z("archive",{id:l.id,version:l.version,archived:!l.archived}),await o(),c()};return(0,s.jsxs)("div",{className:"ye-stack",children:[(0,s.jsxs)("div",{className:"\
ye-between ye-wrap",children:[(0,s.jsxs)("div",{className:"ye-row",children:[X,(0,s.jsxs)("span",{className:"ye-note",children:[l.identifier||ce[l.kind]," · v",l.version]}),!!l.archived&&(0,s.jsx)(i.Tag,
{children:"已归档"})]}),(0,s.jsxs)("div",{className:"ye-row ye-wrap ye-tools",children:[T&&(0,s.jsx)(C,{icon:i.IconDownloadOutlineRegular,label:"导出 Markdown",onClick:()=>ga(l)}),T&&(0,s.jsx)(C,
{icon:i.IconClockOutlineRegular,onClick:()=>I(!0),children:"版本历史"}),T&&!W&&de(l.access)&&(0,s.jsx)(C,{icon:i.IconArchiveOutlineRegular,onClick:()=>k("archive"),children:l.archived?"移出归档":
"归档"}),!M&&!W&&!l.archived&&(0,s.jsx)(C,{icon:i.IconNewChatOutlineRegular,variant:"outline",onClick:L,children:"询问 DSH"}),J&&T&&(0,s.jsx)(C,{variant:"outline",icon:i.IconLightOutlineRegular,onClick:()=>d(
"idea",{seed:{sourceIds:[l.id]}}),children:"基于文档提方案"}),J&&(0,s.jsxs)(C,{icon:i.IconEditOutlineRegular,variant:"primary",onClick:()=>d(l.kind,{item:l}),children:["编辑",ce[l.kind]]})]})]}),
(0,s.jsx)(R,{error:v}),W&&(0,s.jsxs)("div",{className:"ye-panel ye-between",children:[(0,s.jsxs)("span",{children:["正在查看历史版本 v",l.version]}),(0,s.jsxs)("div",{className:"ye-row",children:[
(0,s.jsx)(C,{onClick:()=>t(l,void 0,!0),children:"查看最新版"}),!l.archived&&de(l.access)&&(0,s.jsx)(C,{variant:"outline",onClick:()=>k("restore"),children:"恢复此版本"})]})]}),(0,s.jsxs)("d\
iv",{className:"ye-detail",children:[(0,s.jsxs)("article",{className:"ye-article",children:[(0,s.jsx)("h2",{children:l.title}),(0,s.jsxs)("div",{className:"ye-note ye-row",children:[(0,s.jsx)(Q,{name:q(
n,l.updatedBy)}),q(n,l.updatedBy)," · ",Z(l.updatedAt)," 更新 · ",le[l.access]]}),T&&l.details.file&&(0,s.jsx)(Ae,{item:l}),(0,s.jsx)(We,{body:l.body}),(0,s.jsx)(wa,{...e,item:l})]}),(0,s.jsxs)("a\
side",{children:[(0,s.jsx)(xa,{...e,item:l,editable:J,update:S}),M&&(0,s.jsx)(fa,{ctx:a,item:l,team:n,nudge:D,ask:L,update:S}),(0,s.jsx)(ha,{item:l,team:n,update:S,focus:B,draft:U,setDraft:E})]})]}),f&&
(0,s.jsx)(ka,{item:l,team:n,jump:t,close:()=>I(!1)}),b==="restore"&&(0,s.jsx)(ye,{title:"恢复这个版本？",description:"将复制所选内容生成一个新版本，保留全部历史。",submit:"\
确认恢复",close:()=>k(),act:me}),b==="archive"&&(0,s.jsx)(ye,{title:l.archived?"恢复这篇文档？":"将文档归档？",description:l.archived?"这篇文档会重新出现在文档列表中。":
"归档后暂时不能编辑，仍可从已归档列表找回。",submit:l.archived?"确认恢复":"确认归档",close:()=>k(),act:N})]})}var Ve=`.ye-space,.ye-dialog{--ye-text: var(--dsw-alias-label-primary);--ye-muted: var(--dsw-alias-label-secondary);--ye-faint: var(--dsw-alias-label-tertiary);--ye-line: var(--dsw-alias-border-l2);--\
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
`;var Qe=`.ye-filters .ye-select,.ye-select.ye-compact{font-size:13px;border-color:var(--ye-line)}.ye-filters .ye-select{max-width:144px}.ye-search{width:230px;max-width:100%}.ye-project-picker .ye-sele\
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
`;var Ge=`.ye-detail{display:grid;grid-template-columns:minmax(0,1fr) clamp(270px,30%,350px);gap:clamp(24px,3vw,44px)}.ye-detail>aside{border-left:1px solid var(--ye-line);padding-left:clamp(18px,2vw,30\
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
`;var x=require("react/jsx-runtime"),Sa=["slots","uiWorkspace","sessions","workspaces"],Je="yuanease-teamspace";function za(e){e.slots.inject("sidebar.panellist",()=>e.slots.register({name:"sidebar.pane\
llist",id:Je,order:5,label:()=>"团队空间"},Da)),e.slots.inject("main",()=>e.slots.register({name:"main",key:Je},()=>(0,x.jsx)(La,{ctx:e})))}function Da({size:e}){let[a,n]=(0,P.useState)(0);return(0,P.useEffect)(
()=>{let o=new AbortController,t=async()=>{if(!(document.hidden||document.querySelector(".ye-space")))try{if(!(await z("status",{},o.signal)).connected)return n(0);let{unread:p}=await z("unread",{},o.
signal);n(p)}catch{n(0)}},c=p=>n(p.detail);t();let d=setInterval(t,15e3);return window.addEventListener("ye-unread",c),document.addEventListener("visibilitychange",t),()=>{o.abort(),clearInterval(d),window.
removeEventListener("ye-unread",c),document.removeEventListener("visibilitychange",t)}},[]),(0,x.jsxs)("span",{style:{position:"relative",display:"inline-flex"},children:[(0,x.jsx)(i.IconUsersOutlineRegular,
{size:e}),a>0&&(0,x.jsx)("span",{"aria-label":a+" 条未读",style:{position:"absolute",right:-2,top:-2,background:"var(--dsw-alias-state-business-primary)",width:6,height:6,borderRadius:"50%"}})]})}function La({
ctx:e}){let[a,n]=(0,P.useState)(),[o,t]=(0,P.useState)(),[c,d]=(0,P.useState)(),p=(0,P.useRef)(0),h=(0,P.useCallback)(async l=>{let g=++p.current;try{let v=l||await z("status");if(p.current!==g)return;
n(v);let m=v.connected?await z("overview"):null;if(p.current!==g)return;t(m),d(),window.dispatchEvent(new CustomEvent("ye-unread",{detail:m?.unread||0}))}catch(v){if(p.current!==g)return;d(v),(v.status===
401||v.status===403)&&t(null)}},[]);return(0,P.useEffect)(()=>{h();let l=()=>{document.hidden||h()},g=setInterval(l,6e3);return document.addEventListener("visibilitychange",l),()=>{p.current++,clearInterval(
g),document.removeEventListener("visibilitychange",l)}},[h]),(0,x.jsxs)("div",{className:"ye-space",children:[(0,x.jsx)("style",{children:Ve+Qe+Ge}),c&&!o?(0,x.jsx)("div",{className:"ye-welcome",children:(0,x.jsxs)(
"div",{className:"ye-onboard",children:[(0,x.jsx)("h1",{children:"连接团队空间"}),a?.connected?(0,x.jsx)(xe,{status:a,error:c,onReady:h,refresh:()=>h()}):(0,x.jsxs)(x.Fragment,{children:[(0,x.jsx)(
R,{error:c}),(0,x.jsx)(i.Button,{onClick:()=>h(),children:"重试"})]})]})}):a&&!a.connected?(0,x.jsx)(Se,{status:a,onReady:h}):o?(0,x.jsx)(Ea,{ctx:e,team:o,status:a,error:c,refresh:h},o.me.deviceId):
(0,x.jsx)("div",{className:"ye-empty",role:"status",children:"正在连接团队空间…"})]})}var Oa={doc:i.IconFolderOpenOutlineRegular,idea:i.IconLightOutlineRegular,issue:i.IconChecklistOutlineRegular,
inbox:i.IconSendOutlineRegular};function Ea({ctx:e,team:a,status:n,error:o,refresh:t}){let[c,d]=(0,P.useState)("doc"),[p,h]=(0,P.useState)(),[l,g]=(0,P.useState)(),[v,m]=(0,P.useState)(),[f,I]=(0,P.useState)(
""),[b,k]=(0,P.useState)(""),[U,E]=(0,P.useState)(""),[B,j]=(0,P.useState)([]),S=a.libraries.find(w=>w.id===p)||a.libraries[0],D=l?.kind||a.items.find(w=>w.id===l?.id)?.kind,L=D==="project"?"issue":D||
c,X=a.items.filter(w=>w.libraryId===S?.id),T=X.filter(w=>w.kind==="project"),te=T.find(w=>w.id===f)||T[0],M=de(S?.access),W=()=>m(),J=(w,re,Ye=!1)=>{w.libraryId&&h(w.libraryId),w.projectId&&I(w.projectId),
Ye||j(Ze=>[...Ze,l]),g({id:w.id,kind:w.kind,libraryId:w.libraryId,version:re}),W()},me=()=>{B.at(-1)?.libraryId&&h(B.at(-1).libraryId),g(B.at(-1)),j(B.slice(0,-1))};function N(w,re=S?.id){d(w),h(re),k(
""),j([]),g(),W()}let ae={ctx:e,team:a,status:n,lib:S,available:X,canWrite:M,projects:T,selected:te,page:c,search:b,setSearch:k,setProject:I,setDialog:m,create:(w,re={})=>m({type:"editor",kind:w,libraryId:S?.
id,...re}),close:W,refresh:t,jump:J,navigate:N,saved:async w=>{W(),await t(),w.kind==="project"?(I(w.id),N("issue",w.libraryId)):l?.id===w.id?J(w,void 0,!0):(w.kind==="issue"&&I(w.projectId),v?.type===
"convert"?(d("issue"),k(""),h(w.libraryId),j([]),g({id:w.id,kind:w.kind,libraryId:w.libraryId})):J(w))},back:me};return(0,P.useEffect)(()=>{if(U){let w=setTimeout(()=>E(""),3500);return()=>clearTimeout(
w)}},[U]),(0,P.useEffect)(()=>{(l?.libraryId&&!a.libraries.some(w=>w.id===l.libraryId)||v?.libraryId&&!a.libraries.some(w=>w.id===v.libraryId))&&(N("doc"),E("对该资料库的访问权已变更。"))},
[a]),(0,x.jsxs)("div",{className:"ye-shell",children:[(0,x.jsxs)("header",{className:"ye-head",children:[(0,x.jsxs)("div",{className:"ye-row ye-team-title",children:[(0,x.jsx)("h1",{title:a.team,children:a.
team}),(0,x.jsxs)("span",{className:"ye-state",title:n.host+":"+n.port,children:[(0,x.jsx)("span",{className:"ye-dot"+(o?" ye-off":"")}),o?"连接中断":n.hosting?"本机托管":"已连接"]})]}),(0,x.jsxs)(
"div",{className:"ye-row ye-controls",children:[(0,x.jsxs)(C,{label:"收件箱",icon:i.IconSendOutlineRegular,onClick:()=>N("inbox"),"aria-pressed":c==="inbox"&&!l,children:["收件箱",a.unread>0&&(0,x.jsx)(
"span",{className:"ye-count",children:a.unread})]}),(0,x.jsxs)(C,{label:"成员与连接",variant:"outline",icon:i.IconUsersOutlineRegular,onClick:()=>m({type:"settings"}),children:[a.members.length,"\
 人"]}),(0,x.jsxs)("span",{className:"ye-row ye-user",title:"@"+a.me.name,children:[(0,x.jsx)(Q,{name:a.me.name}),(0,x.jsx)("span",{children:a.me.name})]})]})]}),(0,x.jsxs)("div",{className:"ye-nav",
children:[(0,x.jsx)("nav",{"aria-label":"团队功能",children:["doc","idea","issue"].map(w=>{let re=Oa[w];return(0,x.jsxs)("button",{type:"button","aria-current":L===w?"page":void 0,onClick:()=>N(w),
children:[(0,x.jsx)(re,{size:17}),Ne[w]]},w)})}),(0,x.jsxs)("div",{className:"ye-row ye-lib",children:[S&&(0,x.jsxs)(x.Fragment,{children:[(0,x.jsx)(F,{label:"当前资料库",items:oe(a.libraries),value:S.
id,onChange:w=>N(c==="inbox"?"doc":c,w)}),S.access==="owner"?(0,x.jsx)(C,{icon:i.IconShareOutlineRegular,label:"管理资料库权限",onClick:()=>m({type:"library",lib:S,libraryId:S.id})}):(0,x.jsx)(
i.Tag,{children:{view:"查看",comment:"评论",edit:"编辑"}[S.access]})]}),(0,x.jsx)(C,{icon:i.IconPlusOutlineRegular,label:"新建资料库",onClick:()=>m({type:"library"})})]})]}),o&&(0,x.jsxs)("\
div",{className:"ye-row ye-warning",children:[(0,x.jsx)(R,{error:o}),(0,x.jsx)(C,{onClick:()=>t(),icon:i.IconRefreshOutlineRegular,children:"重试"}),(0,x.jsx)(C,{icon:i.IconSettingsOutlineRegular,onClick:()=>m(
{type:"settings",initial:"connection"}),children:"连接设置"})]}),U&&(0,x.jsx)("div",{role:"status",className:"ye-note",children:U}),l?(0,x.jsx)(Xe,{...ae,target:l},l.id+"-"+l.version):c==="inbox"?
(0,x.jsx)(Pe,{...ae}):S?(0,x.jsx)(He,{...ae},c+S.id):(0,x.jsx)(pe,{icon:i.IconFolderOpenOutlineRegular,title:"还没有可用的资料库",description:"创建一个资料库，或请同事为你开放访问权限。",
children:(0,x.jsx)(i.Button,{variant:"primary",onClick:()=>m({type:"library"}),children:"新建资料库"})}),v?.type==="settings"&&(0,x.jsx)(ze,{...ae,onReady:t,initial:v.initial}),v?.type==="library"&&
(0,x.jsx)(Oe,{...ae,initial:v.lib}),v?.type==="editor"&&(0,x.jsx)(Be,{...ae,...v}),v?.type==="convert"&&(0,x.jsx)(Re,{...ae,...v})]})}
return module.exports; } });

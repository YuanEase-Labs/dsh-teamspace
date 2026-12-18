window.__ModuleLoader__.load({ id: "dsh-teamspace", factory: (require) => { var module = {exports: {}}; var exports = module.exports;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// ui/index.jsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);
var import_react = require("react");
var import_client = require("@deepseek-ai/dsh-client-ui-primitives/client");

// ui/space.css
var space_default = ".ye-space { background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary); padding: 36px; width:100%; overflow:auto; }\n";

// ui/index.jsx
var import_jsx_runtime = require("react/jsx-runtime");
var inject = ["slots", "uiWorkspace", "sessions", "workspaces"];
function apply(ctx) {
  const id = "yuanease-teamspace";
  ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
    name: "sidebar.panellist",
    id,
    order: 5,
    label: () => "团队空间"
  }, ({ size }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_client.IconUsersOutlineRegular, { size })));
  ctx.slots.inject("main", () => ctx.slots.register({
    name: "main",
    key: id
  }, Space));
}
async function call(op, args = {}) {
  const r = await fetch(new URL("./api/teamspace", document.baseURI), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...args, op })
  });
  if (!r.ok) throw Error("无法连接本机插件");
  return r.json();
}
function Space() {
  const [status, setStatus] = (0, import_react.useState)();
  (0, import_react.useEffect)(() => {
    call("status").then(setStatus);
  }, []);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "ye-space", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: space_default }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "团队空间" }),
    status && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "创建团队空间" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_client.Input, { placeholder: "你的名字" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_client.Button, { variant: "primary", children: "创建空间" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_client.Button, { variant: "outline", children: "配对已有空间" })
    ] })
  ] });
}
return module.exports; } });

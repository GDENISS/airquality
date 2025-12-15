import{Cw as e,Ew as t,Nw as n,jw as r,ww as i}from"./index-CGaqQAhr.js";var a=class extends i{};function o(){let i=new e;return i.include(r),i.fragment.uniforms.add(new t(`splatOutputDepth`,e=>e.splatDepth)),i.fragment.main.add(n`vec4 splatDepth = texture(splatOutputDepth, uv);
float ndcDepth = splatDepth.x;
float depthCutOff = 0.75;
if(splatDepth.a < depthCutOff) {
discard;
}
gl_FragDepth = (ndcDepth + 1.0) * 0.5;`),i}var s=Object.freeze(Object.defineProperty({__proto__:null,GaussianSplatDepthCompositionPassParameters:a,build:o},Symbol.toStringTag,{value:`Module`}));export{a as n,o as r,s as t};
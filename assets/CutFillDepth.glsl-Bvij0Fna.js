import{Cw as e,Ew as t,Nw as n,jw as r,nb as i,ww as a}from"./index-CGaqQAhr.js";var o=class extends a{};function s(){let a=new e;return a.include(r),a.fragment.include(i),a.fragment.uniforms.add(new t(`cutFillReferenceDepthTexture`,e=>e.referenceDepthTexture),new t(`cutFillTargetDepthTexture`,e=>e.targetDepthTexture)),a.fragment.code.add(n`bool outsideFar(float depth) {
return depth >= 1.0;
}`),a.fragment.main.add(n`float referenceDepth = depthFromTexture(cutFillReferenceDepthTexture, uv);
float targetDepth = depthFromTexture(cutFillTargetDepthTexture, uv);
if (outsideFar(targetDepth)) {
discard;
}
float depth = referenceDepth - targetDepth;
float cut = min(0.0, depth);
float fill = max(0.0, depth);
fragColor = vec4(cut, fill, 0.0, 0.0);`),a}var c=Object.freeze(Object.defineProperty({__proto__:null,CutFillDepthParameters:o,build:s},Symbol.toStringTag,{value:`Module`}));export{o as n,s as r,c as t};
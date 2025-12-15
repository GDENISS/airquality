import{Cw as e,Ew as t,Nw as n,jw as r,ww as i}from"./index-CGaqQAhr.js";var a=class extends i{};function o(){let i=new e;return i.include(r),i.fragment.uniforms.add(new t(`cutFillDepthTexture`,e=>e.depthTexture)),i.fragment.main.add(n`ivec2 iuv = ivec2(gl_FragCoord.xy) * 2;
vec2 sum = vec2(0.0);
for (int dx = 0; dx < 2; dx++) {
for (int dy = 0; dy < 2; dy++) {
sum += texelFetch(cutFillDepthTexture, iuv + ivec2(dx, dy), 0).rg;
}
}
fragColor = vec4(sum.r, sum.g, 0.0, 0.0);`),i}var s=Object.freeze(Object.defineProperty({__proto__:null,CutFillReductionParameters:a,build:o},Symbol.toStringTag,{value:`Module`}));export{a as n,s as r,o as t};
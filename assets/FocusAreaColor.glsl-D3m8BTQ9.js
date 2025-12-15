import{Cj as e,Cw as t,Ew as n,Nw as r,Ow as i,jw as a,u_ as o,ww as s}from"./index-CGaqQAhr.js";var c=class extends s{constructor(){super(...arguments),this.effect=0,this.fadeFactor=e(1)}};function l(){let e=new t;return e.include(a),e.outputs.add(`fragColor`,`vec4`,0),e.fragment.uniforms.add(new n(`colorTexture`,e=>e.color),new n(`focusArea`,e=>e.focusArea),new o(`focusAreaEffectMode`,e=>e.effect),new i(`fadeFactor`,e=>e.fadeFactor.value)).main.add(r`
      float mask = texture( focusArea, uv, 0.0 ).r;
      vec4 color = texture( colorTexture, uv, 0.0 );
      vec4 colorDeSaturate = vec4(color.r * 0.25 + color.g * 0.5 + color.b * 0.25);
      if (focusAreaEffectMode == ${r.int(0)}) {
        fragColor = mask > 0.0 ? color : mix(color, 0.55 * colorDeSaturate + 0.45, fadeFactor);
      } else {
        fragColor = mask > 0.0 ? color : mix(color, 0.33 * color, fadeFactor);
      }
  `),e}var u=Object.freeze(Object.defineProperty({__proto__:null,FocusAreaColorPassParameters:c,build:l},Symbol.toStringTag,{value:`Module`}));export{l as n,u as r,c as t};
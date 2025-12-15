import{Bg as e,Cw as t,Eb as n,Ew as r,Ky as i,Mw as a,Nw as o,Ow as s,d_ as c,eb as l,ib as u,ob as d,ww as f}from"./index-CGaqQAhr.js";var p=class extends f{};function m(f){let p=new t,{vertex:m,fragment:h,varyings:g}=p,{output:_,perspectiveInterpolation:v}=f;return n(m,f),p.include(c),p.include(l,f),p.fragment.include(d,f),p.include(u,f),p.include(e,f),p.attributes.add(`position`,`vec3`),p.attributes.add(`uv0`,`vec2`),v&&p.attributes.add(`perspectiveDivide`,`float`),m.main.add(o`
    vpos = position;
    forwardViewPosDepth((view * vec4(vpos, 1.0)).xyz);
    vTexCoord = uv0;
    gl_Position = transformPosition(proj, view, vpos);
    ${a(v,`gl_Position *= perspectiveDivide;`)}`),g.add(`vpos`,`vec3`,{invariant:!0}),g.add(`vTexCoord`,`vec2`),h.include(i),h.uniforms.add(new s(`opacity`,e=>e.opacity),new r(`tex`,e=>e.glTexture)).main.add(o`
    discardBySlice(vpos);
    discardByTerrainDepth();
    ${a(_===10,`fragColor = vec4(0, 0, 0, 1); return;`)}
    vec4 finalColor = texture(tex, vTexCoord) * opacity;
    outputColorHighlightOID(finalColor, vpos, finalColor.rgb);`),p}var h=Object.freeze(Object.defineProperty({__proto__:null,ImageMaterialPassParameters:p,build:m},Symbol.toStringTag,{value:`Module`}));export{m as n,h as r,p as t};
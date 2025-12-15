import{Ab as e,Bg as t,Cw as n,Db as r,Eb as i,Ky as a,Mw as o,Nw as s,Ow as c,Tb as l,d_ as u,eb as d,fC as f,jA as p,ob as m,wb as h}from"./index-CGaqQAhr.js";function g(t,n){if(!n.screenSizeEnabled)return;let r=t.vertex;l(r,n),r.uniforms.add(new e(`perScreenPixelRatio`,e=>e.camera.perScreenPixelRatio),new c(`screenSizeScale`,e=>e.screenSizeScale)).code.add(s`float computeRenderPixelSizeAt( vec3 pWorld ){
vec3 viewForward = - vec3(view[0][2], view[1][2], view[2][2]);
float viewDirectionDistance = abs(dot(viewForward, pWorld - cameraPosition));
return viewDirectionDistance * perScreenPixelRatio;
}
vec3 screenSizeScaling(vec3 position, vec3 anchor){
return position * screenSizeScale * computeRenderPixelSizeAt(anchor) + anchor;
}`)}function _(e){let c=new n;c.include(u),c.include(g,e),c.fragment.include(m,e),c.include(t,e),c.include(d,e);let{vertex:l,fragment:p}=c;return p.include(a),i(l,e),p.uniforms.add(new h(`uColor`,e=>e.color)),c.attributes.add(`position`,`vec3`),c.varyings.add(`vWorldPosition`,`vec3`),e.screenSizeEnabled&&c.attributes.add(`offset`,`vec3`),e.shadingEnabled&&(r(l),c.attributes.add(`normal`,`vec3`),c.varyings.add(`vViewNormal`,`vec3`),p.uniforms.add(new f(`shadingDirection`,e=>e.shadingDirection)),p.uniforms.add(new h(`shadedColor`,e=>v(e.shadingTint,e.color)))),l.main.add(s`
    vWorldPosition = ${e.screenSizeEnabled?s`screenSizeScaling(offset, position)`:s`position`};
    ${o(e.shadingEnabled,s`vec3 worldNormal = normal;
           vViewNormal = (viewNormal * vec4(worldNormal, 1)).xyz;`)}
    forwardViewPosDepth((view * vec4(vWorldPosition, 1.0)).xyz);
    gl_Position = transformPosition(proj, view, vWorldPosition);
  `),p.main.add(s`
      discardBySlice(vWorldPosition);
      discardByTerrainDepth();
      ${e.shadingEnabled?s`vec3 viewNormalNorm = normalize(vViewNormal);
             float shadingFactor = 1.0 - clamp(-dot(viewNormalNorm, shadingDirection), 0.0, 1.0);
             vec4 finalColor = mix(uColor, shadedColor, shadingFactor);`:s`vec4 finalColor = uColor;`}
      outputColorHighlightOID(finalColor, vWorldPosition, finalColor.rgb);`),c}function v(e,t){let n=1-e[3],r=e[3]+t[3]*n;return r===0?(y[3]=r,y):(y[0]=(e[0]*e[3]+t[0]*t[3]*n)/r,y[1]=(e[1]*e[3]+t[1]*t[3]*n)/r,y[2]=(e[2]*e[3]+t[2]*t[3]*n)/r,y[3]=t[3],y)}var y=p(),b=Object.freeze(Object.defineProperty({__proto__:null,build:_},Symbol.toStringTag,{value:`Module`}));export{_ as n,b as t};
import{Bg as e,Cw as t,Db as n,Eb as r,Gg as i,Hg as a,Jg as o,Jy as s,Kg as c,Ky as l,Mw as u,Nw as d,Ow as f,Qy as p,Tb as m,Ug as h,VA as g,Xy as _,Yg as v,Yy as y,Zg as b,Zy as x,c_ as S,d_ as C,e_ as w,eb as T,fC as E,f_ as D,ib as O,kw as k,mu as A,mw as j,ob as M,qg as N,wb as P}from"./index-CGaqQAhr.js";var F=8;function I(e,t){let{attributes:n,vertex:r}=e;n.add(`position`,`vec3`),n.add(`profileVertexAndNormal`,`vec4`),n.add(`profileAuxData`,`vec3`),n.add(`profileRight`,`vec2`),n.add(`profileUp`,`vec2`),r.code.add(d`bool isCapVertex() {
return profileAuxData.z == 1.0;
}`),r.uniforms.add(new k(`size`,e=>e.size));let{hasVVSize:i,hasVVColor:a,hasVVOpacity:o}=t;i?(n.add(`sizeFeatureAttribute`,`float`),r.uniforms.add(new E(`vvSizeMinSize`,e=>e.vvSize.minSize),new E(`vvSizeMaxSize`,e=>e.vvSize.maxSize),new E(`vvSizeOffset`,e=>e.vvSize.offset),new E(`vvSizeFactor`,e=>e.vvSize.factor),new E(`vvSizeFallback`,e=>e.vvSize.fallback)),r.code.add(d`vec2 getSize() {
float value = sizeFeatureAttribute;
if (isnan(value)) {
return vvSizeFallback.xz;
}
return size * clamp(vvSizeOffset + value * vvSizeFactor, vvSizeMinSize, vvSizeMaxSize).xz;
}`)):r.code.add(d`vec2 getSize(){
return size;
}`),o?(n.add(`opacityFeatureAttribute`,`float`),r.constants.add(`vvOpacityNumber`,`int`,F),r.uniforms.add(new _(`vvOpacityValues`,e=>e.vvOpacity.values,F),new _(`vvOpacityOpacities`,e=>e.vvOpacity.opacityValues,F),new f(`vvOpacityFallback`,e=>e.vvOpacity.fallback,{supportsNaN:!0})),r.code.add(d`
    vec4 applyOpacity(vec4 color) {
      // if we encounter NaN in the color it means the color is in the fallback case where the symbol color
      // is not defined and there is no valid color visual variable override. In this case just return a fully
      // transparent color
      if (isnan(color.r)) {
        return vec4(0);
      }

      float value = opacityFeatureAttribute;

      if (isnan(value)) {
        // If there is a color vv then it will already have taken care of applying the fallback
        return ${u(a,`color`,`vec4(color.rgb, vvOpacityFallback)`)};
      }

      if (value <= vvOpacityValues[0]) {
        return vec4(color.rgb, vvOpacityOpacities[0]);
      }

      for (int i = 1; i < vvOpacityNumber; ++i) {
        if (vvOpacityValues[i] >= value) {
          float f = (value - vvOpacityValues[i-1]) / (vvOpacityValues[i] - vvOpacityValues[i-1]);
          return vec4(color.rgb, mix(vvOpacityOpacities[i-1], vvOpacityOpacities[i], f));
        }
      }

      return vec4( color.rgb, vvOpacityOpacities[vvOpacityNumber - 1]);
    }
    `)):r.code.add(d`vec4 applyOpacity(vec4 color){
return color;
}`),a?(n.add(`colorFeatureAttribute`,`float`),r.constants.add(`vvColorNumber`,`int`,8),r.uniforms.add(new _(`vvColorValues`,e=>e.vvColor.values,8),new x(`vvColorColors`,e=>e.vvColor.colors,8),new P(`vvColorFallback`,e=>e.vvColor.fallback)),r.code.add(d`vec4 getColor() {
float value = colorFeatureAttribute;
if (isnan(value)) {
return applyOpacity(vvColorFallback);
}
if (value <= vvColorValues[0]) {
return applyOpacity(vvColorColors[0]);
}
for (int i = 1; i < vvColorNumber; ++i) {
if (vvColorValues[i] >= value) {
float f = (value - vvColorValues[i-1]) / (vvColorValues[i] - vvColorValues[i-1]);
return applyOpacity(mix(vvColorColors[i-1], vvColorColors[i], f));
}
}
return applyOpacity(vvColorColors[vvColorNumber - 1]);
}`)):r.code.add(d`vec4 getColor(){
return applyOpacity(vec4(1, 1, 1, 1));
}`),r.code.add(d`vec3 decompressAxis(vec2 axis) {
float z = 1.0 - abs(axis.x) - abs(axis.y);
return normalize(vec3(axis + sign(axis) * min(z, 0.0), z));
}
vec3 calculateVPos() {
vec2 size = getSize();
vec3 origin = position;
vec3 right = decompressAxis(profileRight);
vec3 up = decompressAxis(profileUp);
vec2 profileVertex = profileVertexAndNormal.xy * size;`),r.code.add(d`if(isCapVertex()) {
float positionOffsetAlongProfilePlaneNormal = profileAuxData.x * size[0];
vec3 forward = cross(up, right);
vec3 offset = right * profileVertex.x + up * profileVertex.y + forward * positionOffsetAlongProfilePlaneNormal;
return origin + offset;
}
vec2 rotationRight = vec2(profileAuxData.x, profileAuxData.y);
float maxDistance = length(rotationRight);`),r.code.add(d`rotationRight = maxDistance > 0.0 ? normalize(rotationRight) : vec2(0, 0);
float rx = dot(profileVertex, rotationRight);
if (abs(rx) > maxDistance) {
vec2 rotationUp = vec2(-rotationRight.y, rotationRight.x);
float ry = dot(profileVertex, rotationUp);
profileVertex = rotationRight * maxDistance * sign(rx) + rotationUp * ry;
}
vec3 offset = right * profileVertex.x + up * profileVertex.y;
return origin + offset;
}`),r.code.add(d`vec3 localNormal() {
vec3 right = decompressAxis(profileRight);
vec3 up = decompressAxis(profileUp);
vec3 normal = right * profileVertexAndNormal.z + up * profileVertexAndNormal.w;
if(isCapVertex()) {
vec3 forward = cross(up, right);
normal += forward * profileAuxData.y;
}
return normal;
}`)}var L=class extends y{constructor(){super(...arguments),this.size=g(1,1)}};function R(s){let g=new t,{vertex:_,fragment:y,varyings:x}=g;r(_,s),x.add(`vpos`,`vec3`,{invariant:!0}),g.include(I,s);let{output:k,spherical:P,pbrMode:F,snowCover:L}=s;switch((j(k)||k===10)&&(g.include(C),g.include(h,s),g.include(O,s),g.include(T,s),x.add(`vnormal`,`vec3`),x.add(`vcolor`,`vec4`),_.main.add(d`vpos = calculateVPos();
vnormal = normalize(localNormal());
forwardViewPosDepth((view * vec4(vpos, 1.0)).xyz);
gl_Position = transformPosition(proj, view, vpos);
forwardObjectAndLayerIdColor();
vcolor = getColor();
forwardLinearDepthToReadShadowMap();`)),k){case 1:case 0:g.include(i,s),g.include(N,s),y.include(w,s),g.include(c,s),y.include(M,s),g.include(e,s),m(y,s),o(y),v(y),y.uniforms.add(_.uniforms.get(`localOrigin`),new E(`ambient`,e=>e.ambient),new E(`diffuse`,e=>e.diffuse),new f(`opacity`,e=>e.opacity)),y.include(l),y.include(a,s),b(y),y.main.add(d`
        discardBySlice(vpos);
        discardByTerrainDepth();

        shadingParams.viewDirection = normalize(vpos - cameraPosition);
        shadingParams.normalView = vnormal;
        vec3 normal = shadingNormal(shadingParams);
        float ssao = evaluateAmbientOcclusionInverse();

        vec3 posWorld = vpos + localOrigin;
        vec3 normalGround = ${P?`normalize(posWorld);`:`vec3(0.0, 0.0, 1.0);`}

        vec3 albedo = vcolor.rgb * max(ambient, diffuse); // combine the old material parameters into a single one
        float combinedOpacity = vcolor.a * opacity;

        ${u(L,d`float snow = getSnow(normal, normalGround);
                 albedo = mix(albedo, vec3(1), snow);
                 ssao = mix(ssao, 1.0, snow);`)}

        float additionalAmbientScale = additionalDirectedAmbientLight(posWorld);
        vec3 additionalLight = ssao * mainLightIntensity * additionalAmbientScale * ambientBoostFactor * lightingGlobalFactor;
        float shadow = readShadow(additionalAmbientScale, vpos);

        ${u(F===2,`float additionalAmbientIrradiance = additionalAmbientIrradianceFactor * mainLightIntensity[2];\n           ${u(L,`mrr = applySnowToMRR(mrr, snow);`)}`)}

        vec3 shadedColor = ${F===2?`evaluateSceneLightingPBR(normal, albedo, shadow, 1.0 - ssao, additionalLight, shadingParams.viewDirection, normalGround, mrr, additionalAmbientIrradiance);`:`evaluateSceneLighting(normal, albedo, shadow, 1.0 - ssao, additionalLight);`}
        vec4 finalColor = vec4(shadedColor, combinedOpacity);
        outputColorHighlightOID(finalColor, vpos, albedo ${u(L,`, snow`)});`);break;case 2:g.include(C),_.main.add(d`vpos = calculateVPos();
gl_Position = transformPosition(proj, view, vpos);`),g.fragment.include(M,s),y.main.add(d`discardBySlice(vpos);`);break;case 4:case 5:case 6:case 7:g.include(C),D(g),x.add(`depth`,`float`),_.main.add(d`vpos = calculateVPos();
gl_Position = transformPositionWithDepth(proj, view, vpos, nearFar, depth);`),g.fragment.include(M,s),g.include(S,s),y.main.add(d`discardBySlice(vpos);
outputDepth(depth);`);break;case 10:g.fragment.include(M,s),y.main.add(d`discardBySlice(vpos);
outputObjectAndLayerIdColor();`);break;case 3:g.include(C),g.include(A,s),n(_),x.add(`vnormal`,`vec3`),_.main.add(d`vpos = calculateVPos();
vnormal = normalize((viewNormal * vec4(localNormal(), 1.0)).xyz);
gl_Position = transformPosition(proj, view, vpos);`),g.fragment.include(M,s),y.main.add(d`discardBySlice(vpos);
vec3 normal = normalize(vnormal);
if (gl_FrontFacing == false) normal = -normal;
fragColor = vec4(vec3(0.5) + 0.5 * normal, 1.0);`);break;case 9:g.include(C),g.include(A,s),x.add(`vnormal`,`vec3`),_.main.add(d`vpos = calculateVPos();
gl_Position = transformPosition(proj, view, vpos);`),g.fragment.include(M,s),g.include(p,s),y.main.add(d`discardBySlice(vpos);
calculateOcclusionAndOutputHighlight();`)}return g}var z=Object.freeze(Object.defineProperty({__proto__:null,build:R},Symbol.toStringTag,{value:`Module`}));export{z as n,L as r,R as t};
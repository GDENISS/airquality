import{Ab as e,Bg as t,Cw as n,Eb as r,Ky as i,Mw as a,Nw as o,Tb as s,d_ as c,eb as l,ib as u,l_ as d,ob as f,qy as p,wb as m}from"./index-CGaqQAhr.js";var h=.70710678118,g=h,_=.08715574274,v=10,y=1;function b(b){let S=new n,{vertex:C,fragment:w,attributes:T,varyings:E}=S,D=b.output===9;r(C,b),S.include(c),S.include(d,b),S.include(p,b),S.include(u,b),S.fragment.include(f,b),S.include(t,b),S.include(l,b),b.draped?C.uniforms.add(new e(`worldToScreenRatio`,e=>1/e.screenToPCSRatio)):T.add(`boundingRect`,`mat3`),T.add(`position`,`vec3`),T.add(`uvMapSpace`,`vec4`),b.hasVVColor&&T.add(`colorFeatureAttribute`,`float`),b.hasVertexColors||E.add(`vColor`,`vec4`),E.add(`vpos`,`vec3`,{invariant:!0}),E.add(`vuv`,`vec2`),C.uniforms.add(new m(`uColor`,e=>e.color));let O=b.style===3||b.style===4||b.style===5;return O&&C.code.add(o`
      const mat2 rotate45 = mat2(${o.float(h)}, ${o.float(-g)},
                                 ${o.float(g)}, ${o.float(h)});
    `),b.draped||(s(C,b),C.uniforms.add(new e(`worldToScreenPerDistanceRatio`,e=>1/e.camera.perScreenPixelRatio)),C.code.add(o`vec3 projectPointToLineSegment(vec3 center, vec3 halfVector, vec3 point) {
float projectedLength = dot(halfVector, point - center) / dot(halfVector, halfVector);
return center + halfVector * clamp(projectedLength, -1.0, 1.0);
}`),C.code.add(o`vec3 intersectRayPlane(vec3 rayDir, vec3 rayOrigin, vec3 planeNormal, vec3 planePoint) {
float d = dot(planeNormal, planePoint);
float t = (d - dot(planeNormal, rayOrigin)) / dot(planeNormal, rayDir);
return rayOrigin + t * rayDir;
}`),C.code.add(o`
      float boundingRectDistanceToCamera() {
        vec3 center = vec3(boundingRect[0][0], boundingRect[0][1], boundingRect[0][2]);
        vec3 halfU = vec3(boundingRect[1][0], boundingRect[1][1], boundingRect[1][2]);
        vec3 halfV = vec3(boundingRect[2][0], boundingRect[2][1], boundingRect[2][2]);
        vec3 n = normalize(cross(halfU, halfV));

        vec3 viewDir = - vec3(view[0][2], view[1][2], view[2][2]);

        float viewAngle = dot(viewDir, n);
        float minViewAngle = ${o.float(_)};

        if (abs(viewAngle) < minViewAngle) {
          // view direction is (almost) parallel to plane -> clamp it to min angle
          float normalComponent = sign(viewAngle) * minViewAngle - viewAngle;
          viewDir = normalize(viewDir + normalComponent * n);
        }

        // intersect view direction with infinite plane that contains bounding rect
        vec3 planeProjected = intersectRayPlane(viewDir, cameraPosition, n, center);

        // clip to bounds by projecting to u and v line segments individually
        vec3 uProjected = projectPointToLineSegment(center, halfU, planeProjected);
        vec3 vProjected = projectPointToLineSegment(center, halfV, planeProjected);

        // use to calculate the closest point to camera on bounding rect
        vec3 closestPoint = uProjected + vProjected - center;

        return length(closestPoint - cameraPosition);
      }
    `)),C.code.add(o`
    vec2 scaledUV() {
      vec2 uv = uvMapSpace.xy ${a(O,` * rotate45`)};
      vec2 uvCellOrigin = uvMapSpace.zw ${a(O,` * rotate45`)};

      ${a(!b.draped,o`float distanceToCamera = boundingRectDistanceToCamera();
               float worldToScreenRatio = worldToScreenPerDistanceRatio / distanceToCamera;`)}

      // Logarithmically discretize ratio to avoid jittering
      float step = 0.1;
      float discreteWorldToScreenRatio = log(worldToScreenRatio);
      discreteWorldToScreenRatio = ceil(discreteWorldToScreenRatio / step) * step;
      discreteWorldToScreenRatio = exp(discreteWorldToScreenRatio);

      vec2 uvOffset = mod(uvCellOrigin * discreteWorldToScreenRatio, ${o.float(v)});
      return uvOffset + (uv * discreteWorldToScreenRatio);
    }
  `),C.main.add(o`
    vuv = scaledUV();
    vpos = position;
    forwardViewPosDepth((view * vec4(vpos, 1.0)).xyz);
    forwardNormalizedVertexColor();
    forwardObjectAndLayerIdColor();
    ${b.hasVertexColors?`vColor *= uColor;`:b.hasVVColor?`vColor = uColor * interpolateVVColor(colorFeatureAttribute);`:`vColor = uColor;`}
    gl_Position = transformPosition(proj, view, vpos);
  `),w.include(i),b.draped&&w.uniforms.add(new e(`texelSize`,e=>1/e.camera.pixelRatio)),D||(w.code.add(o`
      const float lineWidth = ${o.float(y)};
      const float spacing = ${o.float(v)};
      const float spacingINV = ${o.float(1/v)};

      float coverage(float p, float txlSize) {
        p = mod(p, spacing);

        float halfTxlSize = txlSize / 2.0;

        float start = p - halfTxlSize;
        float end = p + halfTxlSize;

        float coverage = (ceil(end * spacingINV) - floor(start * spacingINV)) * lineWidth;
        coverage -= min(lineWidth, mod(start, spacing));
        coverage -= max(lineWidth - mod(end, spacing), 0.0);

        return coverage / txlSize;
      }
    `),b.draped||w.code.add(o`const int maxSamples = 5;
float sampleAA(float p) {
vec2 dxdy = abs(vec2(dFdx(p), dFdy(p)));
float fwidth = dxdy.x + dxdy.y;
ivec2 samples = 1 + ivec2(clamp(dxdy, 0.0, float(maxSamples - 1)));
vec2 invSamples = 1.0 / vec2(samples);
float accumulator = 0.0;
for (int j = 0; j < maxSamples; j++) {
if(j >= samples.y) {
break;
}
for (int i = 0; i < maxSamples; i++) {
if(i >= samples.x) {
break;
}
vec2 step = vec2(i,j) * invSamples - 0.5;
accumulator += coverage(p + step.x * dxdy.x + step.y * dxdy.y, fwidth);
}
}
accumulator /= float(samples.x * samples.y);
return accumulator;
}`)),w.main.add(o`
    discardBySlice(vpos);
    discardByTerrainDepth();
    vec4 color = vColor;
    ${a(!D,o`color.a *= ${x(b)};`)}
    outputColorHighlightOID(color, vpos, color.rgb);
  `),S}function x(e){function t(t){return e.draped?o`coverage(vuv.${t}, texelSize)`:o`sampleAA(vuv.${t})`}switch(e.style){case 3:case 0:return t(`y`);case 4:case 1:return t(`x`);case 5:case 2:return o`1.0 - (1.0 - ${t(`x`)}) * (1.0 - ${t(`y`)})`;default:return`0.0`}}var S=Object.freeze(Object.defineProperty({__proto__:null,build:b},Symbol.toStringTag,{value:`Module`}));export{b as n,S as t};
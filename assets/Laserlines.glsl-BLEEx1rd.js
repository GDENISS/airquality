import{$O as e,$j as t,Ab as n,Bj as r,Cw as i,Ej as a,HL as o,HP as s,Nw as c,Ow as l,Qj as u,Uk as d,Vj as f,Yj as p,Zj as m,fC as h,jA as g,jw as _,kw as v,mA as y,mI as b,ok as x,pC as S,rk as C,wb as w,wj as T,xA as E,zA as D,zk as O}from"./index-CGaqQAhr.js";import{t as k}from"./Laserline.glsl-CLXmtyL2.js";var A=o(6);function j(t){let r=new i;r.include(_),r.include(k,t);let o=r.fragment;if(t.lineVerticalPlaneEnabled||t.heightManifoldEnabled)if(o.uniforms.add(new l(`maxPixelDistance`,(e,n)=>t.heightManifoldEnabled?2*n.camera.computeScreenPixelSizeAt(e.heightManifoldTarget):2*n.camera.computeScreenPixelSizeAt(e.lineVerticalPlaneSegment.origin))),o.code.add(c`float planeDistancePixels(vec4 plane, vec3 pos) {
float dist = dot(plane.xyz, pos) + plane.w;
float width = fwidth(dist);
dist /= min(width, maxPixelDistance);
return abs(dist);
}`),t.spherical){let e=(e,t,n)=>a(e,t.heightManifoldTarget,n.camera.viewMatrix),t=(e,t)=>a(e,[0,0,0],t.camera.viewMatrix);o.uniforms.add(new w(`heightManifoldOrigin`,(n,r)=>(e(z,n,r),t(H,r),f(H,H,z),T(B,H),B[3]=m(H),B)),new S(`globalOrigin`,e=>t(z,e)),new l(`cosSphericalAngleThreshold`,(e,t)=>1-Math.max(2,p(t.camera.eye,e.heightManifoldTarget)*t.camera.perRenderPixelRatio)/m(e.heightManifoldTarget))),o.code.add(c`float globeDistancePixels(float posInGlobalOriginLength) {
float dist = abs(posInGlobalOriginLength - heightManifoldOrigin.w);
float width = fwidth(dist);
dist /= min(width, maxPixelDistance);
return abs(dist);
}
float heightManifoldDistancePixels(vec4 heightPlane, vec3 pos) {
vec3 posInGlobalOriginNorm = normalize(globalOrigin - pos);
float cosAngle = dot(posInGlobalOriginNorm, heightManifoldOrigin.xyz);
vec3 posInGlobalOrigin = globalOrigin - pos;
float posInGlobalOriginLength = length(posInGlobalOrigin);
float sphericalDistance = globeDistancePixels(posInGlobalOriginLength);
float planarDistance = planeDistancePixels(heightPlane, pos);
return cosAngle < cosSphericalAngleThreshold ? sphericalDistance : planarDistance;
}`)}else o.code.add(c`float heightManifoldDistancePixels(vec4 heightPlane, vec3 pos) {
return planeDistancePixels(heightPlane, pos);
}`);if(t.pointDistanceEnabled&&(o.uniforms.add(new l(`maxPixelDistance`,(e,t)=>2*t.camera.computeScreenPixelSizeAt(e.pointDistanceTarget))),o.code.add(c`float sphereDistancePixels(vec4 sphere, vec3 pos) {
float dist = distance(sphere.xyz, pos) - sphere.w;
float width = fwidth(dist);
dist /= min(width, maxPixelDistance);
return abs(dist);
}`)),t.intersectsLineEnabled&&o.uniforms.add(new n(`perScreenPixelRatio`,e=>e.camera.perScreenPixelRatio)).code.add(c`float lineDistancePixels(vec3 start, vec3 dir, float radius, vec3 pos) {
float dist = length(cross(dir, pos - start)) / (length(pos) * perScreenPixelRatio);
return abs(dist) - radius;
}`),(t.lineVerticalPlaneEnabled||t.intersectsLineEnabled)&&o.code.add(c`bool pointIsWithinLine(vec3 pos, vec3 start, vec3 end) {
vec3 dir = end - start;
float t2 = dot(dir, pos - start);
float l2 = dot(dir, dir);
return t2 >= 0.0 && t2 <= l2;
}`),o.main.add(c`vec3 pos;
vec3 normal;
float angleCutoffAdjust;
float depthDiscontinuityAlpha;
if (!laserlineReconstructFromDepth(pos, normal, angleCutoffAdjust, depthDiscontinuityAlpha)) {
fragColor = vec4(0.0);
return;
}
vec4 color = vec4(0.0);`),t.heightManifoldEnabled){o.uniforms.add(new v(`angleCutoff`,e=>M(e)),new w(`heightPlane`,(e,t)=>L(e.heightManifoldTarget,e.renderCoordsHelper.worldUpAtPosition(e.heightManifoldTarget,z),t.camera.viewMatrix)));let e=t.spherical?c`normalize(globalOrigin - pos)`:c`heightPlane.xyz`;o.main.add(c`
      vec2 angleCutoffAdjusted = angleCutoff - angleCutoffAdjust;
      // Fade out laserlines on flat surfaces
      float heightManifoldAlpha = 1.0 - smoothstep(angleCutoffAdjusted.x, angleCutoffAdjusted.y, abs(dot(normal, ${e})));
      vec4 heightManifoldColor = laserlineProfile(heightManifoldDistancePixels(heightPlane, pos));
      color = max(color, heightManifoldColor * heightManifoldAlpha);`)}return t.pointDistanceEnabled&&(o.uniforms.add(new v(`angleCutoff`,e=>M(e)),new w(`pointDistanceSphere`,(t,n)=>e(N(t,n)))),o.main.add(c`float pointDistanceSphereDistance = sphereDistancePixels(pointDistanceSphere, pos);
vec4 pointDistanceSphereColor = laserlineProfile(pointDistanceSphereDistance);
float pointDistanceSphereAlpha = 1.0 - smoothstep(angleCutoff.x, angleCutoff.y, abs(dot(normal, normalize(pos - pointDistanceSphere.xyz))));
color = max(color, pointDistanceSphereColor * pointDistanceSphereAlpha);`)),t.lineVerticalPlaneEnabled&&(o.uniforms.add(new v(`angleCutoff`,e=>M(e)),new w(`lineVerticalPlane`,(e,t)=>P(e,t)),new h(`lineVerticalStart`,(e,t)=>F(e,t)),new h(`lineVerticalEnd`,(e,t)=>I(e,t))),o.main.add(c`if (pointIsWithinLine(pos, lineVerticalStart, lineVerticalEnd)) {
float lineVerticalDistance = planeDistancePixels(lineVerticalPlane, pos);
vec4 lineVerticalColor = laserlineProfile(lineVerticalDistance);
float lineVerticalAlpha = 1.0 - smoothstep(angleCutoff.x, angleCutoff.y, abs(dot(normal, lineVerticalPlane.xyz)));
color = max(color, lineVerticalColor * lineVerticalAlpha);
}`)),t.intersectsLineEnabled&&(o.uniforms.add(new v(`angleCutoff`,e=>M(e)),new h(`intersectsLineStart`,(e,t)=>a(z,e.lineStartWorld,t.camera.viewMatrix)),new h(`intersectsLineEnd`,(e,t)=>a(z,e.lineEndWorld,t.camera.viewMatrix)),new h(`intersectsLineDirection`,(e,t)=>(u(B,e.intersectsLineSegment.vector),B[3]=0,T(z,y(B,B,t.camera.viewMatrix)))),new l(`intersectsLineRadius`,e=>e.intersectsLineRadius)),o.main.add(c`if (pointIsWithinLine(pos, intersectsLineStart, intersectsLineEnd)) {
float intersectsLineDistance = lineDistancePixels(intersectsLineStart, intersectsLineDirection, intersectsLineRadius, pos);
vec4 intersectsLineColor = laserlineProfile(intersectsLineDistance);
float intersectsLineAlpha = 1.0 - smoothstep(angleCutoff.x, angleCutoff.y, 1.0 - abs(dot(normal, intersectsLineDirection)));
color = max(color, intersectsLineColor * intersectsLineAlpha);
}`)),o.main.add(c`fragColor = laserlineOutput(color * depthDiscontinuityAlpha);`),r}function M(e){return b(R,Math.cos(e.angleCutoff),Math.cos(Math.max(0,e.angleCutoff-o(2))))}function N(e,t){return x(K,a(G,e.pointDistanceOrigin,t.camera.viewMatrix),p(e.pointDistanceOrigin,e.pointDistanceTarget))}function P(e,t){let n=E(e.lineVerticalPlaneSegment,.5,z),i=r(z,e.renderCoordsHelper.worldUpAtPosition(n,V),T(H,e.lineVerticalPlaneSegment.vector));return T(i,i),L(e.lineVerticalPlaneSegment.origin,i,t.camera.viewMatrix)}function F(e,t){let n=u(z,e.lineVerticalPlaneSegment.origin);return e.renderCoordsHelper.setAltitude(n,0),a(n,n,t.camera.viewMatrix)}function I(e,n){let r=t(z,e.lineVerticalPlaneSegment.origin,e.lineVerticalPlaneSegment.vector);return e.renderCoordsHelper.setAltitude(r,0),a(r,r,n.camera.viewMatrix)}function L(e,t,n){return a(U,e,n),u(B,t),B[3]=0,y(B,B,n),O(U,B,W)}var R=D(),z=s(),B=g(),V=s(),H=s(),U=s(),W=d(),G=s(),K=C(),q=Object.freeze(Object.defineProperty({__proto__:null,build:j,defaultAngleCutoff:A},Symbol.toStringTag,{value:`Module`}));export{q as n,A as r,j as t};
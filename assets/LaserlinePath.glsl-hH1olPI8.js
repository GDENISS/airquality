import{Ab as e,Cw as t,DN as n,JA as r,Mw as i,Nw as a,Ow as o,dC as s,j_ as c,mI as l,rb as u,zA as d}from"./index-CGaqQAhr.js";import{t as f}from"./Laserline.glsl-CLXmtyL2.js";function p(r){let d=new t;d.include(f,r);let{vertex:p,fragment:g}=d;p.uniforms.add(new c(`modelView`,(e,{camera:t})=>n(h,t.viewMatrix,e.origin)),new s(`proj`,({camera:e})=>e.projectionMatrix),new o(`glowWidth`,(e,{camera:t})=>e.glowWidth*t.pixelRatio),new u(`pixelToNDC`,({camera:e})=>l(m,2/e.fullViewport[2],2/e.fullViewport[3]))),d.attributes.add(`start`,`vec3`),d.attributes.add(`end`,`vec3`),r.spherical&&(d.attributes.add(`startUp`,`vec3`),d.attributes.add(`endUp`,`vec3`)),d.attributes.add(`extrude`,`vec2`),d.varyings.add(`uv`,`vec2`),d.varyings.add(`vViewStart`,`vec3`),d.varyings.add(`vViewEnd`,`vec3`),d.varyings.add(`vViewSegmentNormal`,`vec3`),d.varyings.add(`vViewStartNormal`,`vec3`),d.varyings.add(`vViewEndNormal`,`vec3`);let _=!r.spherical;return p.main.add(a`
    vec3 pos = mix(start, end, extrude.x);

    vec4 viewPos = modelView * vec4(pos, 1);
    vec4 projPos = proj * viewPos;
    vec2 ndcPos = projPos.xy / projPos.w;

    // in planar we hardcode the up vectors to be Z-up */
    ${i(_,a`vec3 startUp = vec3(0, 0, 1);`)}
    ${i(_,a`vec3 endUp = vec3(0, 0, 1);`)}

    // up vector corresponding to the location of the vertex, selecting either startUp or endUp */
    vec3 up = extrude.y * mix(startUp, endUp, extrude.x);
    vec3 viewUp = (modelView * vec4(up, 0)).xyz;

    vec4 projPosUp = proj * vec4(viewPos.xyz + viewUp, 1);
    vec2 projUp = normalize(projPosUp.xy / projPosUp.w - ndcPos);

    // extrude ndcPos along projUp to the edge of the screen
    vec2 lxy = abs(sign(projUp) - ndcPos);
    ndcPos += length(lxy) * projUp;

    vViewStart = (modelView * vec4(start, 1)).xyz;
    vViewEnd = (modelView * vec4(end, 1)).xyz;

    vec3 viewStartEndDir = vViewEnd - vViewStart;

    vec3 viewStartUp = (modelView * vec4(startUp, 0)).xyz;

    // the normal of the plane that aligns with the segment and the up vector
    vViewSegmentNormal = normalize(cross(viewStartUp, viewStartEndDir));

    // the normal orthogonal to the segment normal and the start up vector
    vViewStartNormal = -normalize(cross(vViewSegmentNormal, viewStartUp));

    // the normal orthogonal to the segment normal and the end up vector
    vec3 viewEndUp = (modelView * vec4(endUp, 0)).xyz;
    vViewEndNormal = normalize(cross(vViewSegmentNormal, viewEndUp));

    // Add enough padding in the X screen space direction for "glow"
    float xPaddingPixels = sign(dot(vViewSegmentNormal, viewPos.xyz)) * (extrude.x * 2.0 - 1.0) * glowWidth;
    ndcPos.x += xPaddingPixels * pixelToNDC.x;

    // uv is used to read back depth to reconstruct the position at the fragment
    uv = ndcPos * 0.5 + 0.5;

    gl_Position = vec4(ndcPos, 0, 1);
  `),g.uniforms.add(new e(`perScreenPixelRatio`,e=>e.camera.perScreenPixelRatio)),g.code.add(a`float planeDistance(vec3 planeNormal, vec3 planeOrigin, vec3 pos) {
return dot(planeNormal, pos - planeOrigin);
}
float segmentDistancePixels(vec3 segmentNormal, vec3 startNormal, vec3 endNormal, vec3 pos, vec3 start, vec3 end) {
float distSegmentPlane = planeDistance(segmentNormal, start, pos);
float distStartPlane = planeDistance(startNormal, start, pos);
float distEndPlane = planeDistance(endNormal, end, pos);
float dist = max(max(distStartPlane, distEndPlane), abs(distSegmentPlane));
float width = fwidth(distSegmentPlane);
float maxPixelDistance = length(pos) * perScreenPixelRatio * 2.0;
float pixelDist = dist / min(width, maxPixelDistance);
return abs(pixelDist);
}`),g.main.add(a`fragColor = vec4(0.0);
vec3 dEndStart = vViewEnd - vViewStart;
if (dot(dEndStart, dEndStart) < 1e-5) {
return;
}
vec3 pos;
vec3 normal;
float angleCutoffAdjust;
float depthDiscontinuityAlpha;
if (!laserlineReconstructFromDepth(pos, normal, angleCutoffAdjust, depthDiscontinuityAlpha)) {
return;
}
float distance = segmentDistancePixels(
vViewSegmentNormal,
vViewStartNormal,
vViewEndNormal,
pos,
vViewStart,
vViewEnd
);
vec4 color = laserlineProfile(distance);
float alpha = (1.0 - smoothstep(0.995 - angleCutoffAdjust, 0.999 - angleCutoffAdjust, abs(dot(normal, vViewSegmentNormal))));
fragColor = laserlineOutput(color * alpha * depthDiscontinuityAlpha);`),d}var m=d(),h=r(),g=Object.freeze(Object.defineProperty({__proto__:null,build:p},Symbol.toStringTag,{value:`Module`}));export{p as n,g as t};
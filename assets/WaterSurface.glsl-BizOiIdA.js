import{$g as e,Bg as t,Cw as n,Eb as r,Ew as i,Ky as a,Nw as o,Ow as s,Qg as c,Qy as l,Tb as u,Ug as d,Zg as f,d_ as p,eb as m,gu as h,hj as g,hu as _,ib as v,jA as y,kw as b,mI as x,mu as S,mw as C,ob as w,pA as T,wb as E,zA as D}from"./index-CGaqQAhr.js";function O(e){e.fragment.uniforms.add(new i(`texWaveNormal`,e=>e.waveNormal),new i(`texWavePerturbation`,e=>e.wavePerturbation),new E(`waveParams`,e=>T(k,e.waveStrength,e.waveTextureRepeat,e.flowStrength,e.flowOffset)),new b(`waveDirection`,e=>x(A,e.waveDirection[0]*e.waveVelocity,e.waveDirection[1]*e.waveVelocity))),e.fragment.include(h),e.fragment.code.add(o`const vec2  FLOW_JUMP = vec2(6.0/25.0, 5.0/24.0);
vec2 textureDenormalized2D(sampler2D _tex, vec2 _uv) {
return 2.0 * texture(_tex, _uv).rg - 1.0;
}
float sampleNoiseTexture(vec2 _uv) {
return texture(texWavePerturbation, _uv).b;
}
vec3 textureDenormalized3D(sampler2D _tex, vec2 _uv) {
return 2.0 * texture(_tex, _uv).rgb - 1.0;
}
float computeProgress(vec2 uv, float time) {
return fract(time);
}
float computeWeight(vec2 uv, float time) {
float progress = computeProgress(uv, time);
return 1.0 - abs(1.0 - 2.0 * progress);
}
vec3 computeUVPerturbedWeigth(sampler2D texFlow, vec2 uv, float time, float phaseOffset) {
float flowStrength = waveParams[2];
float flowOffset = waveParams[3];
vec2 flowVector = textureDenormalized2D(texFlow, uv) * flowStrength;
float progress = computeProgress(uv, time + phaseOffset);
float weight = computeWeight(uv, time + phaseOffset);
vec2 result = uv;
result -= flowVector * (progress + flowOffset);
result += phaseOffset;
result += (time - progress) * FLOW_JUMP;
return vec3(result, weight);
}
const float TIME_NOISE_TEXTURE_REPEAT = 0.3737;
const float TIME_NOISE_STRENGTH = 7.77;
vec3 getWaveLayer(sampler2D _texNormal, sampler2D _dudv, vec2 _uv, vec2 _waveDir, float time) {
float waveStrength = waveParams[0];
vec2 waveMovement = time * -_waveDir;
float timeNoise = sampleNoiseTexture(_uv * TIME_NOISE_TEXTURE_REPEAT) * TIME_NOISE_STRENGTH;
vec3 uv_A = computeUVPerturbedWeigth(_dudv, _uv + waveMovement, time + timeNoise, 0.0);
vec3 uv_B = computeUVPerturbedWeigth(_dudv, _uv + waveMovement, time + timeNoise, 0.5);
vec3 normal_A = textureDenormalized3D(_texNormal, uv_A.xy) * uv_A.z;
vec3 normal_B = textureDenormalized3D(_texNormal, uv_B.xy) * uv_B.z;
vec3 mixNormal = normalize(normal_A + normal_B);
mixNormal.xy *= waveStrength;
mixNormal.z = sqrt(1.0 - dot(mixNormal.xy, mixNormal.xy));
return mixNormal;
}
vec4 getSurfaceNormalAndFoam(vec2 _uv, float _time) {
float waveTextureRepeat = waveParams[1];
vec3 normal = getWaveLayer(texWaveNormal, texWavePerturbation, _uv * waveTextureRepeat, waveDirection, _time);
float foam  = normals2FoamIntensity(normal, waveParams[0]);
return vec4(normal, foam);
}`)}var k=y(),A=D();function j(i){let h=new n,{vertex:y,fragment:b,varyings:x}=h,{output:T,draped:D,receiveShadows:k}=i;r(y,i),h.include(p),h.attributes.add(`position`,`vec3`),h.attributes.add(`uv0`,`vec2`);let A=new E(`waterColor`,e=>e.color);if(x.add(`vpos`,`vec3`,{invariant:!0}),y.uniforms.add(A),C(T)){if(D)return y.main.add(o`
      if (waterColor.a < ${o.float(g)}) {
        // Discard this vertex
        gl_Position = vec4(1e38, 1e38, 1e38, 1.0);
        return;
      }

      vpos = position;
      gl_Position = transformPosition(proj, view, vpos);`),b.uniforms.add(A),b.main.add(o`fragColor = waterColor;`),h;h.include(S,i),x.add(`vuv`,`vec2`),x.add(`vnormal`,`vec3`),x.add(`vtbnMatrix`,`mat3`),y.main.add(o`
      if (waterColor.a < ${o.float(g)}) {
        // Discard this vertex
        gl_Position = vec4(1e38, 1e38, 1e38, 1.0);
        return;
      }

      vuv = uv0;
      vpos = position;

      vnormal = getLocalUp(vpos, localOrigin);
      vtbnMatrix = getTBNMatrix(vnormal);
      forwardViewPosDepth((view * vec4(vpos, 1.0)).xyz);

      gl_Position = transformPosition(proj, view, vpos);
      forwardLinearDepthToReadShadowMap();`)}switch(h.include(d,i),h.include(m,i),T){case 0:case 1:h.include(e,{pbrMode:0,lightingSphericalHarmonicsOrder:2}),h.include(O),h.include(_,i),b.include(w,i),h.include(t,i),b.include(a),u(b,i),c(b),f(b),b.uniforms.add(A,new s(`timeElapsed`,({timeElapsed:e})=>e),y.uniforms.get(`view`),y.uniforms.get(`localOrigin`)).main.add(o`
        discardBySlice(vpos);
        discardByTerrainDepth();
        vec3 localUp = vnormal;
        // the created normal is in tangent space
        vec4 tangentNormalFoam = getSurfaceNormalAndFoam(vuv, timeElapsed);

        // we rotate the normal according to the tangent-bitangent-normal-Matrix
        vec3 n = normalize(vtbnMatrix * tangentNormalFoam.xyz);
        vec3 v = -normalize(vpos - cameraPosition);
        float shadow = ${k?o`1.0 - readShadowMap(vpos, linearDepth)`:`1.0`};
        vec4 vPosView = view * vec4(vpos, 1.0);
        vec4 final = vec4(getSeaColor(n, v, mainLightDirection, waterColor.rgb, mainLightIntensity, localUp, shadow, tangentNormalFoam.w, vPosView.xyz, vpos + localOrigin), waterColor.w);

        fragColor = delinearizeGamma(final);
        outputColorHighlightOID(fragColor, vpos, final.rgb);`);break;case 3:h.include(S,i),h.include(O,i),b.include(w,i),x.add(`vuv`,`vec2`),y.main.add(o`
        if (waterColor.a < ${o.float(g)}) {
          // Discard this vertex
          gl_Position = vec4(1e38, 1e38, 1e38, 1.0);
          return;
        }

        vuv = uv0;
        vpos = position;

        gl_Position = transformPosition(proj, view, vpos);`),b.uniforms.add(new s(`timeElapsed`,({timeElapsed:e})=>e)).main.add(o`discardBySlice(vpos);
vec4 tangentNormalFoam = getSurfaceNormalAndFoam(vuv, timeElapsed);
tangentNormalFoam.xyz = normalize(tangentNormalFoam.xyz);
fragColor = vec4((tangentNormalFoam.xyz + vec3(1.0)) * 0.5, tangentNormalFoam.w);`);break;case 9:h.include(l,i),y.main.add(o`
        if (waterColor.a < ${o.float(g)}) {
          // Discard this vertex
          gl_Position = vec4(1e38, 1e38, 1e38, 1.0);
          return;
        }

        vpos = position;
        gl_Position = transformPosition(proj, view, vpos);`),b.include(w,i),b.main.add(o`discardBySlice(vpos);
calculateOcclusionAndOutputHighlight();`);break;case 10:h.include(v,i),y.main.add(o`
        if (waterColor.a < ${o.float(g)}) {
          // Discard this vertex
          gl_Position = vec4(1e38, 1e38, 1e38, 1.0);
          return;
        }

        vpos = position;
        gl_Position = transformPosition(proj, view, vpos);
        forwardObjectAndLayerIdColor();`),b.include(w,i),b.main.add(o`discardBySlice(vpos);
outputObjectAndLayerIdColor();`)}return h}var M=Object.freeze(Object.defineProperty({__proto__:null,build:j},Symbol.toStringTag,{value:`Module`}));export{j as n,M as t};
import{BL as e,Cw as t,HP as n,JA as r,Jj as i,KE as a,MN as o,Nw as s,Qy as c,a_ as l,ab as u,dC as d,jb as f,kb as p,kw as m,mD as h,mI as g,mw as _,sb as v,ww as y,xN as b,zA as x}from"./index-CGaqQAhr.js";var S=class extends y{constructor(){super(...arguments),this.clipBox=h(a),this.useFixedSizes=!1,this.useRealWorldSymbolSizes=!1,this.scaleFactor=1,this.minSizePx=0,this.size=0,this.sizePx=0}get fixedSize(){return this.drawScreenSpace?this.sizePx:this.size}get screenMinSize(){return this.useFixedSizes?0:this.minSizePx}get drawScreenSpace(){return this.useFixedSizes&&!this.useRealWorldSymbolSizes}},C=class extends v{constructor(e,t,n){super(e),this.origin=e,this.isLeaf=t,this.splatSize=n}};function w(n){let r=new t,a=_(n.output),{vertex:h,fragment:v}=r;return r.vertex.include(u,n),r.attributes.add(`position`,`vec3`),r.attributes.add(`color`,`vec3`),h.uniforms.add(new p(`modelView`,(e,t)=>b(E,t.camera.viewMatrix,o(E,e.origin))),new d(`proj`,e=>e.camera.projectionMatrix),new l(`screenMinMaxSize`,(e,t,n)=>g(O,n.useFixedSizes?0:n.minSizePx*t.camera.pixelRatio,T(e.isLeaf)*t.camera.pixelRatio)),n.useFixedSizes?new m(`pointScale`,(e,t)=>g(O,e.fixedSize*t.camera.pixelRatio,t.camera.fullHeight)):new l(`pointScale`,(e,t,n)=>g(O,e.splatSize*n.scaleFactor*t.camera.pixelRatio,t.camera.fullHeight/t.camera.pixelRatio))),n.clippingEnabled?h.uniforms.add(new f(`clipMin`,(e,t,n)=>i(D,n.clipBox[0]-e.origin[0],n.clipBox[1]-e.origin[1],n.clipBox[2]-e.origin[2])),new f(`clipMax`,(e,t,n)=>i(D,n.clipBox[3]-e.origin[0],n.clipBox[4]-e.origin[1],n.clipBox[5]-e.origin[2]))):(h.constants.add(`clipMin`,`vec3`,[-e,-e,-e]),h.constants.add(`clipMax`,`vec3`,[e,e,e])),a&&r.varyings.add(`vColor`,`vec3`),h.main.add(s`
    // Move clipped points outside of clipspace
    if (position.x < clipMin.x || position.y < clipMin.y || position.z < clipMin.z ||
      position.x > clipMax.x || position.y > clipMax.y || position.z > clipMax.z) {
      gl_Position = vec4(1e038, 1e038, 1e038, 1.0);
      gl_PointSize = 0.0;
      return;
    }

    if (rejectBySlice(position)) {
      gl_Position = vec4(1e038, 1e038, 1e038, 1.0);
      gl_PointSize = 0.0;
      return;
    }

    // Position in camera space
    vec4 camera = modelView * vec4(position, 1.0);

    float pointSize = pointScale.x;
    vec4 position = proj * camera;
    ${n.drawScreenSize?s`float clampedScreenSize = pointSize;`:s`float pointRadius = 0.5 * pointSize;
           vec4 cameraOffset = camera + vec4(0.0, pointRadius, 0.0, 0.0);
           vec4 positionOffset = proj * cameraOffset;
           float radius = abs(positionOffset.y - position.y);
           float viewHeight = pointScale.y;
           // screen diameter = (2 * r / w) * (h / 2)
           float screenPointSize = (radius / position.w) * viewHeight;
           float clampedScreenSize = clamp(screenPointSize, screenMinMaxSize.x, screenMinMaxSize.y);
           // Shift towards camera, to move rendered point out of terrain i.e. to
           // the camera-facing end of the virtual point when considering it as a
           // 3D sphere.
           camera.xyz -= normalize(camera.xyz) * pointRadius * clampedScreenSize / screenPointSize;
           position = proj * camera;`}

    gl_PointSize = clampedScreenSize;
    gl_Position = position;
    ${a?s`vColor = color;`:``}`),r.include(c,n),v.main.add(s`
    vec2 vOffset = gl_PointCoord - vec2(0.5, 0.5);
    float r2 = dot(vOffset, vOffset);

    if (r2 > 0.25) {
      discard;
    }
    calculateOcclusionAndOutputHighlight();
    ${a?s`fragColor = vec4(vColor, 1.0);`:``}`),r}function T(e){return e?256:64}var E=r(),D=n(),O=x(),k=Object.freeze(Object.defineProperty({__proto__:null,PointRendererDrawParameters:C,PointRendererPassParameters:S,build:w,getMaxPointSizeScreenspace:T},Symbol.toStringTag,{value:`Module`}));export{w as a,S as i,T as n,k as r,C as t};
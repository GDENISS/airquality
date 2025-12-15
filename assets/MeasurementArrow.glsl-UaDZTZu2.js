import{Cw as e,Eb as t,Nw as n,Ow as r,hj as i,wb as a}from"./index-CGaqQAhr.js";function o(o){let s=new e,{vertex:c,fragment:l}=s;t(c,o),c.uniforms.add(new r(`width`,e=>e.width)),s.attributes.add(`position`,`vec3`),s.attributes.add(`normal`,`vec3`),s.attributes.add(`uv0`,`vec2`),s.attributes.add(`length`,`float`),s.varyings.add(`vtc`,`vec2`),s.varyings.add(`vlength`,`float`),s.varyings.add(`vradius`,`float`),c.main.add(n`vec3 bitangent = normal;
vtc = uv0;
vlength = length;
vradius = 0.5 * width;
vec4 pos = view * vec4(position + vradius * bitangent * uv0.y, 1.0);
gl_Position = proj * pos;`),l.uniforms.add(new r(`outlineSize`,e=>e.outlineSize),new a(`outlineColor`,e=>e.outlineColor),new r(`stripeLength`,e=>e.stripeLength),new a(`stripeEvenColor`,e=>e.stripeEvenColor),new a(`stripeOddColor`,e=>e.stripeOddColor));let u=1/Math.sqrt(2);return l.code.add(n`
    const float INV_SQRT2 = ${n.float(u)};

    vec4 arrowColor(vec2 tc, float len) {
      float d = INV_SQRT2 * (tc.x - abs(tc.y));
      d = min(d, INV_SQRT2 * (len - tc.x - abs(tc.y)));
      d = min(d, 1.0 - abs(tc.y));

      if (d < 0.0) {
        return vec4(0.0);
      }
      if (d < outlineSize) {
        return outlineColor;
      }
      return fract(0.5 / stripeLength * tc.x * vradius) >= 0.5 ? stripeOddColor : stripeEvenColor;
    }`),l.main.add(n`
    vec2 ntc = vec2(vtc.x / vradius, vtc.y);
    vec4 color = arrowColor(ntc, vlength / vradius);
    if (color.a < ${n.float(i)}) {
      discard;
    }
    fragColor = color;`),s}var s=Object.freeze(Object.defineProperty({__proto__:null,build:o},Symbol.toStringTag,{value:`Module`}));export{o as n,s as t};
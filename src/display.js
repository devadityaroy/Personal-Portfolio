import * as T from 'three'

// The glass, phosphor glow and project art change independently. The
// animation loop only updates the gaze, reflection and scan uniforms.
export function display(drawFace, drawGlass) {
  function layer(w, h, draw) {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    draw(canvas.getContext('2d'))
    const map = new T.CanvasTexture(canvas)
    map.anisotropy = 4
    return map
  }
  const faces = new Map()
  function expression(name) {
    if (!faces.has(name)) {
      // Keep letters bounded even when someone types the alphabet.
      if (faces.size >= 8) {
        const first = [...faces.keys()].find((key) => key !== 'smile')
        faces.get(first).dispose()
        faces.delete(first)
      }
      faces.set(
        name,
        layer(768, 608, (c) => drawFace(c, name)),
      )
    }
    return faces.get(name)
  }
  const reflections = layer(512, 384, (c) => {
    c.translate(88, 0)
    drawGlass(c)
  })
  const pictures = new Map()

  function cover(img) {
    if (pictures.has(img.src)) {
      const hit = pictures.get(img.src)
      if (uniforms.photo.value !== hit) {
        pictures.delete(img.src)
        pictures.set(img.src, hit)
      }

      return hit
    } else {
      if (pictures.size >= 3) {
        const first = pictures.keys().next().value
        pictures.get(first).dispose()
        pictures.delete(first)
      }
      pictures.set(
        img.src,
        layer(768, 608, (c) => {
          const s = Math.max(768 / img.naturalWidth, 608 / img.naturalHeight)
          const w = img.naturalWidth * s,
            h = img.naturalHeight * s
          c.drawImage(
            img,
            (768 - w) * Number(img.dataset.focus),
            (608 - h) / 2,
            w,
            h,
          )
        }),
      )
    }
    return pictures.get(img.src)
  }
  const smile = expression('smile')
  const uniforms = {
    face: { value: smile },
    glass: { value: reflections },
    photo: { value: smile },
    oldPhoto: { value: smile },
    gaze: { value: new T.Vector2() },
    glint: { value: 0 },
    scan: { value: 0 },
    switching: { value: false },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec2 pixel;
      void main(){
        pixel=vec2(uv.x,1.-uv.y)*vec2(768.,608.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 pixel;
      uniform sampler2D face,glass,photo,oldPhoto;
      uniform vec2 gaze;
      uniform float glint,scan;
      uniform bool switching;
      void main(){
        vec2 uv=vec2(pixel.x,608.-pixel.y)/vec2(768.,608.);
        float d=clamp((length(pixel-vec2(365.,306.))-10.)/460.,0.,1.);
        vec3 color=mix(vec3(53.,34.,27.),vec3(33.,24.,22.),min(d/.7,1.));
        color=mix(color,vec3(6.,4.,5.),max(0.,(d-.7)/.3))/255.;
        vec4 ink=texture2D(face,uv-vec2(gaze.x,-gaze.y)/vec2(768.,608.));
        color=mix(color,ink.rgb,ink.a);
        if(switching)color=texture2D(oldPhoto,uv).rgb;
        if(pixel.y<scan){
          color=texture2D(photo,uv).rgb;
          if(scan<608.)color=mix(color,vec3(1.,.87,.57),1.-smoothstep(4.,15.,scan-pixel.y));
        }
        vec2 g=(pixel-vec2(glint-88.,0.))/vec2(512.,384.);
        vec4 shine=texture2D(glass,vec2(g.x,1.-g.y));
        color=mix(color,shine.rgb,shine.a);
        float line=1.-smoothstep(.38,.6,abs(mod(pixel.y,4.)-.5));
        float opacity=mix(line,.25,smoothstep(1.,4.,fwidth(pixel.y)));
        gl_FragColor=vec4(color*(1.-.08*opacity),1.);
      }`,
  })
  function paint(name, x, y, glint, image, previous, power, channel) {
    if (power < 1) uniforms.face.value = expression(name)
    uniforms.gaze.value.set(x, y)
    uniforms.glint.value = glint
    uniforms.switching.value = !!(previous && power > 0 && channel < 1)
    if (uniforms.switching.value) uniforms.oldPhoto.value = cover(previous)
    if (image && power > 0) uniforms.photo.value = cover(image)
    if (!uniforms.switching.value)
      uniforms.oldPhoto.value = uniforms.photo.value
    uniforms.scan.value = image ? Math.min(power, channel) * 608 : 0
  }
  function prepare(image, renderer) {
    if (image.naturalWidth) renderer.initTexture(cover(image))
  }
  return { material, paint, prepare }
}

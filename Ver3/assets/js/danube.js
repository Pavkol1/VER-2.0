// One reversible camera move. The city is always sampled from the same
// photograph. The water and distant cloud deck have independent depth.
(() => {
  const script = document.currentScript;
  const brand = new URL('../brand/', script.src);
  const fragment = `
    precision highp float;
    uniform sampler2D city, clouds;
    uniform float aspect, pull, lift, time, blend;
    varying vec2 uv;

    void main() {
      // Preserve the landmarks' aspect ratio even on wide screens.
      float width = mix(.70, .974, pull);
      float height = min(1.0, 1.497 / aspect) * width;
      vec2 p = (uv - .5) * vec2(width, height)
             + vec2(.5, mix(1.23, .497, pull) - .774 * lift);
      // A more distant sky tilts less than the foreground. Feather the
      // join in open cloud, well above the highest spire (y = .48).
      vec2 air = vec2(.5 + (uv.x-.5)*.95 + .012*sin(.09*time),
                      .5 + (uv.y-.5)*height + .58*(1.0-lift));
      vec3 sky = texture2D(clouds, air).rgb;
      float horizon = smoothstep(.025,.31,p.y);
      if (horizon == 0.0) { gl_FragColor = vec4(sky,1.); return; }

      // Protected area includes the hills, bridge, banks and boat. Wind
      // drives small capillary ripples only on the river in front of them.
      float depth = smoothstep(.828, 1.25, p.y);
      float shore = .738 + .076*pow(abs(p.x-.55)*1.8, 3.);
      float river = smoothstep(shore,shore+.036,p.y);
      river *= smoothstep(.014,.047,length((p-vec2(.55,.809))*vec2(1.,1.4)));
      float wave = sin(116.*p.y + 6.*sin(13.*p.x+time*.41) - time*1.35)
                 + .52*sin(247.*p.y + 8.*p.x + time*1.8)
                 + .32*sin(485.*p.y + 11.*sin(21.*p.x-time*.2) + time);
      vec2 q = p;
      q.x += (1.-smoothstep(.17,.43,p.y))*.005*sin(time*.12);
      q.y += river * wave * (.00065+.002*depth);
      // Extend the near water with the photo's unoccupied bottom strip.
      // No sampled architecture appears in the reflection.
      float extra = max(0.,q.y-.94);
      q.x += (.5-p.x)*min(.5,extra*.8);
      q.x += depth * (.021*sin(p.y*18.+.22*time) + .008*sin(41.*p.y-.14*time));
      float band = abs(mod(q.y-.86, .28)-.14);
      q.y = mix(q.y,.998-band,smoothstep(.94,.997,q.y));
      vec3 rgb = texture2D(city,q).rgb;
      rgb *= 1. + river * (.015+.032*depth)*wave;
      rgb *= mix(vec3(1.),vec3(.69,.52,.36),depth);
      float gleam = exp(-12.*abs(p.x-.71)) * river;
      rgb += vec3(1.,.72,.34)*gleam*(.04+.065*max(wave,0.));
      // Resolve the warm reflections first. Let the darker pockets keep
      // showing the real coffee loop for a little longer, even in reverse.
      float coverage = 1.;
      if (blend < 1.) {
        float curl = sin(uv.x*9. + sin(uv.y*8.+time*.34) + time*.18);
        float delay = clamp(.15 + .16*(uv.y-.5) - .07*curl - .025*wave
                            - .09*gleam, 0., .33);
        coverage = smoothstep(delay, delay+.67, blend);
        // Match the espresso's dark amber before opening up to sunset.
        vec3 amber = rgb * vec3(.56,.36,.22) + vec3(.026,.008,.002);
        rgb = mix(amber, rgb, smoothstep(.18,1.,blend));
      }
      gl_FragColor = vec4(mix(sky,rgb,horizon)*coverage,coverage);
    }`;

  function renderer(canvas, images) {
    const gl = canvas.getContext('webgl', {alpha:true, premultipliedAlpha:true, antialias:false, depth:false});
    if (!gl) return null;
    const program = gl.createProgram();
    function attach(type, code) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER, `
      attribute vec2 position;
      varying vec2 uv;
      void main() {
        uv = .5 + position * vec2(.5,-.5);
        gl_Position = vec4(position,0.,1.);
      }`);
    attach(gl.FRAGMENT_SHADER, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const pos = gl.getAttribLocation(program,'position');
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    images.forEach((image,i) => {
      gl.activeTexture(gl.TEXTURE0+i);
      const target = gl.TEXTURE_2D;
      gl.bindTexture(target,gl.createTexture());
      gl.texImage2D(target,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
      for (const edge of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(target,edge,gl.CLAMP_TO_EDGE);
      gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.uniform1i(gl.getUniformLocation(program,i ? 'clouds' : 'city'),i);
    });
    const locations = ['aspect','pull','lift','time','blend'].map(k => gl.getUniformLocation(program,k));
    return (...values) => {
      gl.viewport(0,0,canvas.width,canvas.height);
      values.forEach((value,i) => gl.uniform1f(locations[i],value));
      gl.drawArrays(gl.TRIANGLES,0,3);
    };
  }

  window.createDanube = stage => {
    const canvas = stage.querySelector('.dn-camera');
    let draw, active = false, frame = 0, last = 0, clock = 0;
    let blend = 0, pull = 0, lift = 0, aspect = 1, visible = false;
    const smooth = x => {
      const t = Math.min(1,Math.max(0,x));
      return t*t*(3-2*t);
    };
    function resize() {
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      aspect = w/h;
      const scale = Math.min(devicePixelRatio, (navigator.hardwareConcurrency <= 4 ? 1280 : 1920)/w, 1280/h);
      canvas.width = Math.round(w*scale);
      canvas.height = Math.round(h*scale);
    }
    function render(now) {
      frame = 0;
      if (!active || !visible || !draw) { last = 0; return; }
      clock += Math.min(.05,(now-(last || now))/1000);
      last = now;
      draw(aspect,pull,lift,clock,blend);
      canvas.hidden = false;
      frame = requestAnimationFrame(render);
    }
    function schedule() {
      if (!frame && active && visible && draw) frame = requestAnimationFrame(render);
    }
    canvas.addEventListener('webglcontextlost', () => { draw = null; canvas.hidden = true; });
    return {
      async warm() {
        try {
          const images = await Promise.all(['danube-budapest.webp','sky-evening.webp'].map(async file => {
            const img = new Image();
            img.src = new URL(file,brand).href;
            await img.decode();
            return img;
          }));
          draw = renderer(canvas,images);
          if (!draw) return;
          resize();
          new ResizeObserver(resize).observe(stage);
          schedule();
        } catch (error) { console.warn('Using still panorama',error); }
      },
      wake(on) { active = on; schedule(); },
      move(p) {
        // Give ripples a head start before the camera reaches the boat.
        blend = Math.min(1,Math.max(0,(p-.338)/.166));
        const dissolve = smooth(blend);
        pull = smooth((p-.466)/.171);
        lift = smooth((p-.737)/.167);
        visible = dissolve > 0;
        stage.style.setProperty('--river',dissolve.toFixed(4));
        stage.style.setProperty('--wash',smooth(blend/.34).toFixed(4));
        stage.style.setProperty('--sky',lift.toFixed(4));
        stage.style.setProperty('--soft', (2.4*dissolve*(1-dissolve)).toFixed(2)+'px');
        schedule();
        return dissolve;
      }
    };
  };
})();

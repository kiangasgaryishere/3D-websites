import * as T from "./assets/three.module.min.js";
const canvas = document.querySelector("canvas");
const renderer = new T.WebGLRenderer({
  canvas,
  context: canvas.getContext("webgl2"),
  alpha: true,
  antialias: true,
});
const camera = new T.OrthographicCamera(-2.2, 2.2, 2.2, -2.2, 0.1, 20);
camera.position.z = 6;
const scene = new T.Scene();
const data = await (await fetch("assets/enamel.bin")).arrayBuffer();
const count = new Uint32Array(data, 0, 1)[0];
const geo = new T.BufferGeometry();
geo.setAttribute(
  "position",
  new T.BufferAttribute(
    Float32Array.from(new Int16Array(data, 4, count * 3), (n) => n / 15000),
    3,
  ),
);
geo.setIndex(new T.BufferAttribute(new Uint16Array(data, 4 + count * 6), 1));
geo.computeVertexNormals();
const enamel = new T.ShaderMaterial({
  vertexShader: `varying vec3 N,P;
void main(){N=normalMatrix*normal; P=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec3 N,P;
float softbox(vec3 r, vec3 c, vec2 size){
 vec2 q=(r.xy-c.xy)/size;
 return (1.-smoothstep(.5,1.,dot(q*q,q*q)))*smoothstep(-.2,.3,r.z);
}
void main(){
 vec3 n=normalize(N);
 vec3 r=reflect(vec3(0.,0.,-1.),n);
 float light=dot(n,normalize(vec3(-.62,.85,.42)));
 vec3 col=mix(vec3(.43,.61,.81),vec3(.975,.984,1.),smoothstep(-.98,.78,light));
 col+=vec3(.085,.059,.026)*smoothstep(.35,.95,n.z);
 col+=vec3(.18,.18,.2)*pow(1.-max(0.,n.z),2.);
 col+=vec3(.15,.145,.115)*smoothstep(.6,1.,n.x);
 col-=vec3(.14,.105,.06)*smoothstep(.05,.63,-P.y)*exp(-6.*P.x*P.x);
 col-=.09*smoothstep(.01,.8,n.y);col+=.24*softbox(r,vec3(-.32,.66,0.),vec2(.22,.37))+.23*softbox(r,vec3(.69,.18,0.),vec2(.098,.42));
 col+=.15*pow(max(0.,dot(r,normalize(vec3(.2,.84,-.47)))),16.);
 gl_FragColor=vec4(col,1.);
}`,
});
const tooth = new T.Mesh(geo, enamel);
scene.add(tooth);
let previous = -1;
function resize() {
  const size = Math.min(1350, canvas.clientWidth * devicePixelRatio * 1.25);
  renderer.setSize(size, size, false);
  previous = -1;
}
resize();
addEventListener("resize", resize);
function draw() {
  const s = window.phase || 0;
  if (s !== previous) {
    previous = s;
    tooth.rotation.set(0.085 * s, 0.12 * s, 0, "ZXY");
    renderer.render(scene, camera);
    canvas.style.opacity = 1;
    document.querySelector(".model img").hidden = true;
  }
  requestAnimationFrame(draw);
}
draw();

// MV Studio, il motore grafico: ogni clip diventa uno strato, gli strati si sommano sulla scheda video (WebGL2).
// Lo stesso motore disegna l'anteprima e il video esportato, quindi quello che si vede e' quello che si salva.
const VS = `#version 300 es
in vec2 p;out vec2 v;uniform mat3 uM;uniform bool uPieno;void main(){v=p;vec2 q=uPieno?p*2.-1.:(uM*vec3(p,1.)).xy;gl_Position=vec4(q,0.,1.);}`;
const TESTA = `#version 300 es
precision highp float;precision highp sampler3D;in vec2 v;out vec4 o;`;

/* uno strato: ritaglio, schermo verde, maschera, colore. Esce con alfa premoltiplicata */
const STRATO = TESTA + `
uniform sampler2D uT,uSeg;uniform sampler3D uLut;uniform vec2 uPx,uDim;uniform vec4 uTaglia,uMasc;uniform bvec2 uFlip;uniform bool uKon,uSegOn,uLutOn,uMInv;
uniform float uEsp,uCon,uSat,uTemp,uTin,uLuci,uOmb,uViv,uVig,uNit,uGra,uTempo,uOp,uKt,uKm,uKs,uMSf,uRag,uLutF,uBordo;uniform vec3 uKey,uBordoC;uniform int uMTipo;
float caso(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec2 cbcr(vec3 c){return vec2(-.1687*c.r-.3313*c.g+.5*c.b,.5*c.r-.4187*c.g-.0813*c.b);}
void main(){
 if(v.x<uTaglia.x||v.y<uTaglia.y||v.x>1.-uTaglia.z||v.y>1.-uTaglia.w)discard;
 vec2 u=vec2(uFlip.x?1.-v.x:v.x,uFlip.y?1.-v.y:v.y);vec4 t=texture(uT,u);vec3 c=t.a>0.?t.rgb/t.a:t.rgb;float a=t.a;
 if(uNit>0.){vec3 s=vec3(0.);s+=texture(uT,u+vec2(uPx.x,0.)).rgb;s+=texture(uT,u-vec2(uPx.x,0.)).rgb;s+=texture(uT,u+vec2(0.,uPx.y)).rgb;s+=texture(uT,u-vec2(0.,uPx.y)).rgb;c=clamp(c+(c-s*.25)*uNit*2.5,0.,1.);}
 if(uKon){float d=distance(cbcr(c),cbcr(uKey));float m=smoothstep(uKt,uKt+uKm+.001,d);a*=m;float sp=max(0.,1.-smoothstep(uKt,uKt+uKm+.22,d))*uKs;vec3 dir=normalize(uKey-lum(uKey)+.0001);float q=max(0.,dot(c-lum(c),dir));c-=dir*q*min(1.,sp+uKs*.35);}
 if(uSegOn){a*=smoothstep(.35,.65,texture(uSeg,u).r);}
 c*=exp2(uEsp);float l=lum(c);c+=uLuci*.5*smoothstep(.35,1.,l)*(uLuci>0.?1.-c:c);c+=uOmb*.45*(1.-smoothstep(0.,.65,l))*(uOmb>0.?(1.-c)*.7:c);
 c=(c-.5)*(1.+uCon)+.5;c.r*=1.+uTemp*.28;c.b*=1.-uTemp*.28;c.g*=1.-uTin*.2;c.rb*=1.+uTin*.08;c=max(c,0.);l=lum(c);float sa=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));c=mix(vec3(l),c,1.+uSat+uViv*(1.-sa));c=clamp(c,0.,1.);
 if(uLutOn){float n=float(textureSize(uLut,0).x);c=mix(c,texture(uLut,c*(n-1.)/n+.5/n).rgb,uLutF);}
 if(uVig!=0.){vec2 z=(v-.5)*vec2(uDim.x/uDim.y,1.);float g=smoothstep(.25,.95,length(z)*1.1);c=uVig>0.?c*(1.-g*uVig):mix(c,vec3(1.),g*-uVig);}
 if(uGra>0.)c+=(caso(floor(v*uDim/1.5)+fract(uTempo)*97.)-.5)*uGra*.35;
 vec2 px=v*uDim;
 if(uMTipo>0){vec2 m=(v-uMasc.xy)*uDim,h=uMasc.zw*uDim*.5;float s=max(.75,uMSf*min(uDim.x,uDim.y)*.5),d;if(uMTipo==1){vec2 q=abs(m)-h;d=length(max(q,0.))+min(max(q.x,q.y),0.);}else if(uMTipo==2){d=(length(m/max(h,vec2(1.)))-1.)*min(h.x,h.y);}else{d=m.y-0.;}float k=1.-smoothstep(-s,s,d);a*=uMInv?1.-k:k;}
 vec2 lo=uTaglia.xy*uDim,hi=(1.-uTaglia.zw)*uDim,ce=(lo+hi)*.5,me=(hi-lo)*.5;float r=uRag*min(me.x,me.y);vec2 q=abs(px-ce)-me+r;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r;if(uRag>0.)a*=1.-smoothstep(-.75,.75,d);if(uBordo>0.){float b=smoothstep(-uBordo-.75,-uBordo+.75,d);c=mix(c,uBordoC,b);}
 a*=uOp;o=vec4(clamp(c,0.,1.)*a,a);}`;

const SFOCA = TESTA + `uniform sampler2D uT;uniform vec2 uD;void main(){vec4 s=texture(uT,v)*.1964;s+=(texture(uT,v+uD*1.411)+texture(uT,v-uD*1.411))*.2969;s+=(texture(uT,v+uD*3.294)+texture(uT,v-uD*3.294))*.0945;s+=(texture(uT,v+uD*5.176)+texture(uT,v-uD*5.176))*.0104;o=s;}`;

const FONDI = TESTA + `uniform sampler2D uA,uB;uniform int uF;vec3 bl(vec3 b,vec3 s){if(uF==1)return b*s;if(uF==2)return 1.-(1.-b)*(1.-s);if(uF==3)return mix(2.*b*s,1.-2.*(1.-b)*(1.-s),step(.5,b));if(uF==4)return min(b+s,1.);if(uF==5)return min(b,s);if(uF==6)return max(b,s);if(uF==7)return abs(b-s);if(uF==8)return mix(b-(1.-2.*s)*b*(1.-b),b+(2.*s-1.)*(sqrt(b)-b),step(.5,s));return s;}
void main(){vec4 b=texture(uA,v),s=texture(uB,v);if(uF==0){o=s+b*(1.-s.a);return;}vec3 cs=s.a>0.?s.rgb/s.a:vec3(0.),cb=b.a>0.?b.rgb/b.a:vec3(0.);o=vec4((1.-s.a)*b.rgb+(1.-b.a)*s.rgb+s.a*b.a*bl(cb,cs),s.a+b.a*(1.-s.a));}`;

const COMUNE = `uniform vec2 uDim;uniform float uK,uTempo;float caso(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float onda(float x){float i=floor(x),f=fract(x);return mix(caso(vec2(i,1.)),caso(vec2(i+1.,1.)),f*f*(3.-2.*f));}
`;
/* effetti: un pezzo di shader ciascuno; "s(uv)" legge lo strato */
export const EFFETTI = {
  vibra: ['Tremolio', 'vec2 d=(vec2(onda(uTempo*22.),onda(uTempo*22.+40.))-.5)*.05*F;o=s((v-.5)/(1.+.05*F)+.5+d);'],
  glitch: ['Glitch', 'float t=floor(uTempo*14.),b=floor(v.y*(8.+18.*caso(vec2(t,2.))));float g=step(1.-.32*F,caso(vec2(b,t)))*(caso(vec2(t,b))-.5)*.22;vec2 u=v+vec2(g,0.);float d=(.004+abs(g)*.18)*F;vec4 a=s(u);o=vec4(s(u+vec2(d,0.)).r,a.g,s(u-vec2(d,0.)).b,a.a);'],
  rgb: ['Colori separati', 'vec2 d=(v-.5)*.035*F;vec4 a=s(v);o=vec4(s(v+d).r,a.g,s(v-d).b,max(a.a,max(s(v+d).a,s(v-d).a)));'],
  vhs: ['Videocassetta', 'vec2 u=v;u.x+=(onda(v.y*90.+uTempo*30.)-.5)*.006*F;float k=smoothstep(.06,0.,abs(fract(v.y+uTempo*.11)-.5));u.x+=k*(caso(vec2(floor(v.y*uDim.y/3.),floor(uTempo*24.)))-.5)*.05*F;vec4 a=s(u);vec3 c=vec3(s(u+vec2(.005*F,0.)).r,a.g,s(u-vec2(.006*F,0.)).b);c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),.25*F);c*=1.-.16*F*(.5+.5*sin(v.y*uDim.y*1.6));c+=(caso(floor(v*uDim/2.)+fract(uTempo)*50.)-.5)*.16*F;o=vec4(clamp(c,0.,1.)*a.a,a.a);'],
  pellicola: ['Film antico', 'float t=floor(uTempo*16.);vec2 u=v+vec2(0.,(caso(vec2(t,1.))-.5)*.012*F);vec4 a=s(u);vec3 c=vec3(dot(a.rgb,vec3(.3,.59,.11)));c=mix(a.rgb,c*vec3(1.07,.95,.74),F);c*=1.+(caso(vec2(t,3.))-.5)*.18*F;float x=caso(vec2(t,7.));c+=step(.55,caso(vec2(t,9.)))*smoothstep(.0014,0.,abs(v.x-x))*.35*F;vec2 q=vec2(caso(vec2(t,11.)),caso(vec2(t,12.)));c-=smoothstep(.012,.004,length((v-q)*vec2(uDim.x/uDim.y,1.)))*.6*F;c+=(caso(floor(v*uDim/2.)+t)-.5)*.14*F;float g=length((v-.5)*vec2(1.,.9));c*=1.-smoothstep(.35,.8,g)*F;o=vec4(clamp(c,0.,1.)*a.a,a.a);'],
  tv: ['Televisore', 'vec2 q=v-.5;vec2 u=v+q*dot(q,q)*.35*F;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.){o=vec4(0.,0.,0.,1.);return;}vec4 a=s(u);vec3 c=a.rgb;c*=1.-.3*F*(.5+.5*sin(u.y*uDim.y*2.1));float m=mod(floor(v.x*uDim.x),3.);c*=mix(vec3(1.),vec3(m<1.?1.25:.85,m==1.?1.25:.85,m>1.?1.25:.85),.6*F);o=vec4(clamp(c*1.12,0.,1.),a.a);'],
  pixel: ['Pixel', 'float n=mix(260.,24.,F);vec2 g=vec2(n,n*uDim.y/uDim.x);o=s((floor(v*g)+.5)/g);'],
  mezzo: ['Fumetto', 'float n=mix(3.,9.,F)*uDim.y/720.;vec2 p=v*uDim;mat2 r=mat2(.707,-.707,.707,.707);vec2 q=r*p/n;vec2 c=(floor(q)+.5);vec4 a=s(clamp((transpose(r)*c*n)/uDim,0.,1.));float l=dot(a.rgb,vec3(.3,.6,.1));float d=length(q-c);float k=smoothstep(.05,-.05,d-(1.-l)*.78);vec4 t=s(v);vec3 z=floor(t.rgb*4.+.5)/4.;o=vec4(mix(z*1.1+.05,vec3(.03,.05,.12),k)*t.a,t.a);'],
  bordi: ['Neon', 'vec2 e=1.6/uDim;vec3 x=s(v+vec2(e.x,0.)).rgb-s(v-vec2(e.x,0.)).rgb,y=s(v+vec2(0.,e.y)).rgb-s(v-vec2(0.,e.y)).rgb;float g=clamp(length(x)+length(y),0.,1.);vec4 a=s(v);vec3 n=.55+.45*cos(6.28*(v.x*.6+v.y*.4+uTempo*.15+vec3(0.,.33,.67)));o=vec4(mix(a.rgb,a.rgb*.1+n*g*1.9,F)*1.,a.a);o.rgb=clamp(o.rgb,0.,1.);'],
  specchio: ['Specchio', 'vec2 u=v;u.x=u.x<.5?u.x:1.-u.x;o=mix(s(v),s(u),step(.02,F));'],
  caleido: ['Caleidoscopio', 'vec2 q=(v-.5)*vec2(uDim.x/uDim.y,1.);float n=floor(3.+F*7.),a=atan(q.y,q.x)+uTempo*.15,r=length(q),k=6.2832/n;a=abs(mod(a,k)-k*.5);vec2 u=vec2(cos(a),sin(a))*r*vec2(uDim.y/uDim.x,1.)+.5;o=s(abs(1.-abs(1.-u)));'],
  pulsa: ['Battito', 'float b=pow(1.-fract(uTempo*2.),3.);o=s((v-.5)/(1.+b*.14*F)+.5);o.rgb*=1.+b*.2*F;o.rgb=min(o.rgb,vec3(o.a));'],
  acqua: ['Acqua', 'vec2 u=v+vec2(sin(v.y*24.+uTempo*3.),cos(v.x*20.+uTempo*2.4))*.011*F;o=s(u);'],
  luce: ['Luci colorate', 'vec4 a=s(v);vec2 q=vec2(.5+.55*sin(uTempo*.5),.2+.2*cos(uTempo*.7)),z=vec2(.5-.6*cos(uTempo*.4),.8);vec3 l=vec3(1.,.45,.12)*smoothstep(.75,0.,distance(v,q))+vec3(1.,.15,.4)*smoothstep(.7,0.,distance(v,z))*.7;vec3 c=1.-(1.-a.rgb)*(1.-l*.75*F);o=vec4(c*a.a,a.a);'],
  strobo: ['Stroboscopio', 'vec4 a=s(v);float f=step(.5,fract(uTempo*6.));o=vec4(mix(a.rgb,vec3(a.a),f*.85*F),a.a);'],
  fuoco: ['Fuoco al centro', 'float r=smoothstep(.18,.62,length((v-.5)*vec2(uDim.x/uDim.y,1.)))*F;vec4 c=vec4(0.);float w=0.;for(int i=0;i<32;i++){float f=float(i),a=f*2.39996,d=sqrt(f/32.)*r*.03;vec2 k=vec2(cos(a),sin(a)*uDim.x/uDim.y)*d;c+=s(v+k);w+=1.;}o=c/w;'],
  zoomv: ['Velocità', 'vec4 c=vec4(0.);for(int i=0;i<20;i++)c+=s((v-.5)*(1.-float(i)/20.*.22*F)+.5);o=c/20.;']
};
/* nei passaggi a tutto schermo v.y cresce verso l'alto */
/* transizioni: "a(uv)" la clip che esce, "b(uv)" quella che entra, uK da 0 a 1 */
export const TRANSIZIONI = {
  dissolvi: ['Dissolvenza', 'o=mix(a(v),b(v),uK);'],
  nero: ['Passa dal nero', 'vec4 n=vec4(0.,0.,0.,1.);o=uK<.5?mix(a(v),n,uK*2.):mix(n,b(v),uK*2.-1.);'],
  bianco: ['Passa dal bianco', 'vec4 n=vec4(1.);o=uK<.5?mix(a(v),n,uK*2.):mix(n,b(v),uK*2.-1.);'],
  spingisx: ['Spingi a sinistra', 'float k=e(uK);vec2 u=v+vec2(k,0.);o=u.x<1.?a(u):b(u-vec2(1.,0.));'],
  spingidx: ['Spingi a destra', 'float k=e(uK);vec2 u=v-vec2(k,0.);o=u.x>0.?a(u):b(u+vec2(1.,0.));'],
  spingisu: ['Spingi in alto', 'float k=e(uK);vec2 u=v-vec2(0.,k);o=u.y>0.?a(u):b(u+vec2(0.,1.));'],
  spingigiu: ['Spingi in basso', 'float k=e(uK);vec2 u=v+vec2(0.,k);o=u.y<1.?a(u):b(u-vec2(0.,1.));'],
  copri: ['Copri', 'float k=e(uK);vec2 u=v-vec2(1.-k,0.);vec4 x=a(v);x.rgb*=1.-.45*k;if(u.x>=0.){vec4 y=b(u);o=y+x*(1.-y.a);}else{x.rgb*=1.-.4*smoothstep(-.08,0.,u.x);o=x;}'],
  tenda: ['Tendina', 'float m=smoothstep(uK*1.04-.04,uK*1.04,v.x);o=mix(b(v),a(v),m);'],
  diagonale: ['Diagonale', 'float d=(v.x+v.y)*.5;o=mix(b(v),a(v),smoothstep(uK*1.05-.05,uK*1.05,d));'],
  cerchio: ['Cerchio', 'float d=length((v-.5)*vec2(uDim.x/uDim.y,1.)),r=e(uK)*length(vec2(uDim.x/uDim.y,1.))*.52;o=mix(b(v),a(v),smoothstep(r-.012,r+.001,d));'],
  zoom: ['Zoom', 'float k=e(uK);o=mix(a((v-.5)/(1.+k*2.2)+.5),b((v-.5)/(.45+.55*k)+.5),smoothstep(.35,.75,k));'],
  gira: ['Rotazione', 'float k=e(uK),t=(k<.5?k:k-1.)*2.4,z=1.+sin(k*3.1416)*.9;vec2 q=(v-.5)*vec2(uDim.x/uDim.y,1.);q=mat2(cos(t),-sin(t),sin(t),cos(t))*q/z*vec2(uDim.y/uDim.x,1.)+.5;q=1.-abs(1.-abs(q));o=mix(a(q),b(q),smoothstep(.42,.58,k));'],
  sfoca: ['Sfocatura', 'float w=sin(uK*3.1416)*.035;vec4 c=vec4(0.);for(int i=0;i<24;i++){float f=float(i),t=f*2.39996,d=sqrt(f/24.)*w;vec2 u=clamp(v+vec2(cos(t),sin(t)*uDim.x/uDim.y)*d,.001,.999);c+=mix(a(u),b(u),smoothstep(.3,.7,uK));}o=c/24.;'],
  frusta: ['Scatto', 'float k=e(uK),w=sin(k*3.1416)*.22;vec4 c=vec4(0.);for(int i=0;i<20;i++){float x=v.x+k*1.+(float(i)/20.-.5)*w;vec2 u=vec2(x,v.y);c+=x<1.?a(u):b(u-vec2(1.,0.));}o=c/20.;'],
  glitch: ['Glitch', 'float t=floor(uK*14.),z=sin(uK*3.1416),h=floor(v.y*22.);float g=step(1.-z*.7,caso(vec2(h,t)))*(caso(vec2(t,h))-.5)*.4*z;vec2 u=clamp(v+vec2(g,0.),.001,.999),d=vec2(.025*z,0.);bool q=caso(vec2(h,t+3.))<uK;vec4 x=q?b(u):a(u),r=q?b(u+d):a(u+d),l=q?b(u-d):a(u-d);o=vec4(r.r,x.g,l.b,x.a);'],
  pixel: ['Pixel', 'float z=sin(uK*3.1416),n=mix(400.,14.,sqrt(z));vec2 g=vec2(n,n*uDim.y/uDim.x),u=z<.02?v:(floor(v*g)+.5)/g;o=mix(a(u),b(u),smoothstep(.42,.58,uK));'],
  quadri: ['Quadretti', 'vec2 g=vec2(12.,floor(12.*uDim.y/uDim.x+.5));float r=caso(floor(v*g));o=mix(a(v),b(v),smoothstep(r*.75,r*.75+.25,uK));'],
  strisce: ['Strisce', 'float i=floor(v.y*9.),k=clamp(uK*1.6-i/9.*.6,0.,1.);k=e(k);float x=mod(i,2.)<1.?v.x:1.-v.x;o=x<k?b(v):a(v);'],
  bagliore: ['Bagliore', 'float z=sin(uK*3.1416);vec4 c=mix(a(v),b(v),smoothstep(.35,.65,uK));c.rgb=min(c.rgb+pow(z,2.)*vec3(1.,.82,.55)*(1.1-distance(v,vec2(uK,.35))*.7),vec3(1.));c.a=max(c.a,pow(z,3.));o=c;'],
  onda: ['Onda', 'float z=sin(uK*3.1416)*.08;vec2 u=clamp(v+vec2(sin(v.y*14.+uK*9.),cos(v.x*12.+uK*9.))*z,.001,.999);o=mix(a(u),b(u),smoothstep(.2,.8,uK));'],
  brucia: ['Bruciatura', 'vec2 q=v*vec2(uDim.x/uDim.y,1.)*5.;float n=0.,w=.5;for(int i=0;i<4;i++){vec2 f=floor(q),r=fract(q);r=r*r*(3.-2.*r);n+=w*mix(mix(caso(f),caso(f+vec2(1.,0.)),r.x),mix(caso(f+vec2(0.,1.)),caso(f+1.),r.x),r.y);q*=2.;w*=.5;}float d=n-uK*1.15+.05;vec4 c=d>0.?a(v):b(v);float g=smoothstep(.09,0.,abs(d))*step(.001,uK)*step(uK,.999);o=vec4(clamp(c.rgb+vec3(1.,.42,.08)*g*1.4,0.,1.),max(c.a,g));'],
  apri: ['Porta', 'float k=e(uK)*.5;if(v.x<.5-k)o=a(v+vec2(k,0.));else if(v.x>.5+k)o=a(v-vec2(k,0.));else o=b(v);']
};
const FX_FS = (corpo) => TESTA + COMUNE + `uniform sampler2D uT;uniform float F;vec4 s(vec2 u){return texture(uT,clamp(u,.5/uDim,1.-.5/uDim));}void main(){${corpo}}`;
const TR_FS = corpo => TESTA + COMUNE + `uniform sampler2D uA,uB;vec4 q(sampler2D t,vec2 u){return u.x<0.||u.y<0.||u.x>1.||u.y>1.?vec4(0.):texture(t,u);}vec4 a(vec2 u){return q(uA,u);}vec4 b(vec2 u){return q(uB,u);}float e(float x){return x<.5?4.*x*x*x:1.-pow(-2.*x+2.,3.)*.5;}void main(){${corpo}}`;

/* ---------- filtri: piccole funzioni di colore trasformate in tabelle 3D, come i file .cube ---------- */
const mix = (a, b, k) => a + (b - a) * k, lu = (r, g, b) => .2126 * r + .7152 * g + .0722 * b, cur = (x, k) => mix(x, x * x * (3 - 2 * x), k), sat = (c, k) => { const l = lu(...c); return c.map(x => mix(l, x, k)); };
export const FILTRI = {
  cinema: ['Cinema', (r, g, b) => { const l = lu(r, g, b); return sat([cur(r, .5) + (l - .4) * .14, cur(g, .5) + (l - .5) * .02, cur(b, .5) - (l - .45) * .16], 1.08); }],
  caldo: ['Caldo', (r, g, b) => [r * 1.09 + .02, g * 1.02 + .01, b * .86]], freddo: ['Freddo', (r, g, b) => [r * .88, g * .99, b * 1.1 + .02]],
  tramonto: ['Tramonto', (r, g, b) => { const l = lu(r, g, b); return [mix(r, .98, .16) * 1.03, g * .93 + .03, mix(b, .45, .2) * (.8 + l * .2)]; }],
  acceso: ['Vivace', (r, g, b) => sat([cur(r, .35), cur(g, .35), cur(b, .35)], 1.45)], pastello: ['Pastello', (r, g, b) => sat([r * .76 + .2, g * .76 + .19, b * .76 + .21], .8)],
  vintage: ['Vintage', (r, g, b) => sat([r * .92 + .07, g * .87 + .05, b * .7 + .11], .78)], pelli: ['Pellicola', (r, g, b) => [cur(r, .6) * .93 + .045, cur(g, .55) * .93 + .04, cur(b, .4) * .87 + .065]],
  sbiadito: ['Sbiadito', (r, g, b) => sat([r * .8 + .12, g * .8 + .12, b * .82 + .13], .55)], dramma: ['Drammatico', (r, g, b) => sat([cur(cur(r, .9), .35), cur(cur(g, .9), .35), cur(cur(b, .9), .35)], .72)],
  notte: ['Notte', (r, g, b) => { const l = lu(r, g, b); return [mix(r, l, .5) * .5, mix(g, l, .4) * .63 + .01, mix(b, l, .2) * .92 + .05]; }], bosco: ['Bosco', (r, g, b) => [r * .9 + .01, g * 1.02 + .02, b * .8 + .02]],
  neon: ['Neon', (r, g, b) => { const l = lu(r, g, b); return sat([r * 1.05 + (l > .5 ? .04 : .06), g * .84, b * 1.12 + .07], 1.35); }], seppia: ['Seppia', (r, g, b) => { const l = lu(r, g, b); return [l * 1.08 + .05, l * .88 + .03, l * .66 + .01]; }],
  bn: ['Bianco e nero', (r, g, b) => { const l = .32 * r + .56 * g + .12 * b; return [l, l, l]; }], noir: ['Noir', (r, g, b) => { const l = cur(cur(.42 * r + .5 * g + .08 * b, 1), .6); return [l, l, l]; }], blu: ['Blu MV', (r, g, b) => { const l = lu(r, g, b); return [mix(.01, 1, l * l), mix(.1, .87, l), mix(.3, .55 + l * .4, l)]; }]
};
export const FUSIONI = ['Normale', 'Moltiplica', 'Schermo', 'Sovrapponi', 'Somma', 'Scurisci', 'Schiarisci', 'Differenza', 'Luce soffusa'];
export function leggiCube(t) { let n = 0; const v = []; for (const r of t.split(/\r?\n/)) { const s = r.trim(); if (!s || s[0] === '#') continue; const m = s.match(/^LUT_3D_SIZE\s+(\d+)/i); if (m) { n = +m[1]; continue; } if (/^LUT_1D/i.test(s)) throw new Error('Questo file LUT non è di tipo 3D.'); const x = s.split(/\s+/).map(Number); if (x.length === 3 && x.every(isFinite)) v.push(...x); } if (n < 2 || n > 65 || v.length !== n ** 3 * 3) throw new Error('Il file LUT non è valido.'); return { n, v }; }

export class Motore {
  constructor(tela) {
    this.tela = tela; const gl = this.gl = tela.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); if (!gl) throw new Error('Questo browser non ha WebGL 2: non riesco a mostrare il video.');
    this.prog = new Map(); this.tex = new Map(); this.lut = new Map(); this.giro = 0; const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); this.libere = []; this.persa = false; this.bianca = gl.createTexture(); this.lega(0, this.bianca); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255])); this.modi(); tela.addEventListener('webglcontextlost', e => { e.preventDefault(); this.persa = true; this.suPersa?.(); });
  }
  programma(k, fs) {
    let p = this.prog.get(k); if (p) { this.gl.useProgram(p.p); return p; } const gl = this.gl, sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('shader ' + k + ': ' + gl.getShaderInfoLog(x)); return x; }, q = gl.createProgram(); gl.attachShader(q, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(q, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(q, 0, 'p'); gl.linkProgram(q); gl.useProgram(q); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const u = {}; for (let i = 0, n = gl.getProgramParameter(q, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(q, i); u[a.name] = [gl.getUniformLocation(q, a.name), a.type]; } p = { p: q, u }; this.prog.set(k, p); return p;
  }
  uni(p, o) { const gl = this.gl; for (const k in o) { const u = p.u[k]; if (!u) continue; const [l, t] = u, v = o[k]; if (t === gl.FLOAT) gl.uniform1f(l, v); else if (t === gl.INT || t === gl.BOOL || t === gl.SAMPLER_2D || t === gl.SAMPLER_3D) gl.uniform1i(l, +v); else if (t === gl.FLOAT_VEC2) gl.uniform2f(l, ...v); else if (t === gl.FLOAT_VEC3) gl.uniform3f(l, ...v); else if (t === gl.FLOAT_VEC4) gl.uniform4f(l, ...v); else if (t === gl.BOOL_VEC2) gl.uniform2i(l, +v[0], +v[1]); else if (t === gl.FLOAT_MAT3) gl.uniformMatrix3fv(l, false, v); } }
  lega(n, t, tipo) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(tipo || gl.TEXTURE_2D, t); }
  misura(w, h) { if (this.tela.width !== w || this.tela.height !== h) { this.tela.width = w; this.tela.height = h; this.libere.forEach(f => this.buttaF(f)); this.libere = []; } this.w = w; this.h = h; }
  buttaF(f) { this.gl.deleteTexture(f.t); this.gl.deleteFramebuffer(f.f); }
  prendiF(w = this.w, h = this.h) { const i = this.libere.findIndex(f => f.w === w && f.h === h); if (i >= 0) return this.libere.splice(i, 1)[0]; const gl = this.gl, t = gl.createTexture(), f = gl.createFramebuffer(); this.lega(7, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); this.modi(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; }
  rendiF(f) { if (f) { if (this.libere.length > 14) this.buttaF(this.libere.shift()); this.libere.push(f); } }
  modi(mip) { const gl = this.gl; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); }
  su(f, pulisci) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, f ? f.f : null); gl.viewport(0, 0, f ? f.w : this.w, f ? f.h : this.h); if (pulisci) { gl.clearColor(...(pulisci === true ? [0, 0, 0, 0] : pulisci)); gl.clear(gl.COLOR_BUFFER_BIT); } }
  tira() { this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4); if (window.PROVAGL) { const e = this.gl.getError(); if (e) console.error('GL ' + e + ' ' + new Error().stack); } }
  carica(k, img, vers) { // immagine o fotogramma -> texture; si ricarica solo se e' cambiata
    const gl = this.gl; let x = this.tex.get(k); if (!x) { x = { t: gl.createTexture(), v: null }; this.tex.set(k, x); } x.giro = this.giro; if (x.v !== vers) { this.lega(0, x.t); const w = img.width || img.videoWidth, h = img.height || img.videoHeight; if (x.w === w && x.h === h) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, img); else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); this.modi(); x.w = w; x.h = h; } x.v = vers; } return x;
  }
  tabella(k, dati) { // filtro o LUT -> texture 3D
    let t = this.lut.get(k); if (t) return t; const gl = this.gl; let n, a; if (dati) { n = dati.n; a = Uint8Array.from({ length: n ** 3 * 4 }, (_, i) => i % 4 === 3 ? 255 : Math.max(0, Math.min(255, Math.round(dati.v[(i >> 2) * 3 + i % 4] * 255)))); } else { const f = FILTRI[k]?.[1]; if (!f) return null; n = 25; a = new Uint8Array(n ** 3 * 4); let i = 0; for (let b = 0; b < n; b++) for (let g = 0; g < n; g++) for (let r = 0; r < n; r++) { const c = f(r / (n - 1), g / (n - 1), b / (n - 1)); for (let q = 0; q < 3; q++) a[i++] = Math.max(0, Math.min(255, Math.round(c[q] * 255))); a[i++] = 255; } }
    t = gl.createTexture(); this.lega(2, t, gl.TEXTURE_3D); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, n, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, a); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, w, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); this.lut.set(k, t); return t;
  }
  sfoca(t, w, h, r) { // r in pixel dell'uscita
    const k = Math.min(1, 6 / Math.max(r, .1), 720 / Math.max(w, h)), W = Math.max(8, Math.round(w * k)), H = Math.max(8, Math.round(h * k)), giri = Math.max(1, Math.min(6, Math.ceil(r * k / 3))), p = r * k / (giri * 2.2); let a = this.prendiF(W, H), b = this.prendiF(W, H), q = this.programma('sfoca', SFOCA), da = t; for (let i = 0; i < giri; i++) { this.su(b); this.lega(0, da); this.uni(q, { uT: 0, uD: [p / W, 0], uPieno: 1 }); this.tira(); this.su(a); this.lega(0, b.t); this.uni(q, { uD: [0, p / H] }); this.tira(); da = a.t; } this.rendiF(b); return a;
  }
  // s: { k, img, vers, w, h (misura naturale), testo, seg:{img,vers} , p:{...} , lut }
  strato(s, tempo) {
    const gl = this.gl, { w: W, h: H } = this, p = s.p, f = this.prendiF(); const x = this.carica(s.k, s.img, s.vers); gl.disable(gl.BLEND); const s0 = s.testo ? H / 1080 : Math.min(W / s.w, H / s.h), riemp = p.riempi && !s.testo ? Math.max(W / s.w, H / s.h) / s0 : 1, w = s.w * s0 * p.s * riemp, h = s.h * s0 * p.s * riemp; let sf = null, tx = x.t; if (p.sfoc > 0) { sf = this.sfoca(x.t, w, h, p.sfoc * H * .06); tx = sf.t; }
    const T = p.taglia || [0, 0, 0, 0], quad = (t, ww, hh, cx, cy, rot, u) => { const C = Math.cos(rot), S = Math.sin(rot), a = 2 / W, b = -2 / H; const pr = this.programma('strato', STRATO); this.lega(0, t); this.lega(1, s.seg ? this.carica(s.k + '§', s.seg.img, s.seg.vers).t : this.bianca); const lt = p.lut ? this.tabella('lut:' + p.lut, s.lut) : p.filtro ? this.tabella(p.filtro) : null; if (lt) this.lega(2, lt, gl.TEXTURE_3D); const key = p.kc || [0, 1, 0];
      this.uni(pr, { uPieno: 0, uM: [ww * C * a, ww * S * b, 0, -hh * S * a, hh * C * b, 0, (cx - (ww * C - hh * S) / 2) * a - 1, (cy - (ww * S + hh * C) / 2) * b + 1, 1], uT: 0, uSeg: 1, uLut: 2, uPx: [1 / x.w, 1 / x.h], uDim: [ww, hh], uTaglia: T, uFlip: [!!p.flx, !!p.fly], uKon: !!p.kon, uKey: key, uKt: p.kt ?? .12, uKm: p.km ?? .08, uKs: p.ks ?? .5, uSegOn: !!s.seg, uLutOn: !!lt, uLutF: p.lutf ?? 1, uEsp: p.esp || 0, uCon: p.con || 0, uSat: p.sat || 0, uTemp: p.temp || 0, uTin: p.tin || 0, uLuci: p.luci || 0, uOmb: p.omb || 0, uViv: p.viv || 0, uVig: p.vig || 0, uNit: p.nit || 0, uGra: p.gra || 0, uTempo: tempo % 60, uMTipo: p.mt || 0, uMasc: [p.mx ?? .5, p.my ?? .5, p.mw ?? .5, p.mh ?? .5], uMSf: p.ms ?? .02, uMInv: !!p.mi, uRag: p.rag || 0, uBordo: (p.bor || 0) * H / 1080, uBordoC: p.borc || [1, 1, 1], uOp: p.op, ...u }); this.tira(); };
    this.su(f, true); if (p.fondo && !s.testo) { const g = this.sfoca(x.t, W, H, H * .05); this.su(f); const z = Math.max(W / s.w, H / s.h) * 1.12, P = { uKon: 0, uSegOn: 0, uMTipo: 0, uRag: 0, uBordo: 0, uNit: 0, uTaglia: [0, 0, 0, 0], uEsp: (p.esp || 0) - .55 }; quad(g.t, s.w * z, s.h * z, W / 2, H / 2, 0, P); this.rendiF(g); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.su(f); }
    quad(tx, w, h, W / 2 + p.x * W, H / 2 + p.y * H, p.r * Math.PI / 180); gl.disable(gl.BLEND); this.rendiF(sf); if (p.fx && EFFETTI[p.fx] && p.fxf > 0) { const n = this.prendiF(), pr = this.programma('fx:' + p.fx, FX_FS(EFFETTI[p.fx][1])); this.su(n); this.lega(0, f.t); this.uni(pr, { uPieno: 1, uT: 0, F: p.fxf, uK: 0, uTempo: tempo % 600, uDim: [W, H] }); this.tira(); this.rendiF(f); return n; } return f;
  }
  // livello di regolazione: colore ed effetti su tutto quello che sta sotto
  regola(giu, p, tempo) { const W = this.w, H = this.h; const f = this.prendiF(), sf = p.sfoc > 0 ? this.sfoca(giu.t, W, H, p.sfoc * H * .06) : null, pr = this.programma('strato', STRATO); this.su(f, true); this.lega(0, sf ? sf.t : giu.t); this.lega(1, this.bianca); const lt = p.filtro ? this.tabella(p.filtro) : null; if (lt) this.lega(2, lt, this.gl.TEXTURE_3D);
    this.uni(pr, { uPieno: 1, uT: 0, uSeg: 1, uLut: 2, uPx: [1 / W, 1 / H], uDim: [W, H], uTaglia: [0, 0, 0, 0], uFlip: [false, false], uKon: 0, uKey: [0, 1, 0], uKt: 0, uKm: 0, uKs: 0, uSegOn: 0, uLutOn: !!lt, uLutF: p.lutf, uEsp: p.esp, uCon: p.con, uSat: p.sat, uTemp: p.temp, uTin: p.tin, uLuci: p.luci, uOmb: p.omb, uViv: p.viv, uVig: p.vig, uNit: p.nit, uGra: p.gra, uTempo: tempo % 60, uMTipo: 0, uMasc: [.5, .5, 1, 1], uMSf: 0, uMInv: 0, uRag: 0, uBordo: 0, uBordoC: [1, 1, 1], uOp: 1 }); this.tira(); this.rendiF(sf); let r = f;
    if (p.fx && EFFETTI[p.fx] && p.fxf > 0) { const q = this.programma('fx:' + p.fx, FX_FS(EFFETTI[p.fx][1])); r = this.prendiF(); this.su(r); this.lega(0, f.t); this.uni(q, { uPieno: 1, uT: 0, F: p.fxf, uK: 0, uTempo: tempo % 600, uDim: [W, H] }); this.tira(); this.rendiF(f); }
    if (p.op >= 1) return r; const n = this.prendiF(), m = this.programma('misto', TESTA + 'uniform sampler2D uA,uB;uniform float uK;void main(){o=mix(texture(uA,v),texture(uB,v),uK);}'); this.su(n); this.lega(0, giu.t); this.lega(1, r.t); this.uni(m, { uPieno: 1, uA: 0, uB: 1, uK: p.op }); this.tira(); this.rendiF(r); return n; }
  // strati dal basso in alto; { a, b, tr, k } per una transizione, { s } per una clip sola
  componi(lista, tempo, sfondo = [0, 0, 0, 1]) {
    if (this.persa) return; const gl = this.gl; this.giro++; let giu = this.prendiF(); this.su(giu, sfondo);
    for (const q of lista) { if (q.adj) { const n = this.regola(giu, q.adj, tempo); this.rendiF(giu); giu = n; continue; } let f; if (q.tr) { const vuoto = () => { const v = this.prendiF(); this.su(v, true); return v; }, A = q.a ? this.strato(q.a, tempo) : vuoto(), B = q.b ? this.strato(q.b, tempo) : vuoto(), t = TRANSIZIONI[q.tr] ? q.tr : 'dissolvi', pr = this.programma('tr:' + t, TR_FS(TRANSIZIONI[t][1])); f = this.prendiF(); this.programma('tr:' + t); this.su(f); this.lega(0, A.t); this.lega(1, B.t); this.uni(pr, { uPieno: 1, uA: 0, uB: 1, uK: q.k, uTempo: tempo % 600, uDim: [this.w, this.h] }); this.tira(); this.rendiF(A); this.rendiF(B); } else f = this.strato(q.s, tempo);
      const n = this.prendiF(), pr = this.programma('fondi', FONDI); this.su(n); this.lega(0, giu.t); this.lega(1, f.t); this.uni(pr, { uPieno: 1, uA: 0, uB: 1, uF: q.fus || 0 }); this.tira(); this.rendiF(f); this.rendiF(giu); giu = n; }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, giu.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null); gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); this.rendiF(giu);
    if (this.giro % 60 === 0) this.tex.forEach((x, k) => { if (this.giro - x.giro > 240) { gl.deleteTexture(x.t); this.tex.delete(k); } });
  }
  butta() { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); this.tex.clear(); this.prog.clear(); this.lut.clear(); this.libere = []; }
}

/* TEN21 Labs interactive backgrounds. One loop, six motifs, one cursor follower, no dependencies. Usage and options: README.md.
   Each motif is { init(s), draw(s, g, f) }. s: per-canvas state (w, h, T = jali cell in px). g: 2D context in CSS pixels.
   f: t seconds, dt, x/y eased pointer in canvas pixels, on 0..1 pointer present, stir 0..1 pointer moving,
      p 0..1 scroll progress, y0 eased scroll in px, c colours [r,g,b], dark 1..0. draw returns true while it still has motion to finish. */
(function(){
'use strict';
if(window.TEN21Bg)return;
var TAU=Math.PI*2,root=document.documentElement,list=[],less=matchMedia('(prefers-reduced-motion: reduce)'),asked=new URLSearchParams(location.search).has('still');
function calm(){return asked||less.matches}
function clamp(v,a,b){return v<a?a:v>b?b:v}
function mix(a,b,m){return a+(b-a)*m}
function smooth(v){v=clamp(v,0,1);return v*v*(3-2*v)}
function hash(i,j){var n=Math.sin(i*127.1+j*311.7+17.3)*43758.5453;return n-Math.floor(n)}
function mod(a,n){return((a%n)+n)%n}

/* ---------- Colour: read from the page's own tokens, faded when the tone changes ---------- */
var NAMES=['bg','line','action','glow','red','metal','text'],from={},to={},col={},fade=1,dark=1,probe=document.createElement('canvas').getContext('2d');
function parse(v){
  probe.fillStyle='#000';probe.fillStyle=v.trim();var s=probe.fillStyle;
  return s[0]==='#'?[1,3,5].map(function(i){return parseInt(s.substr(i,2),16)}):s.match(/[\d.]+/g).slice(0,3).map(Number);
}
function lum(c){return(c[0]*.2126+c[1]*.7152+c[2]*.0722)/255}
function blend(a,b,m){return[mix(a[0],b[0],m),mix(a[1],b[1],m),mix(a[2],b[2],m)]}
function rgba(c,a){return'rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+clamp(a,0,1).toFixed(3)+')'}
function readColours(snap){
  var cs=getComputedStyle(root);
  NAMES.forEach(function(n){from[n]=col[n]||parse(cs.getPropertyValue('--'+n)||'#888');to[n]=parse(cs.getPropertyValue('--'+n)||'#888')});
  from.dark=dark;to.dark=lum(to.bg)<.5?1:0;fade=snap?1:0;tint();
}
function tint(){var m=smooth(fade);NAMES.forEach(function(n){col[n]=blend(from[n],to[n],m)});dark=mix(from.dark,to.dark,m)}
/* A pale accent on a pale page (or the reverse) is moved toward the text colour until it can be seen */
function visible(c){for(var i=0;i<8&&Math.abs(lum(c)-lum(col.bg))<.3;i++)c=blend(c,col.text,.2);return c}

/* ---------- Shared drawing ---------- */
function lattice(T,w,h){ /* the .jali tile of site.css: 54 px square and edge-to-edge diamond on a 76 px cell */
  var P=new Path2D(),a=T*11/76,b=T*54/76,m=T/2;
  for(var y=-T;y<h+T;y+=T)for(var x=-T;x<w+T;x+=T){P.rect(x+a,y+a,b,b);P.moveTo(x,y+m);P.lineTo(x+m,y);P.lineTo(x+T,y+m);P.lineTo(x+m,y+T);P.closePath()}
  return P;
}
function pool(g,x,y,r,c,a){var G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,rgba(c,a));G.addColorStop(.45,rgba(c,a*.45));G.addColorStop(1,rgba(c,0));return G}
function diamond(g,x,y,r){g.moveTo(x-r,y);g.lineTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.closePath()}

/* The cursor follower, drawn over every motif: hairlines across the canvas, small ticks near the cursor, pointers at the edges */
function crosshair(g,s,f,k){
  var x=f.x,y=f.y,w=s.w,h=s.h,T=s.T,i,c=s.m.film?blend(f.c.action,blend(f.c.glow,f.c.text,.55),f.dark):f.c.action; /* green on the green film would be lost */
  g.lineWidth=1;g.strokeStyle=rgba(c,mix(.24,.3,f.dark)*k);g.beginPath();g.moveTo(0,y);g.lineTo(x-7,y);g.moveTo(x+7,y);g.lineTo(w,y);g.moveTo(x,0);g.lineTo(x,y-7);g.moveTo(x,y+7);g.lineTo(x,h);g.stroke();
  g.strokeStyle=g.fillStyle=rgba(c,.8*k);g.beginPath();diamond(g,x,y,7);
  for(i=1;i<13;i++){var l=(i%4?3:6)*(1-i/16),z=7+i*T/8;g.moveTo(x-z,y-l);g.lineTo(x-z,y+l);g.moveTo(x+z,y-l);g.lineTo(x+z,y+l);g.moveTo(x-l,y-z);g.lineTo(x+l,y-z);g.moveTo(x-l,y+z);g.lineTo(x+l,y+z)}
  g.stroke();g.beginPath();
  g.moveTo(x,h-15);g.lineTo(x-4,h-22);g.lineTo(x+4,h-22);g.moveTo(15,y);g.lineTo(22,y-4);g.lineTo(22,y+4);g.moveTo(w-15,y);g.lineTo(w-22,y-4);g.lineTo(w-22,y+4);g.fill();
}

var motifs={

/* ---------- cursor: only the follower. Added to the page by itself when no page-level canvas is there (the landing) ---------- */
cursor:{bare:true,init:function(){},draw:function(){}},

/* ---------- jali: a pool of patterned light that follows the cursor over the film ---------- */
jali:{
  film:true,
  init:function(s){
    s.T=clamp(s.w/22,50,104);
    var n=Math.round(s.T*2),tile=function(bars){ /* the openings of the screen in the film: octagons with crosses between them */
      var c=document.createElement('canvas'),q=document.createElement('canvas');c.width=c.height=q.width=q.height=n;
      var g=q.getContext('2d'),u=n/76,o=26*u,k=o*.4142,i,cx=n/2;
      g.beginPath();[[-k,-o],[k,-o],[o,-k],[o,k],[k,o],[-k,o],[-o,k],[-o,-k]].forEach(function(v){g.lineTo(cx+v[0],cx+v[1])});g.closePath();
      [[0,0],[n,0],[0,n],[n,n]].forEach(function(v){var L=21*u,W=4.6*u;g.rect(v[0]-L,v[1]-W,L*2,W*2);g.rect(v[0]-W,v[1]-L,W*2,L*2)});g.fill();
      if(bars){g.globalCompositeOperation='source-out';g.fillRect(0,0,n,n)}
      g=c.getContext('2d');g.globalCompositeOperation='lighter';g.globalAlpha=1/12; /* soft edge by twelve small offsets: ctx.filter is missing in Safari */
      for(i=0;i<12;i++){var a=i*TAU/12,r=(i%2?2.6:1.2)*u,dx=Math.cos(a)*r,dy=Math.sin(a)*r;for(var X=-1;X<2;X++)for(var Y=-1;Y<2;Y++)g.drawImage(q,dx+X*n,dy+Y*n)}
      return c;
    };
    s.holes=s.g.createPattern(tile(false),'repeat');s.bars=s.g.createPattern(tile(true),'repeat');s.u=s.T/n;
  },
  draw:function(s,g,f){
    var w=s.w,h=s.h,sh=f.dark<.5,vis=Math.abs(f.dark*2-1),d=Math.sin(f.t*.11),e=Math.cos(f.t*.083);
    var x=mix(w*(w<900?.5:.47)+d*w*.03,f.x,f.on),y=mix(h*(w<900?.74:.62)+e*h*.03,f.y,f.on)+f.p*h*.1*(1-f.on);
    var R=clamp(Math.sqrt(w*h)*.34,210,760);
    /* the light stands behind the screen at the right; moving toward it steepens the cast shadow, scrolling lowers the sun */
    var away=clamp((w*.86-x)/w,-.2,1),sx=1+away*.16+f.p*.28,sy=.98+f.p*.95+(y/h-.5)*.16,skew=-(.2+away*.38+f.p*.5)+d*.02;
    var pat=sh?s.bars:s.holes,u=s.u;
    pat.setTransform(new DOMMatrix([sx*u,skew*u,0,sy*u,w*.86-(x-w*.5)*.17+f.p*w*.12+d*9,h*.2-(y-h*.5)*.17+f.p*h*.42+e*7]));
    g.fillStyle=pat;g.fillRect(x-R,y-R,R*2,R*2);
    g.globalCompositeOperation='source-in';
    var G=g.createRadialGradient(x,y,0,x,y,R),A=(sh?.13:.3)*vis,c1=sh?blend(f.c.text,f.c.action,.45):blend(f.c.glow,[255,255,255],.12),c2=sh?f.c.action:f.c.action;
    G.addColorStop(0,rgba(c1,A));G.addColorStop(.4,rgba(blend(c1,c2,.5),A*.62));G.addColorStop(.75,rgba(c2,A*.18));G.addColorStop(1,rgba(c2,0));
    g.fillStyle=G;g.fillRect(x-R,y-R,R*2,R*2);
    g.globalCompositeOperation='destination-over';g.fillStyle=pool(g,x,y,R,sh?f.c.text:f.c.glow,(sh?.025:.07)*vis);g.fillRect(x-R,y-R,R*2,R*2);
    g.globalCompositeOperation='source-over';
    var b=s.el.parentNode,m=sh?'shade':'light';if(s.blend!==m&&b&&b.classList.contains('backdrop'))b.dataset.blend=s.blend=m;
  }
},

/* ---------- stars: spoke stars on the lattice, opening near the cursor and in a wave on scroll ---------- */
stars:{
  init:function(s){s.path=lattice(s.T,s.w,s.h)},
  draw:function(s,g,f){
    var T=s.T,off=f.y0*.14+f.t*1.2,oy=mod(-off,T),row=Math.floor(-off/T),i,j,k,b,B=[[],[],[],[],[]];
    g.lineWidth=1;g.save();g.translate(0,oy);g.strokeStyle=rgba(f.c.line,mix(.34,.24,f.dark));g.stroke(s.path);
    if(f.on>.01){g.strokeStyle=pool(g,f.x,f.y-oy,T*4.2,f.c.metal,.32*f.on);g.stroke(s.path)}g.restore();
    for(j=-1;j<s.h/T+1;j++)for(i=0;i<s.w/T;i++){
      var J=j-row-1;if(hash(i,J)>.2)continue;
      var x=(i+.5)*T,y=(j+.5)*T+oy,dx=x-f.x,dy=y-f.y,near=f.on*Math.exp(-(dx*dx+dy*dy)/(T*T*7));
      var wave=Math.pow(.5+.5*Math.cos((x+y*.7)/(T*4.2)-f.y0*.0042-f.t*.09),3),open=clamp(.16+wave*.55+near*.75,0,1);
      B[Math.min(4,open*5|0)].push(x,y,open,hash(J,i)*.4+near*.8+wave*.35+f.t*.02);
    }
    for(b=0;b<5;b++){if(!B[b].length)continue;g.beginPath();
      for(k=0;k<B[b].length;k+=4){var o=B[b][k+2],r=T*(.13+.3*o),a0=B[b][k+3];
        for(i=0;i<16;i++){var a=a0+i*TAU/16,long=i%2===0,C=Math.cos(a),S=Math.sin(a),r0=r*(long?.17:.3)*(.6+o*.7),r1=r*(long?1:.66);
          g.moveTo(B[b][k]+C*r0,B[b][k+1]+S*r0);g.lineTo(B[b][k]+C*r1,B[b][k+1]+S*r1)}}
      g.strokeStyle=rgba(f.c.metal,(.2+b*.105)*mix(1.2,.85,f.dark));g.stroke()}
  }
},

/* ---------- route: a loose street grid, two places, and the way between them ---------- */
route:{
  init:function(s){
    var T=s.T*1.15,w=s.w,h=s.h,R=Math.hypot(w,h)/2+T*2,an=-.3,C=Math.cos(an),S=Math.sin(an),U=[],V=[],i,v;
    s.C=C;s.S=S;for(v=-R,i=0;v<R;i++,v+=T*(.62+hash(i,3)*.95))U.push(v);for(v=-R,i=0;v<R;i++,v+=T*(.55+hash(i,8)*.8))V.push(v);
    function near(L,q){var m=0;L.forEach(function(o,n){if(Math.abs(o-q)<Math.abs(L[m]-q))m=n});return m}
    var dx=w*(w<700?.33:.31),dy=h*.2,a=[near(U,-dx*C-dy*S),near(V,dx*S-dy*C)],b=[near(U,dx*C+dy*S),near(V,-dx*S+dy*C)];
    var grid=new Path2D(),walk=[],p=a.slice();
    function street(L,M,lo,hi,put){L.forEach(function(q,n){var x0=-R,x1=R,z=hash(n,lo+hi);
      if((n<Math.min(lo,hi)||n>Math.max(lo,hi))&&z<.45){if(z<.22)x0=M[M.length*(.25+z)|0];else x1=M[M.length*(.4+z)|0]}put(q,x0,x1)})}
    street(U,V,a[0],b[0],function(q,x0,x1){grid.moveTo(q,x0);grid.lineTo(q,x1)});street(V,U,a[1],b[1],function(q,x0,x1){grid.moveTo(x0,q);grid.lineTo(x1,q)});
    s.grid=grid;s.U=U;s.V=V;s.R=R;walk.push([U[p[0]],V[p[1]]]);
    for(i=0;(p[0]!==b[0]||p[1]!==b[1])&&i<200;i++){ /* walk the blocks, turning now and then */
      var du=Math.abs(b[0]-p[0]),dv=Math.abs(b[1]-p[1]),axis=hash(i,21)<du/(du+dv)?0:1;p[axis]+=Math.sign(b[axis]-p[axis]);walk.push([U[p[0]],V[p[1]]])}
    s.walk=walk;s.len=0;for(i=1;i<walk.length;i++)s.len+=Math.hypot(walk[i][0]-walk[i-1][0],walk[i][1]-walk[i-1][1]);
  },
  draw:function(s,g,f){
    var W=s.walk,i,ox=s.w/2+Math.sin(f.t*.07)*6,oy=s.h/2+Math.cos(f.t*.06)*5-(f.p-.5)*s.h*.09,C=s.C,S=s.S,mx=f.x-ox,my=f.y-oy,x=mx*C+my*S,y=-mx*S+my*C;
    g.save();g.translate(ox,oy);g.rotate(Math.atan2(S,C));g.lineWidth=1;
    g.strokeStyle=rgba(f.c.line,mix(.55,.36,f.dark));g.stroke(s.grid);
    if(f.on>.01){g.strokeStyle=pool(g,x,y,s.T*3.6,f.c.metal,mix(.75,.5,f.dark)*f.on);g.stroke(s.grid)}
    var left=s.len*smooth(.14+f.p*.92),px=W[0][0],py=W[0][1];
    g.beginPath();g.moveTo(px,py);for(i=1;i<W.length&&left>0;i++){var d=Math.hypot(W[i][0]-px,W[i][1]-py),m=Math.min(1,left/d);px+=(W[i][0]-px)*m;py+=(W[i][1]-py)*m;g.lineTo(px,py);left-=d}
    g.lineWidth=1.5;g.lineJoin='round';g.strokeStyle=rgba(f.c.action,mix(.5,.6,f.dark));g.stroke();
    g.beginPath();g.arc(px,py,2.6,0,TAU);g.fillStyle=rgba(f.c.action,.85);g.fill();
    g.rotate(-Math.atan2(S,C)); /* the two marks stand upright: diamond and dot from the trace border */
    [W[0],W[W.length-1]].forEach(function(q,n){var X=q[0]*C-q[1]*S,Y=q[0]*S+q[1]*C,r=9+Math.sin(f.t*.5+n*3)*.8,on=n?smooth((f.p-.84)/.12):1;
      g.lineWidth=1.25;g.strokeStyle=rgba(f.c.metal,.45+.4*on);g.beginPath();diamond(g,X,Y,r);diamond(g,X,Y,r+6+on*2);g.stroke();
      g.fillStyle=rgba(f.c.red,.25+.65*on);g.beginPath();g.arc(X,Y,2.4,0,TAU);g.fill()});
    g.restore();
  }
},

/* ---------- plan: a drawing sheet on which the lattice is put together ---------- */
plan:{
  init:function(s){
    var T=s.T,w=s.w,h=s.h,x,y,i,G=s.minor=new Path2D(),M=s.major=new Path2D();s.cells=[];
    for(x=0;x<=w;x+=T){G.moveTo(x,0);G.lineTo(x,h)}for(y=0;y<=h;y+=T){G.moveTo(0,y);G.lineTo(w,y)}
    for(x=0,i=0;x<=w;x+=T/8,i++){var a=i%8?i%4?4:8:14;M.moveTo(x,h);M.lineTo(x,h-a)}
    for(y=0,i=0;y<=h;y+=T/8,i++){a=i%8?i%4?4:8:14;M.moveTo(0,y);M.lineTo(a,y);M.moveTo(w,y);M.lineTo(w-a,y)}
    for(y=T*2;y<h;y+=T*2)for(x=T*2;x<w;x+=T*2){M.moveTo(x-5,y);M.lineTo(x+5,y);M.moveTo(x,y-5);M.lineTo(x,y+5)}
    for(y=0;y<h;y+=T)for(x=0;x<w;x+=T){var far=clamp((w-x-T)/w*1.05,0,1)*.62+Math.abs((y+T/2)/h-.62)*.42;s.cells.push({x:x,y:y,at:far+hash(x/T|0,y/T|0)*.34})}
    s.cells.sort(function(a,b){return a.at-b.at});s.cells.length=Math.ceil(s.cells.length*.46);
  },
  draw:function(s,g,f){
    var T=s.T,w=s.w,h=s.h,n=s.cells.length,q=(.1+f.p*.95)*n,done=new Path2D(),i,a=T*11/76,m=T/2,x,y;
    g.lineWidth=1;g.strokeStyle=rgba(f.c.line,mix(.36,.22,f.dark));g.stroke(s.minor);g.strokeStyle=rgba(f.c.metal,mix(.5,.32,f.dark));g.stroke(s.major);
    g.strokeStyle=rgba(blend(f.c.line,f.c.action,.45),mix(.5,.62,f.dark));g.beginPath();
    for(i=0;i<n&&i<q;i++){var c=s.cells[i],k=clamp((q-i)/5,0,1);x=c.x;y=c.y;
      if(k>=1){done.rect(x+a,y+a,T-2*a,T-2*a);done.moveTo(x,y+m);done.lineTo(x+m,y);done.lineTo(x+T,y+m);done.lineTo(x+m,y+T);done.closePath();continue}
      var e=smooth(k*1.8),o=smooth(k*1.8-.8),r=(T/2-a)*e;g.rect(x+m-r,y+m-r,r*2,r*2); /* the square opens, then the diamond closes round it */
      if(o>0){g.moveTo(x,y+m);g.lineTo(x+m*o,y+m-m*o);g.moveTo(x+m,y);g.lineTo(x+m+m*o,y+m*o);g.moveTo(x+T,y+m);g.lineTo(x+T-m*o,y+m+m*o);g.moveTo(x+m,y+T);g.lineTo(x+m-m*o,y+T-m*o)}}
    g.stroke();g.stroke(done);
    if(f.on>.01){g.strokeStyle=pool(g,f.x,f.y,T*2.6,f.c.action,.5*f.on);g.stroke(done)}
  }
},

/* ---------- thread: the trace border let loose; strings that lean to the cursor and settle ---------- */
thread:{
  init:function(s){var n=s.h<620?4:5,old=s.str||[];s.str=[];for(var i=0;i<n;i++)s.str.push({y:(i+.72)/(n+.44),tilt:(hash(i,5)-.5)*.09,a:old[i]?old[i].a:0,v:0,kick:0});s.cx=s.cx==null?s.w/2:s.cx},
  draw:function(s,g,f){
    var w=s.w,h=s.h,gap=24*clamp(s.T/76,.85,1.3),reach=h*.24,busy=false,line=new Path2D(),dia=new Path2D(),dot=new Path2D(),L=clamp(w*.2,130,520);
    s.cx+=((f.on>.02?f.x:w/2)-s.cx)*(1-Math.exp(-f.dt*6));
    s.str.forEach(function(q,i){
      var y0=h*(.5+(q.y-.5)*(1+f.p*.22))-(f.p-.5)*h*.05*(i%2?1:-1),mid=y0+(s.cx/w-.5)*q.tilt*w,d=f.y-mid,aim=f.on*d*Math.exp(-d*d/(reach*reach))*.62;
      for(var n=0;n<3;n++){q.v+=((aim-q.a)*70-q.v*4.6)*f.dt/3;q.a+=q.v*f.dt/3}
      if(Math.abs(q.v)>1.2||Math.abs(aim-q.a)>.6)busy=true;
      function at(x){var e=(x-s.cx)/L;return y0+(x/w-.5)*q.tilt*w+q.a*Math.exp(-e*e)*Math.min(1,Math.sin(Math.PI*clamp(x/w,0,1))*2.2)+Math.sin(x*.0042+f.t*.22+i*1.9+f.y0*.0016)*h*.011}
      line.moveTo(-8,at(-8));for(var x=8;x<w+16;x+=16)line.lineTo(x,at(x));
      var slide=(i%2?-1:1)*(f.y0*.1+f.t*2)+i*17,k=-Math.floor(slide/gap)-1;
      for(x=mod(slide,gap)-gap;x<w+gap;x+=gap,k++){var even=mod(k,2)===0,y=at(x);if(even)diamond(dia,x,y,5.2);else{dot.moveTo(x+1.9,y);dot.arc(x,y,1.9,0,TAU)}}
    });
    g.lineWidth=1;g.strokeStyle=rgba(f.c.metal,mix(.42,.24,f.dark));g.stroke(line);
    g.fillStyle=rgba(f.c.bg,1);g.fill(dia);g.lineWidth=1.1;g.strokeStyle=rgba(f.c.metal,mix(.8,.5,f.dark));g.stroke(dia);
    g.fillStyle=rgba(f.c.red,mix(.6,.8,f.dark));g.fill(dot);
    if(f.on>.01){g.strokeStyle=pool(g,f.x,f.y,L*1.1,f.c.glow,mix(.5,.6,f.dark)*f.on);g.stroke(line);g.stroke(dia)}
    return busy;
  }
},

/* ---------- field: dots in the product's colour, a soft ripple, nothing more ---------- */
field:{
  init:function(s){var a=s.opts.accent||s.el.dataset.accent;s.accent=a?parse(a):null;s.n=6;s.gap=s.T/2},
  draw:function(s,g,f){
    var P=s.gap,c=visible(s.accent||f.c.action),ox=mod(Math.sin(f.t*.05)*P*.5,P),off=f.y0*.09+f.t*.9,oy=mod(-off,P*2),R=P*6.5,B=[],i,b,k,x,y,row=0;
    for(i=0;i<s.n;i++)B.push([]);
    for(y=oy-P*2;y<s.h+P;y+=P,row++)for(x=ox-P+(row%2?P/2:0);x<s.w+P;x+=P){
      var dx=x-f.x,dy=y-f.y,d=Math.sqrt(dx*dx+dy*dy),slow=.5+.5*Math.sin(x*.0031+(y+off)*.0043-f.t*.16-f.y0*.0016),v=.1+slow*.26,X=x,Y=y;
      if(f.on>.01&&d<R*2){var fall=Math.exp(-d*d/(R*R*.55))*f.on,wv=Math.sin(d/P*1.25-f.t*3.4)*fall*(.25+.75*f.stir);v+=fall*.42+wv*.3;if(d>1){X+=dx/d*wv*4.5;Y+=dy/d*wv*4.5}}
      B[clamp(v*s.n|0,0,s.n-1)].push(X,Y);
    }
    for(b=0;b<s.n;b++){if(!B[b].length)continue;var z=1.9+b*.42;g.beginPath();
      for(k=0;k<B[b].length;k+=2){x=B[b][k];y=B[b][k+1];if(b<3)g.rect(x-z/2,y-z/2,z,z);else diamond(g,x,y,z*.78)}
      g.fillStyle=rgba(c,(.2+b*.1)*mix(1.2,1,f.dark));g.fill()}
  }
}};

/* ---------- Input ---------- */
var P={x:0,y:0,tx:0,ty:0,on:0,want:0,stir:0,moved:-1e9},scroll={y:0,ty:0,max:1},time=40,last=0,raf=0,timer=0,cost=[],listening=false;
function onMove(e){
  if(e.pointerType==='touch')return;P.tx=e.clientX;P.ty=e.clientY;P.want=1;P.moved=performance.now();
  if(P.on<.03){P.x=P.tx;P.y=P.ty}kick();
}
function onLeave(){P.want=0;kick()}
function onScroll(){scroll.ty=window.scrollY;kick()}
function measure(){
  scroll.max=Math.max(1,root.scrollHeight-innerHeight);scroll.ty=window.scrollY;
  list.forEach(function(s){s.top=s.fixed?0:s.el.getBoundingClientRect().top+window.scrollY;s.left=s.fixed?0:s.el.getBoundingClientRect().left});
}
var pageSize=new ResizeObserver(function(){measure();calm()?still():kick()});
var seen=new IntersectionObserver(function(es){es.forEach(function(e){var s=find(e.target);if(s)s.on=e.isIntersecting});kick()},{rootMargin:'60px'});
var sizes=new ResizeObserver(function(es){es.forEach(function(e){var s=find(e.target);if(s)size(s)});measure();calm()?still():kick()});
function find(el){for(var i=0;i<list.length;i++)if(list[i].el===el)return list[i]}
function listen(on){
  if(on===listening)return;listening=on;var m=on?'addEventListener':'removeEventListener';
  window[m]('pointermove',onMove,{passive:true});window[m]('scroll',onScroll,{passive:true});root[m]('pointerleave',onLeave);window[m]('blur',onLeave);document[m]('visibilitychange',kick);
  if(on)pageSize.observe(document.body);else pageSize.disconnect();
}

/* ---------- Size: at most 1.5 device pixels, and never more than 8 million in one canvas ---------- */
function size(s){
  var w=s.el.clientWidth,h=s.el.clientHeight;if(!w||!h){s.w=0;return}
  var r=Math.min(devicePixelRatio||1,s.opts.finest||1.5,Math.sqrt(8e6/(w*h)));if(s.w===w&&s.h===h&&s.r===r)return;
  s.w=w;s.h=h;s.r=r;s.el.width=Math.round(w*r);s.el.height=Math.round(h*r);s.T=76*clamp(Math.pow(w*h/1296000,.35),.82,1.5);s.m.init(s);
  if(s.first){s.first=false;requestAnimationFrame(function(){s.el.classList.add('bg-on')})}
}
/* The one canvas that shows the follower: under the pointer, a hero before the page layer */
function holder(){
  var best=null;list.forEach(function(s){
    if(!s.on||!s.w||s.off)return;var x=P.x-(s.left||0),y=P.y-(s.fixed?0:s.top-scroll.ty);
    if(x>=0&&y>=0&&x<=s.w&&y<=s.h&&(!best||best.fixed&&!s.fixed))best=s});return best;
}
function paint(s,quiet,dt){
  var top=s.fixed?0:s.top-scroll.y,p=s.fixed?scroll.y/scroll.max:(scroll.y-s.top+Math.min(s.top,innerHeight))/(s.h+Math.min(s.top,innerHeight));
  var f=quiet?{t:40,dt:0,x:0,y:0,on:0,stir:0,p:s.name==='jali'?.12:s.name==='route'?1:.8,y0:260}:{t:time,dt:dt,x:P.x-(s.left||0),y:P.y-top,on:smooth(P.on),stir:P.stir,p:clamp(p,0,1),y0:scroll.y};
  f.c=col;f.dark=dark;s.g.setTransform(s.r,0,0,s.r,0,0);s.g.clearRect(0,0,s.w,s.h);
  var busy=s.m.draw(s,s.g,f),k=f.on*s.cur;
  if(!s.fixed){var G=s.g.createLinearGradient(0,s.h*.7,0,s.h);G.addColorStop(0,'#000');G.addColorStop(1,'rgba(0,0,0,0)');s.g.globalCompositeOperation='destination-in';s.g.fillStyle=G;s.g.fillRect(0,0,s.w,s.h);s.g.globalCompositeOperation='source-over'} /* a hero drawing ends softly; the follower does not */
  s.blank=k<.004;if(!s.blank)crosshair(s.g,s,f,k);return busy;
}

var rest=0;function hold(ms){rest=Math.max(rest,performance.now()+ms)}
/* ---------- One loop. Full rate while something moves, 12 a second when still, off when nothing is on screen ---------- */
function frame(now){
  raf=0;if(document.hidden||calm())return;
  if(now<rest){timer=setTimeout(function(){timer=0;raf=requestAnimationFrame(frame)},rest-now+8);last=now;return} /* held still while the page scrolls, where drawing is slow */
  var dt=Math.min(.09,Math.max(.001,(now-last)/1000)),e=1-Math.exp(-dt*6.5),busy=false,drawn=0,t0=performance.now();last=now;time+=dt;
  P.x+=(P.tx-P.x)*e;P.y+=(P.ty-P.y)*e;P.on+=(P.want-P.on)*(1-Math.exp(-dt*(P.want?3.2:1.8)));P.stir+=((now-P.moved<140?1:0)-P.stir)*(1-Math.exp(-dt*2.4));
  scroll.y+=(scroll.ty-scroll.y)*(1-Math.exp(-dt*8));if(Math.abs(scroll.ty-scroll.y)<.3)scroll.y=scroll.ty;
  if(fade<1){fade=Math.min(1,fade+dt/.7);tint();busy=true}
  if(Math.abs(P.tx-P.x)+Math.abs(P.ty-P.y)>.4||Math.abs(P.want-P.on)>.01||P.stir>.02||scroll.y!==scroll.ty)busy=true;
  var held=holder();
  list.forEach(function(s){
    if(!s.on||!s.w)return;var want=s===held?1:0;s.cur+=(want-s.cur)*(1-Math.exp(-dt*9));if(Math.abs(want-s.cur)<.01)s.cur=want;else busy=true;
    if(s.m.bare&&s.blank&&P.on*s.cur<.004)return; /* nothing to show, nothing to draw */
    drawn++;if(paint(s,false,dt))busy=true});
  if(drawn){cost.push(performance.now()-t0);if(cost.length>90)cost.shift()}else if(!busy)return;
  if(busy)raf=requestAnimationFrame(frame);else timer=setTimeout(function(){timer=0;raf=requestAnimationFrame(frame)},75);
}
function kick(){
  if(calm()||document.hidden||raf||!list.some(function(s){return s.on&&s.w}))return;
  if(timer){clearTimeout(timer);timer=0}raf=requestAnimationFrame(frame);
}
function still(){list.forEach(function(s){if(s.w)paint(s,true,0)})}

/* ---------- Mount ---------- */
function mount(el,name,opts){
  if(typeof el==='string')el=document.querySelector(el);if(!el||!el.getContext)return null;
  name=name||el.dataset.bg;if(!motifs[name]){console.warn('TEN21Bg: no motif "'+name+'"');return null}
  unmount(el);if(!col.bg)readColours(true);opts=opts||{};
  var box=el.parentElement,s={el:el,name:name,m:motifs[name],opts:opts,g:el.getContext('2d'),w:0,h:0,on:false,first:true,cur:0,blank:false,off:(opts.cursor||el.dataset.cursor)==='off',fixed:!!box&&getComputedStyle(box).position==='fixed'};
  el.setAttribute('aria-hidden','true');var k=opts.strength||el.dataset.strength;if(k)el.style.setProperty('--bg-strength',k);
  if(!list.length){scroll.y=scroll.ty=window.scrollY}
  list.push(s);listen(true);size(s);measure();if(calm())still();sizes.observe(el);seen.observe(el);return el;
}
function unmount(el){
  var s=find(el);if(!s)return;list.splice(list.indexOf(s),1);sizes.unobserve(el);seen.unobserve(el);el.classList.remove('bg-on');
  if(s.blend&&el.parentNode)delete el.parentNode.dataset.blend;el.width=el.height=1; /* lets the pixels go */
  if(!list.length){listen(false);cancelAnimationFrame(raf);clearTimeout(timer);raf=timer=0}
}
/* Cost of n frames with the cursor and scroll moving, on a spare canvas of the same size: script alone, and until the
   drawing is finished (forced by copying the canvas into one pixel and reading that, so it includes the copy). Demo only. */
function bench(el,n){
  var o=find(el);if(!o||!o.w)return null;n=n||60;
  var c=document.createElement('canvas'),s=Object.assign({},o,{el:c,g:c.getContext('2d'),str:null,cur:o.off?0:1}),eye=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  c.width=o.el.width;c.height=o.el.height;if(o.accent)s.opts={accent:rgba(o.accent,1)};s.m.init(s);
  var keep=[P.x,P.y,P.on,P.stir,scroll.y,time],js=[],all=[],i;
  for(i=-8;i<n;i++){
    var k=Math.max(0,i)/n;P.x=s.w*(.2+.6*k);P.y=s.h*(.3+.4*k);P.on=P.stir=1;scroll.y=scroll.max*k;time+=.016;
    var a=performance.now();paint(s,false,.016);var b=performance.now();eye.drawImage(c,0,0,1,1);eye.getImageData(0,0,1,1);var d=performance.now();
    if(i>=0){js.push(b-a);all.push(d-a)}
  }
  P.x=keep[0];P.y=keep[1];P.on=keep[2];P.stir=keep[3];scroll.y=keep[4];time=keep[5];c.width=c.height=1;
  function sum(v){v.sort(function(a,b){return a-b});return{mean:v.reduce(function(a,b){return a+b},0)/n,p95:v[Math.floor(n*.95)]}}
  return{script:sum(js),finished:sum(all),frames:n,width:s.w,height:s.h};
}
new MutationObserver(function(){if(!col.bg)return;readColours(calm());calm()?still():kick()}).observe(root,{attributes:true,attributeFilter:['data-tone']});
less.addEventListener('change',function(){if(calm())still();else kick()});
window.TEN21Bg={hold:hold,mount:mount,unmount:unmount,motifs:motifs,bench:bench,stats:function(){return{ms:cost.length?cost.reduce(function(a,b){return a+b},0)/cost.length:0,loop:raf?'full':timer?'idle':'off',canvases:list.length}}};
function auto(){
  var all=document.querySelectorAll('canvas[data-bg]');all.forEach(function(c){if(!find(c))mount(c)});
  if(list.length&&!calm()&&matchMedia('(any-hover: hover)').matches&&list.every(function(s){return!s.fixed&&!s.off})){
    var d=document.createElement('div'),c=document.createElement('canvas');d.className='backdrop';d.setAttribute('aria-hidden','true');c.dataset.bg='cursor';d.append(c);document.body.prepend(d);mount(c)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',auto);else auto();
})();

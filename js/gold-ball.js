/* Rotating gold ball (ICEVER logo sphere), rendered on a canvas. Usage: .goldball with a .gb-stage > canvas and hidden img.gb-sym / img.gb-txt inside. */
(function(){
var TW=2048,TH=1024;
var still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function alphaOf(img){
  var o=document.createElement('canvas');o.width=TW;o.height=TH;var x=o.getContext('2d');
  var w=620,h=w*655/660,y=TH/2-h/2+10;
  x.drawImage(img,TW/2-w/2,y,w,h);x.drawImage(img,-w/2,y,w,h);x.drawImage(img,TW-w/2,y,w,h);
  var d=x.getImageData(0,0,TW,TH).data,a=new Uint8Array(TW*TH);for(var i=0;i<a.length;i++)a[i]=d[i*4+3];return a;
}
function init(root){
  var st=root.querySelector('.gb-stage'),cv=root.querySelector('canvas'),c=cv.getContext('2d'),N=cv.width,R=N/2-8*N/760,C=N/2;
  [[8,22],[92,30],[4,70],[96,76],[30,4],[74,96],[50,-2],[20,92]].forEach(function(p,i){
    var s=document.createElement('div');s.className='gb-spark';s.style.left=p[0]+'%';s.style.top=p[1]+'%';
    s.style.setProperty('--delay',(i*.43%2.6).toFixed(2)+'s');s.style.setProperty('--d',(2.2+(i%3)*.5)+'s');st.appendChild(s);
  });
  var symEl=root.querySelector('.gb-sym'),txtEl=root.querySelector('.gb-txt');
  function start(){
    var symA=alphaOf(symEl),txtA=alphaOf(txtEl);
    var L=[-.45,-.55,.7],ln=Math.hypot(L[0],L[1],L[2]);L[0]/=ln;L[1]/=ln;L[2]/=ln;
    var idx=[],U=[],V=[],SH=[],SP=[],RM=[],SX=[];
    for(var y=0;y<N;y++)for(var x=0;x<N;x++){
      var nx=(x-C)/R,ny=(y-C)/R,r2=nx*nx+ny*ny;if(r2>1)continue;
      var nz=Math.sqrt(1-r2),lat=Math.asin(-ny),lon=Math.atan2(nx,nz);
      idx.push((y*N+x)*4);U.push((lon/(2*Math.PI)+.5)*TW);V.push(Math.min(TH-1,Math.max(0,Math.round((.5-lat/Math.PI)*TH)))*TW);
      var dif=Math.max(0,nx*L[0]+ny*L[1]+nz*L[2]);SH.push(.775+.25*dif);
      var hz=2*dif*nz-L[2];SP.push(Math.pow(Math.max(0,hz),40)*.175+Math.pow(Math.max(0,hz),6)*.025);
      RM.push(Math.pow(1-nz,2.2));SX.push((x+y*.45)/N);
    }
    var n=idx.length,Ua=Float32Array.from(U),Va=Int32Array.from(V),Sh=Float32Array.from(SH),Sp=Float32Array.from(SP),Rm=Float32Array.from(RM),Sx=Float32Array.from(SX),Ix=Int32Array.from(idx);
    var img=c.createImageData(N,N),D=img.data;
    var P=[250,245,236],G=[214,166,92],Gd=[176,128,58];
    var raf=0,visible=true;
    function frame(t){
      raf=0;
      var rot=still?0:(t/14000)%1,off=rot*TW;
      var p=still?2:((t%3400)/3400),bp=p<.7?(-.3+1.8*(1-Math.cos(Math.PI*p/.7))/2):9;
      for(var k=0;k<n;k++){
        var u=(Ua[k]+off)%TW|0,ti=Va[k]+u;
        var sa=symA[ti]/255,ta=txtA[ti]/255,a=sa>ta?sa:ta;
        var vy=(Va[k]/TW)/TH,gr=G[0],gg=G[1],gb=G[2];
        if(ta>0){var m=.5+.5*Math.sin(vy*60);gr=Gd[0]+(G[0]-Gd[0]+30)*m;gg=Gd[1]+(G[1]-Gd[1]+28)*m;gb=Gd[2]+(G[2]-Gd[2]+20)*m;
          var dx=Sx[k]-bp,band=Math.exp(-dx*dx/.0016)*ta*.2;gr+=(255-gr)*band;gg+=(248-gg)*band;gb+=(225-gb)*band;}
        var r=P[0]+(gr-P[0])*a,g=P[1]+(gg-P[1])*a,b=P[2]+(gb-P[2])*a;
        var s=Sh[k],rm=Rm[k],sp=Sp[k]*255;
        r=r*s*(1-rm*.15)+225*rm*.11+sp;g=g*s*(1-rm*.16)+205*rm*.11+sp;b=b*s*(1-rm*.18)+170*rm*.11+sp*.95;
        var i=Ix[k];D[i]=r;D[i+1]=g;D[i+2]=b;D[i+3]=255;
      }
      c.putImageData(img,0,0);
      c.beginPath();c.arc(C,C,R,0,Math.PI*2);c.lineWidth=2*N/760;c.strokeStyle='rgba(205,190,165,.55)';c.stroke();
      if(!still&&visible)raf=requestAnimationFrame(frame);
    }
    if(still){frame(0);return}
    raf=requestAnimationFrame(frame);
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){visible=es[0].isIntersecting;if(visible&&!raf)raf=requestAnimationFrame(frame)}).observe(root);
    }
  }
  var left=2;function ready(){if(--left===0)start()}
  [symEl,txtEl].forEach(function(im){im.complete&&im.naturalWidth?ready():im.addEventListener('load',ready)});
}
document.querySelectorAll('.goldball').forEach(init);
})();

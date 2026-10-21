window.__fx=[];window.__vib=[];
window.FX17={sfx:n=>window.__fx.push('sfx:'+n),celebrate:(g,r)=>window.__fx.push('celebrate:'+g+':'+r),
 certificateCanvas:d=>{window.__fx.push('cert:'+JSON.stringify(d));const c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d');g.fillStyle='#f6f1e4';g.fillRect(0,0,1080,1350);g.strokeStyle='#b8902e';g.lineWidth=16;g.strokeRect(40,40,1000,1270);
  g.fillStyle='#222';g.textAlign='center';g.font='bold 54px sans-serif';g.fillText('（stub）行前練習完成證明',540,220);g.font='36px sans-serif';g.fillText(d.title||'',540,300);g.font='bold 64px sans-serif';g.fillText(d.name||'（未填名字）',540,480);
  g.font='36px sans-serif';d.levels.forEach((l,i)=>g.fillText(l.label+'　'+l.grade+'　'+'★'.repeat(l.stars||0),540,620+i*70));g.fillText(d.date+'　'+d.version+'　'+d.total,540,1120);return c;}};
try{Object.defineProperty(navigator,'vibrate',{value:p=>{window.__vib.push(JSON.stringify(p));return true;},configurable:true});}catch(e){}

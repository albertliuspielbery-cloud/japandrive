const {open}=require('./lib');
(async()=>{const {br,pg,errs}=await open(430,932,1);try{
 const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;
  return {lv:D.LEVELS.map((l,i)=>[i,l.key,l.name,l.tod,l.weather,l.endless?'E':'',l.region||'',l.season||'',l.g19?'g19':''].join('|')),
   cars:E('GCAR_ORDER'),car:E('settings.car'),vars:E('typeof scene+typeof camera+typeof VCK+typeof WX')};});
 console.log(JSON.stringify(r,null,1));}finally{console.log('errs',errs);await br.close();}})();

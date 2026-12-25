// [1.8.1-FLICK] 把量測程式放進 App 打包好的 index.html：node simbuild.js <app/www/index.html> <輸出.html> [base|new]
const fs=require('fs'),path=require('path'),R=f=>fs.readFileSync(path.join(__dirname,f),'utf8');const[inp,out,ver='new']=process.argv.slice(2);let h=fs.readFileSync(inp,'utf8');
const HOOK='window.__dojo={';if(h.split(HOOK).length!==2)throw new Error('hook');h=h.replace(HOOK,()=>'window.__ev=s=>eval(s);'+HOOK);
const {SC}=require('./scenes'),head='<script>'+R('vclock.js')+'\nwindow.__SC='+JSON.stringify(SC)+';\n'+R('page.js')+'\n'+R('simrun.js').replace('__JOBS__',()=>JSON.stringify(require('./simjobs')(ver)))+'</script>';
const m='<script>window.__APP=1;</script>';if(!h.includes(m))throw new Error('app flag');h=h.replace(m,()=>m+head);fs.writeFileSync(out,h);console.log('ok',out,(h.length/1048576).toFixed(2)+' MB');

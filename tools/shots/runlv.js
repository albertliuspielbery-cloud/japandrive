// run a level with the coach as the driver (manual, fixed dt); handles the fuel quiz in 停車場與加油站
module.exports=async(pg,k,maxT)=>pg.evaluate(([k,maxT])=>{const D=window.__dojo;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===k);D.startLevel(i);let t=0;
 while(D.state()==='run'&&t<maxT){const st=D.L()._st,g=st&&st.g;if(g&&g.fuel&&g.fuel.open&&Math.round(t*60)%60===30)D.g19FuelPick(0);D.runFrame(1/60,D.coachPolicy());t+=1/60;}
 const lr=D.lastResult();return k+':'+D.state()+':'+(lr&&lr.grade)+':'+t.toFixed(0);},[k,maxT||600]);

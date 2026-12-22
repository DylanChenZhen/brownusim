"""How far ahead things show: nothing in the picture is missing nearby, whichever way the camera turns, while people
and parked cars behind it are let go."""
from preview import browser, sync_playwright
from sim import test_page

def run(page,errors):
    r=page.evaluate("""()=>{
      const {traffic,people,walkers,crowd,camera,player,state,campus,scenery}=sim,V=camera.position.constructor,p=new V();
      crowd.off=traffic.off=false;
      const seen=(x,y,z)=>{p.set(x,y,z).project(camera);return p.z<1&&Math.abs(p.x)<1&&Math.abs(p.y)<1};
      const out={lost:0,cars:0,behind:0,pieces:0,missing:0,classmates:0,far:0,near:0};
      const packs=[...campus.children,...scenery.children].filter(o=>o.userData.visibility&&o.isInstancedMesh);
      for(const [x,z,mode,y] of [[4.6,0,0,0],[173,-150,0,0],[-330,-126,0,0],[4.6,0,3,30],[300,-200,3,60]]){
        sim.teleport(x,z,0,mode);player.y=y;state.liftTo=0;sim.update();sim.update();
        for(let i=0;i<24;i++){
          // Turn by 15 degrees and draw one frame: what comes into view must be there at once.
          state.yaw=i*Math.PI/12;player.y=y;sim.update();camera.updateMatrixWorld();
          for(const c of traffic.parked){
            const d=Math.hypot(c.x-player.x,c.z-player.z);
            if(d<320&&seen(c.x,c.m.elements[13]+.7,c.z)){out.cars++;if(c.slot<0)out.lost++}
            else if(c.slot>=0&&d>60&&-(c.x-camera.position.x)*Math.sin(state.yaw)-(c.z-camera.position.z)*Math.cos(state.yaw)<-20-y)out.behind++;
          }
          for(const o of packs){
            const {spots,source}=o.userData.visibility,shown=new Set();
            for(let j=0;o.visible&&j<o.count;j++)shown.add(o.instanceMatrix.array.slice(j*16+12,j*16+15).join());
            for(let k=0;k<spots.length;k+=5){
              const d=Math.hypot(spots[k]-player.x,spots[k+2]-player.z);
              if(d<50&&y<10&&seen(spots[k],spots[k+1],spots[k+2])){out.pieces++;if(!shown.has([spots[k],spots[k+1],spots[k+2]].join()))out.missing++}
            }
          }
          for(const s of sim.students){const q=s.g.position,d=Math.hypot(q.x-player.x,q.z-player.z);if(d<125&&seen(q.x,q.y+1,q.z)&&!s.g.visible)out.classmates++}
        }
      }
      // Walkers: far ahead they stay, behind they move to where they can be seen.
      sim.teleport(4.6,0,Math.PI/2);const dt=1/30;
      for(let i=0;i<240;i++){state.time+=dt;sim.moveCrowd(dt)}
      for(const w of walkers)if(w.shown&&w.role!=='cycle'){
        const d=Math.hypot(w.x-player.x,w.z-player.z),front=-(w.x-camera.position.x)*Math.sin(state.yaw)-(w.z-camera.position.z)*Math.cos(state.yaw);
        if(front>0&&d>82)out.far++;if(front<-10&&d>70)out.near++;
      }
      crowd.off=true;return out}""")
    print('View ahead',r)
    assert r['cars']>300 and r['lost']==0,'parked cars missing from the picture'
    assert r['behind']==0,'parked cars far behind the camera are still drawn'
    assert r['pieces']>5000 and r['missing']==0,'props nearby missing from the picture'
    assert r['classmates']==0 and r['far']>0 and r['near']==0,r
    assert not errors,errors
    print('View ahead passed')

if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        try:run(*test_page(b))
        finally:b.close()

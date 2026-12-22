"""Student conversations and the optional walks that start on campus paths."""
from sim import browser, sync_playwright, test_page


def run(page, errors):
    js=page.evaluate
    press=page.keyboard.press
    click=lambda selector:page.click(selector,timeout=6000)
    report=js("""()=>{
      const report=[];
      for(const s of sim.students){
        const dest=sim.locations.find(p=>p.id===s.voice.loc);
        let walked=0,paths=0,bad=0;
        for(let i=0;i<=s.len*2;i++){
          const t=i/(s.len*2),start={x:s.x+(s.X-s.x)*t,z:s.z+(s.Z-s.z)*t};
          if(sim.isBlocked(start.x,start.z,.32))walked++;
          if(i%6)continue;
          const path=sim.findWay(start,dest,.78);paths++;
          for(let j=0;j<path.length-1;j++){
            const a=path[j],b=path[j+1],len=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)*4);
            for(let k=0;k<len;k++){
              if(sim.isBlocked(a.x+(b.x-a.x)*k/len,a.z+(b.z-a.z)*k/len,.29)){bad++;break}
            }
          }
        }
        report.push([s.voice.name,s.voice.loc,walked,paths,bad]);
      }
      return report
    }""")
    assert len(report)==8 and all(x[2]==0 and x[4]==0 for x in report),report
    print(sum(x[3] for x in report),'starting points for eight student walks clear of obstacles')
    # A tree beside the walk stands between the camera and the player here. It must not hide him: the camera keeps its
    # distance and the trunk dissolves.
    trunk=js("""()=>{
       const s=sim.students[2],p=s.g.position;
       s.progress=.05;sim.walkStudents(0);
       const x=p.x-2.1,z=p.z+2.7;
       sim.teleport(x,z,0);sim.render();
       return sim.barriers.filter(b=>b.trunk&&Math.abs(b.x-x)<.4&&b.z-z>3.5&&b.z-z<8.5).map(b=>b.n)
    }""")
    assert trunk,'no tree behind the player'
    press('r')
    js('sim.walkStudents(.18);sim.step(.18);sim.render()')
    stats=js("""()=>{
        const s=sim.students[2];
        return [sim.state.classmate===s,sim.camera.position.z-sim.player.z,s.hands[1].rotation.z,s.tag.visible]
    }""")
    assert stats[0] and stats[1]>8 and stats[2]>1.8 and stats[3],stats
    assert 'Meet Lin' in page.inner_text('#inspect')
    press('f')
    assert 'Blue Room' in page.inner_text('#panelTitle') and page.is_visible('#studentStory canvas')
    click('#walkWith')
    assert js("sim.state.target.id==='faunce'&&!sim.state.panel&&sim.students[2].trip.path.length>1")
    move="""([seconds,follow])=>{
      const s=sim.students[2],p=s.g.position,player=sim.player;
      let blocked=0,previous=p.clone(),maxStep=0;
      for(let i=0;i<seconds*30;i++){
        sim.state.time+=1/30;sim.walkStudents(1/30);
        if(follow&&!s.trip?.back){
          player.x=p.x;player.z=p.z+1;
          if(i%3===0)sim.updateLocation();
        }
        maxStep=Math.max(maxStep,previous.distanceTo(p));previous.copy(p);
        if(sim.isBlocked(p.x,p.z,.29))blocked++;
      }
      return [Math.hypot(p.x-player.x,p.z-player.z),blocked,!!s.trip,!!s.trip?.back,maxStep];
    }"""
    waited=js(move,[7,False])
    assert 6.3<waited[0]<8 and not waited[1] and waited[2] and not waited[3],waited
    press('Escape')
    returned=js(move,[10,False])
    assert not returned[1] and not returned[2] and returned[4]<.25,returned
    print('Wave, camera clearance, character portrait, waiting and retracing the path passed')
    hello="""()=>{
      const p=sim.students[2].g.position;
      sim.teleport(p.x,p.z+3,0);sim.updateLocation();sim.render()
    }"""
    js(hello);click('#inspect');click('#walkWith')
    arrived=js(move,[45,True])
    assert not arrived[1] and arrived[4]<.25 and js("sim.prefs.visited.includes('faunce')&&!sim.state.target"),arrived
    back=js(move,[70,False])
    assert not back[1] and not back[2] and back[4]<.25,back
    js("sim.prefs.motion=false")
    js(hello);press('f')
    assert 'Set a waypoint' in page.inner_text('#walkWith')
    click('#walkWith')
    assert js("!sim.students[2].trip && sim.state.target.id==='faunce'")
    assert not errors,errors
    print('Meeting at Faunce, walking back after arrival and reduced-motion guidance passed')


if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        try:run(*test_page(b,csp=True))
        finally:b.close()

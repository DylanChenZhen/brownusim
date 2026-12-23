"""Student interactions, animated events, persistent wardrobe and downloadable yearbook."""
from pathlib import Path
import struct
import tempfile

from sim import test_page, browser, sync_playwright

def run(page, errors):
    js=page.evaluate
    click=lambda s: page.locator(s).click(timeout=6000)
    # A wave near the two students earns a pass to Bruno. From then on they throw to him: a rally.
    js("sim.teleport(-14,15,0);sim.render()")
    assert js("sim.catchGame.disc.visible&&sim.catchGame.players.every(p=>!sim.isBlocked(p.g.position.x,p.g.position.z,.5))")
    page.keyboard.press('r')
    check=js("""()=>{
        const {state,catchGame:g}=sim;
        const passes=[];
        for(let i=0;i<69;i++){
            state.time+=.12;g.tick();
            const id=g.pass.join('>');
            if(!passes.includes(id))passes.push(id);
            if(!g.disc.position.toArray().every(Number.isFinite))throw Error('Disc flew out of the scene');
        }
        state.season='Winter';g.tick();
        return [passes,!g.disc.visible];
    }""")
    assert check==[['0>1','1>2','2>0','0>2'],True],check
    js("sim.state.season='Fall';sim.beginEvent(3);sim.render()")
    # Beat feedback animates the standing crowd and pulses the rig lights.
    response=js("""()=>{
        const a=sim.state.activity;
        const part=a.temp.children.find(o=>o.isInstancedMesh&&o.count>10);
        const ver=part.instanceMatrix.version;
        sim.step(2.6);const old=a.stageLights[0].scale.x;
        sim.beat(a);sim.step(.02);
        return [a.score,a.stageLights[0].scale.x>old,part.instanceMatrix.version>ver,!sim.catchGame.disc.visible]
    }""")
    assert response==[1,True,True,True],response
    # Each of the first six lanterns switches on exactly one new group of lanterns.
    lit=js("""()=>{
        sim.endActivity();sim.beginEvent(4);
        const a=sim.state.activity,counts=[];a.safe=1e9;
        for(let p of a.points){
            Object.assign(sim.player,{x:p.x,z:p.z});sim.step(.1);counts.push(a.strings.filter(s=>s.lit).length)
        }
        sim.step(1.2);sim.endActivity();sim.beginEvent(4);
        counts.push(sim.state.activity.strings.filter(s=>s.lit).length);
        sim.endActivity();return counts;
    }""")
    assert lit==[1,2,3,4,5,6]+[6]*6+[0],lit
    print('Catch, Spring Weekend band and six Campus Dance lighting zones passed')
    js("sim.journalPanel()")
    assert not page.locator('#wearCap,#yearbook').count()
    assert not js("sim.sanitize({cap:true,stamps:[2]}).cap")
    js("""()=>{
        sim.closePanel();sim.prefs.stamps=[0,1,2,3,4];sim.save();
        sim.beginEvent(5);const a=sim.state.activity;
        a.safe=1e9;for(const p of a.points){Object.assign(sim.player,{x:p.x,z:p.z});sim.step(.15)}
        sim.step(1.2);sim.endActivity();sim.render()
    }""")
    assert js("sim.graduationCap.visible&&sim.prefs.cap&&sim.prefs.stamps.length===6")
    js("sim.journalPanel()")
    click('#wearCap')
    assert not js("sim.prefs.cap") and page.get_attribute('#wearCap','aria-pressed')=='false'
    click('#wearCap')
    assert js("JSON.parse(localStorage.getItem('brunos-brown-v1')).cap")
    # Reload the exact saved data in the same browser and compare the outfit.
    assert js("sim.sanitize(JSON.parse(localStorage.getItem('brunos-brown-v1'))).cap")
    get_pose="JSON.stringify([sim.player,sim.camera.position,sim.avatar.position,sim.bruno.arms.map(a=>a.rotation),sim.renderer.getRenderTarget()])"
    was=js(get_pose)
    click('#yearbook')
    assert js(get_pose)==was
    assert js("document.getElementById('yearPrint').width===1200")
    # Read the pixels in the portrait's jersey region. The red sweater must be
    # visible even when the player was facing away before opening the book.
    count=js("""()=>{
        const c=document.getElementById('yearPrint').getContext('2d');
        const d=c.getImageData(254,515,142,110).data;
        let red=0;for(let i=0;i<d.length;i+=4)if(d[i]>80&&d[i+1]<72&&d[i+2]<84)red++;
        return red
    }""")
    assert count>1000,count
    page.fill('#byline','Private Test Name')
    assert not js("localStorage.getItem('brunos-brown-v1').includes('Private Test Name')")
    with page.expect_download(timeout=7000) as download:
        click('#saveYear')
    with tempfile.TemporaryDirectory() as temp:
        path=Path(temp)/'year.png'
        download.value.save_as(path)
        raw=path.read_bytes()
        assert raw.startswith(b'\x89PNG\r\n\x1a\n') and struct.unpack('>II',raw[16:24])==(1200,1500)
    click('#bookBack')
    js("sim.closePanel();sim.resetProgress();sim.render();sim.journalPanel()")
    assert not js("sim.graduationCap.visible||sim.prefs.cap")
    assert not page.locator('#wearCap,#yearbook').count()
    assert not errors,errors
    print('Graduation cap, 1200 × 1500 yearbook PNG, name privacy and reset passed')

if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        try:run(*test_page(b))
        finally:b.close()

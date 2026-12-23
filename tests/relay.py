"""Check the optional cooperative game through its real room protocol."""
import json
import re
from friends import GREEN, Campus, state, shared_page, sync_playwright, browser
from types import SimpleNamespace
from serve import BearRelay, EXPIRY, open_campus
from build import digest

def check():
    room=Campus()
    def send(uid,t,stop=0,**kwargs):
        x,z=BearRelay.STOPS[stop]
        data=state(room,uid,relay=True,x=x,z=z,wave=True)
        data.update(kwargs)
        return room.update(data,now=t).get('relay')
    assert send(1,0,relay=1) is None
    assert send(1,1)==dict(members=[0],tags=[],rest=False,time=None)
    # A spectator can't start the round and an ordinary wave does nothing.
    assert send(2,2,relay=False) is None
    assert not send(2,3,1)['tags']
    assert not send(1,4,busy=True)['tags']
    assert not send(1,4,mode=3)['tags']
    assert not send(1,4,y=5)['tags']
    assert not send(1,4,x=27)['tags']
    assert not send(1,4,wave=1)['tags']
    assert not send(1,4,wave=False)['tags']
    assert send(1,4,mode=1)['tags']==[0]
    assert send(1,5,1)['tags']==[0]
    assert send(2,5,1,mode=2)['tags']==[0,1]
    assert send(1,6,2)['tags']==[0,1,0]
    assert send(2,7,3)==dict(members=[0,1],tags=[0,1,0,1],rest=True,time=4)
    assert send(1,8)['time']==4
    assert send(1,8,again=True,wave=False)['tags']==[]
    assert send(2,9)['tags']==[1]
    assert send(2,10,leave=True) is None
    assert send(1,10,1)['tags']==[1]
    assert send(1,10,relay=False) is None
    assert not send(1,11)['tags']
    assert send(2,12)['tags']==[1]
    assert send(1,12+EXPIRY)['tags']==[]
    assert send(1,13+EXPIRY)['members']==[0]
    print('Bear Relay membership, ground waves, four alternating stops, time, restart and expiry passed')

def run(b,visual=None):
    c=Campus()
    # Add test-only movement helpers without disabling CSP or changing the room client.
    doc=shared_page(c).decode()
    injection="window.testRelay={toast:()=>$('notice').textContent,party,relay,state,player,bears,prefs,teleport,updateLocation,cleanRound,relayPhoto};"
    doc=doc.replace('\nstart();\n','\n'+injection+'start();\n')
    assert injection in doc
    sha=digest(re.search(r'<script>(.*)</script>',doc,re.S).group(1))
    doc=re.sub(r"script-src 'sha256-[^']*'","script-src 'sha256-%s'"%sha,doc,count=1)
    context=b.new_context(viewport=dict(width=825,height=660),accept_downloads=True)
    errors=[]
    now=[10]
    # The host's own leaderboards, for this room.
    host=open_campus(SimpleNamespace());host.campus.relay=c.relay;asked=[]
    def route_to_room(route):
        if route.request.url.endswith('/campus'):
            data=route.request.post_data_json
            response=c.update(data,now=now[0])
            route.fulfill(status=200,content_type='application/json',body=json.dumps(response))
        elif route.request.url.endswith('/scores'):
            data=route.request.post_data_json;asked.append(data['act'])
            assert data.pop('room')==c.key
            route.fulfill(status=200,content_type='application/json',body=json.dumps(host.boards.answer(data,'127.0.0.1')))
        elif route.request.url=='http://127.0.0.1:8176/':
            route.fulfill(status=200,content_type='text/html',body=doc)
        else:
            route.abort()
    context.route('**/*',route_to_room)
    def join():
        p=context.new_page()
        p.set_default_timeout(24000)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('console',lambda m:m.type=='error' and errors.append(m.text[:200]))
        p.goto('http://127.0.0.1:8176/'+GREEN)
        p.wait_for_function('()=>window.testRelay&&document.getElementById("loading").hidden')
        p.keyboard.press('t')
        p.click('#join')
        p.click('#joinRelay')
        p.wait_for_function('()=>!!testRelay.relay.round')
        return p
    def goto(p,i):
        p.evaluate("""i=>{
          const {state,bears,teleport,updateLocation}=testRelay,spot=bears[i];
          state.wave=0;teleport(spot.x+3,spot.z,0);updateLocation();
        }""",i)
    def snapshot(p,name):
        if visual:p.screenshot(path=str(visual)+'-'+name+'.png')
    a=join()
    assert a.evaluate('testRelay.bears.map(b=>[b.x,b.z])')==list(map(list,BearRelay.STOPS))
    assert a.evaluate('testRelay.relay.round.members.length')==1
    bad=a.evaluate("""()=>{
      const {cleanRound,relay}=testRelay;
      return [{members:[0,0]},{tags:[8]},{tags:[null]},{members:[3]}, {time:12},
      {tags:[0,1,0,1,2],time:1},{tags:[0,1,0,1],time:'<img>'}].map(d=>cleanRound({...relay.round,...d}));
    }""")
    assert not any(bad),bad
    d=join()
    a.wait_for_function('()=>testRelay.relay.round.members.length===2')
    snapshot(a,'joined')
    d.set_viewport_size(dict(width=390,height=844))
    snapshot(d,'phone')
    for p in (a,d):
        p.click('#relayGo')
        p.wait_for_function("()=>testRelay.state.target?.id==='bear0'")
    print('Two players joined and set the first waypoint')
    for i,p in enumerate([a,d,a,d]):
        other=d if p==a else a
        now[0]+=2
        if i==2:
            # Ride up on the bike with a gamepad. The prompt names L3, which waves here instead of ringing the bell.
            p.evaluate("""()=>{window.pad={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
              Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>window.pad?[pad]:[]});pad.axes[2]=.5}""")
            p.wait_for_function("()=>testRelay.state.input==='gamepad'")
            p.evaluate("pad.axes[2]=0")
        goto(p,i)
        p.wait_for_function('()=>testRelay.relay.near')
        if i%2:
            p.click('#groupStatus')
            p.wait_for_function("()=>document.querySelector('#relayGo')?.textContent.includes('Wave here')")
            p.click('#relayGo')
        elif i==2:
            p.wait_for_function("()=>testRelay.toast()==='Press L3 at '+testRelay.bears[2].name+' to pass the turn'")
            p.evaluate("()=>{const {x,z}=testRelay.player;testRelay.teleport(x,z,0,1);testRelay.updateLocation();pad.buttons[10].pressed=true}")
            p.wait_for_function("()=>testRelay.state.wave>testRelay.state.time")
            p.evaluate("window.pad=null")
        else:
            p.keyboard.press('r')
        for peer in (a,d):
            peer.wait_for_function('i=>testRelay.relay.round.tags.length===i',arg=i+1)
            assert peer.evaluate('testRelay.prefs.bears.length')==0
        assert p.evaluate('testRelay.relay.round.rest') and not other.evaluate('testRelay.relay.round.rest')
        if i==0:
            assert d.evaluate('testRelay.state.target?.id')=='bear1'
            snapshot(d,'following')
    assert a.evaluate('testRelay.relay.round.time')==8
    print('Four handoffs, automatic waypoint, keyboard and on-screen waves and independent journals passed')
    a.click('#groupStatus')
    # The team's time can go on the group's board, once a player agrees, and nowhere in the save.
    assert set(asked)=={'ticket'} and 'initials' in a.inner_text('#boardSays'),asked
    a.click('#boardLine');a.select_option('#initial1','B');a.click('#postScores')
    a.wait_for_function("()=>document.getElementById('boardSays')?.textContent==='You are 1st in this group'")
    assert host.boards.listing('relay')[0][2:4]==('ABA',80) and not a.evaluate('Object.keys(testRelay.prefs.tops).length')
    a.click('#boardLine');a.wait_for_selector('.scores .me');a.click('#backResult')
    print('Team time on the group’s leaderboard passed')
    a.click('#relayPhoto')
    with a.expect_download() as download:
        a.click('#saveRelay')
    photo=download.value
    assert photo.suggested_filename=='Brown-Bear-Relay.png'
    data=photo.path().read_bytes()
    assert data[:8]==b'\x89PNG\r\n\x1a\n' and data[16:24]==b'\0\0\x04\xb0\0\0\x03\x84'
    if visual:
        photo.save_as(str(visual)+'-team.png')
        a.evaluate("testRelay.relayPhoto({...testRelay.relay.round,members:[0,1,2,3,4,5,6,7]})")
        snapshot(a,'eight')
    a.click('#backRelay')
    a.click('#relayAgain')
    d.wait_for_function('()=>testRelay.relay.round.tags.length===0')
    a.click('#relayOff')
    d.wait_for_function('()=>testRelay.relay.round.members.length===1')
    assert a.locator('#joinRelay').is_visible() and len(c.peers)==2
    d.keyboard.press('t')
    d.click('#leave')
    a.wait_for_function("()=>document.querySelector('#friendCount').textContent==='1'")
    assert not c.relay.members and not errors,errors
    print('Team photo, restart, opt out and disconnect passed')

if __name__=='__main__':
    import sys
    check()
    with sync_playwright() as p:
        b=browser(p)
        run(b,sys.argv[1] if len(sys.argv)>1 else None)
        b.close()

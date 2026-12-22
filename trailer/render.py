"""Render the game and original score to a local, seekable 720p WebM."""
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

import webm

here = Path(__file__).resolve().parent
root = here.parent
sys.path.insert(0, str(root))
sys.path.insert(0, str(root / 'tests'))
import build
from sim import browser, sync_playwright, test_page


def capture(page, errors, dest):
    page.evaluate((here / 'scenes.js').read_text(encoding='utf-8'))
    cuts = page.evaluate('film.cut')
    assert sum(cut[1] for cut in cuts) == 42
    print('Synthesizing stereo score')
    score = page.evaluate((here / 'score.js').read_text(encoding='utf-8'))
    assert score['packets'] and not score['errors'], score['errors']
    page.evaluate("""()=>{
      if(!window.VideoEncoder)throw Error('This browser needs WebCodecs for the trailer');
      const fps=24, video=[], bad=[];
      const enc=new VideoEncoder({
        output:chunk=>{
          const binary=new Uint8Array(chunk.byteLength);chunk.copyTo(binary);
          let s='';
          for(let i=0;i<binary.length;i+=16384)s+=String.fromCharCode(...binary.subarray(i,i+16384));
          video.push([chunk.timestamp,chunk.type==='key',btoa(s)]);
        },error:e=>bad.push(e.message)
      });
      enc.configure({width:1280,height:720,codec:'vp09.00.10.08',framerate:fps,
                     bitrate:3300000,hardwareAcceleration:'prefer-software',latencyMode:'quality'});
      let start=0;
      window.recordShot=async i=>{
        film.setup(i);
        const count=fps*film.cut[i][1];
        for(let f=0;f<count;f++){
          film.render(f,fps);
          const frame=new VideoFrame(film.stage,{timestamp:Math.round((f+start)*1e6/fps),duration:Math.round(1e6/fps)});
          enc.encode(frame,{keyFrame:f===0});frame.close();
          if(enc.encodeQueueSize>12)await new Promise(res=>enc.addEventListener('dequeue',res,{once:true}));
          if(bad.length)throw Error(bad[0]);
        }
        start+=count;
        await enc.flush();
        if(i===film.cut.length-1)enc.close();
        return video.splice(0);
      };
    }""")
    clips = []
    for i, cut in enumerate(cuts):
        print(f'{i+1}/{len(cuts)}  {cut[3]}', flush=True)
        clips.append(page.evaluate('i=>recordShot(i)', i))
        assert not errors, errors
    webm.save(dest, cuts, clips, score)


def verify(page, path):
    page.goto(path.as_uri(), wait_until='domcontentloaded')
    page.wait_for_function('()=>document.querySelector("video")?.readyState>=2')
    info = page.evaluate("""()=>{
      const v=window.v=document.querySelector('video');v.pause();v.muted=true;
      return [v.duration,v.videoWidth,v.videoHeight,v.seekable.end(0)]
    }""")
    assert info == [42,1280,720,42], info
    for t in (.8,5,8,11,13,16,18,20,22,25,27,30,35,37,39.4,40.9):
        page.evaluate('t=>v.currentTime=t',t)
        page.wait_for_function("()=>!v.seeking&&v.readyState>=2",timeout=10000)
        assert abs(page.evaluate('v.currentTime')-t)<=.08
    print('Seek checks passed. Playing the complete video.')
    page.evaluate('v.currentTime=0;v.play()')
    page.wait_for_function("()=>v.ended||v.error",timeout=65000)
    ok=page.evaluate("""()=>v.ended&&!v.error&&v.webkitAudioDecodedByteCount>90000
        &&v.webkitVideoDecodedByteCount>1000000&&v.getVideoPlaybackQuality().totalVideoFrames>=1008""")
    page.close()
    assert ok, 'Video or audio failed to decode'


def main():
    build.write(build.bundle())
    with TemporaryDirectory(dir=root) as tmp, sync_playwright() as p:
        dest = Path(tmp)/'Brunos-Brown.webm'
        b = browser(p)
        try:
            page, errors = test_page(b, width=1280, height=720)
            capture(page, errors, dest)
            verify(page, dest)
        finally:
            b.close()
        dest.replace(root / dest.name)
        print('Playback passed. Wrote', root / dest.name)


if __name__ == '__main__':
    main()

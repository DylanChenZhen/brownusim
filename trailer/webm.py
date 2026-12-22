"""Mux VP9 and Opus from the browser without a network or OS codec dependency."""
import base64
import struct

def enc(n,size=0):
    return n.to_bytes(size or max(1,(n.bit_length()+7)//8),'big')
def vint(n):
    width=max(1,((n+1).bit_length()+6)//7)
    return enc((1<<(7*width))+n,width)
def elem(id,data):
    if isinstance(data,int):data=enc(data)
    if isinstance(data,str):data=data.encode()
    if isinstance(data,float):data=struct.pack('>d',data)
    return enc(id)+vint(len(data))+data
def group(id,*args):return elem(id,b''.join(args))
def block(n,dt,key,data,trim=0):
    assert -32768<=dt<=32767
    buf=vint(n)+struct.pack('>hB',dt,0x80 if key and not trim else 0)+base64.b64decode(data)
    if trim:return group(0xA0,elem(0xA1,buf),elem(0x75A2,enc(trim,8)))
    return elem(0xA3,buf)


def save(out,cuts,clips,music):
    assert not music['errors']
    length=sum(cut[1] for cut in cuts)*1000
    head=group(0x1a45dfa3,elem(0x4286,1),elem(0x42f7,1),elem(0x42f2,4),elem(0x42f3,8),elem(0x4282,'webm'),elem(0x4287,4),elem(0x4285,2))
    info=group(0x1549a966,elem(0x2ad7b1,1000000),elem(0x4489,float(length)),elem(0x4d80,'Campus showcase'),elem(0x5741,'WebCodecs'),elem(0x7ba9,"Bruno’s Brown | A year on College Hill"))
    video=group(0xae,elem(0xd7,1),elem(0x73c5,1),elem(0x83,1),elem(0x9c,0),elem(0x86,'V_VP9'),elem(0x23e383,round(1e9/24)),group(0xe0,elem(0xb0,1280),elem(0xba,720)))
    audio=group(0xae,elem(0xd7,2),elem(0x73c5,2),elem(0x83,2),elem(0x9c,0),elem(0x86,'A_OPUS'),elem(0x63a2,base64.b64decode(music['config'])),elem(0x56aa,6500000),elem(0x56bb,80000000),group(0xe1,elem(0xb5,48000.0),elem(0x9f,2)))
    tracks=group(0x1654ae6b,video,audio)
    clusters=[];offsets=[];start=0;audioIndex=0
    for i,cut in enumerate(cuts):
        clip=clips[i]
        assert clip[0][1] and round(clip[0][0]/1000)==start and len(clip)==cut[1]*24,(i,len(clip))
        blocks=[(t,block(1,round(t/1000)-start,key,data)) for t,key,data in clip]
        end=start+1000*cut[1]
        while audioIndex<len(music['packets']):
            t,data=music['packets'][audioIndex]
            if t>=1000*end and end<length:break
            blocks.append((t,block(2,round(t/1000)-start,True,data,13500000 if t==length*1000 else 0)))
            audioIndex+=1
        blocks.sort(key=lambda b:b[0])
        offsets.append((start,sum(map(len,clusters))))
        clusters.append(group(0x1f43b675,elem(0xe7,start),*(b for t,b in blocks)))
        start=end
    assert audioIndex==len(music['packets'])
    def cues(base):
        return group(0x1c53bb6b,*(group(0xbb,elem(0xb3,t),group(0xb7,elem(0xf7,1),elem(0xf1,enc(base+at,8)))) for t,at in offsets))
    index=cues(len(info)+len(tracks)+len(cues(0)))
    out.write_bytes(head+group(0x18538067,info,tracks,index,*clusters))
    print('Preview',out.stat().st_size,'bytes',length/1000,'seconds',audioIndex,'audio frames')

import ctypes as C, math, random, wave, subprocess, pathlib, numpy as np
P=pathlib.Path(__file__).parent
L=C.CDLL('libfluidsynth.so.3')
def bind(name, restype, *args):
 f=getattr(L,name); f.restype=restype; f.argtypes=args; return f
vp=C.c_void_p; I=C.c_int; D=C.c_double; S=C.c_char_p
settings=bind('new_fluid_settings',vp)()
bind('fluid_settings_setnum',I,vp,S,D)(settings,b'synth.sample-rate',32000)
bind('fluid_settings_setnum',I,vp,S,D)(settings,b'synth.gain',0.65)
new=bind('new_fluid_synth',vp,vp)
load=bind('fluid_synth_sfload',I,vp,S,I)
noteon=bind('fluid_synth_noteon',I,vp,I,I,I); noteoff=bind('fluid_synth_noteoff',I,vp,I,I)
program=bind('fluid_synth_program_select',I,vp,I,I,I,I)
cc=bind('fluid_synth_cc',I,vp,I,I,I)
write=bind('fluid_synth_write_s16',I,vp,I,vp,I,I,vp,I,I)
delete=bind('delete_fluid_synth',None,vp)
# Each melody is a hand-authored shape of scale degrees, with rhythm in beats.
# Scale roots are MIDI note numbers; scale positions can pass above or below the octave.
natural=[0,2,3,5,7,8,10]; major=[0,2,4,5,7,9,11]; dorian=[0,2,3,5,7,9,10]
tracks={
'luna':dict(root=62,scale=dorian,bpm=83,prog=[0,3,6,4,0,5,3,4],motif=[[0,2,4,7],[6,4,3],[2,5,4,2],[1,4,6],[7,9,8,4],[5,3,2],[4,2,1,3],[2,1,0]],lead=8,second=73,arp=46,pad=89,bass=42,style='spark',title='Whispers of the Arcane'),
'aurora':dict(root=62,scale=dorian,bpm=106,prog=[0,6,3,4,0,3,6,4],motif=[[0,4,3,5],[6,5,3,2],[3,5,7,6],[4,2,1,4],[7,7,9,10],[8,7,5,3],[6,4,3,2],[1,4,0]],lead=60,second=75,arp=45,pad=48,bass=42,style='storm',title='Heart of the Storm'),
'aveline':dict(root=60,scale=major,bpm=100,prog=[0,4,5,3,0,3,1,4],motif=[[0,4,7],[8,7,4,1],[5,7,9,8],[7,5,4],[0,2,4,7],[9,8,7,5],[3,5,6,8],[7,4,0]],lead=60,second=56,arp=45,pad=48,bass=43,style='march',title='The Last Guardian'),
'rowan':dict(root=57,scale=natural,bpm=76,prog=[0,5,2,6,0,3,5,4],motif=[[0,2,1,0],[5,4,2],[2,4,7,6],[3,2,1],[0,2,4,5],[4,3,2],[5,4,2,0],[-1,1,0]],lead=24,second=40,arp=25,pad=48,bass=42,style='wander',title='The Lonely Wanderer'),
'rosaline':dict(root=62,scale=natural,bpm=72,prog=[0,5,2,6,0,3,5,4],motif=[[4,3,2],[0,2,5,4],[7,6,4],[3,2,1,0],[4,7,9,8],[7,5,3],[4,2,0,2],[1,4,0]],lead=19,second=53,arp=46,pad=52,bass=42,style='hymn',title='Faith Beyond Death'),
'rayven':dict(root=60,scale=natural,bpm=111,prog=[0,1,0,6,0,3,1,4],motif=[[0,1,4,2],[1,3,2,1],[0,2,4,3],[-1,1,2,-1],[0,4,7,6],[5,3,2,0],[1,2,4,1],[4,2,0]],lead=45,second=71,arp=46,pad=48,bass=43,style='shadow',title='Blood and Silence'),
'scarlet':dict(root=59,scale=natural,bpm=90,prog=[0,4,5,2,0,1,5,4],motif=[[0,2,4,6],[5,4,2,1],[0,5,4,2],[2,4,7,6],[7,6,4,3],[1,3,5,4],[5,7,6,4],[1,4,0]],lead=6,second=42,arp=6,pad=52,bass=42,style='gothic',title='The Blackrose Covenant'),
'celeste':dict(root=60,scale=major,bpm=67,prog=[0,3,5,4,0,1,3,4],motif=[[4,2,0],[3,5,4,2],[5,7,9,7],[6,4,2],[0,4,7,9],[8,6,5],[3,5,7,4],[2,1,0]],lead=73,second=75,arp=46,pad=89,bass=42,style='forest',title='The Eternal Mother')
}
for ix,(name,c) in enumerate(tracks.items()):
 rng=random.Random(901+ix); synth=new(settings); sf=load(synth,b'/usr/share/sounds/sf2/TimGM6mb.sf2',1); assert sf>=0
 for ch,pr in enumerate([c['lead'],c['second'],c['arp'],c['pad'],c['bass'],48]):
  program(synth,ch,sf,0,pr)
  cc(synth,ch,7,[97,80,75,64,80,65][ch]);cc(synth,ch,10,[62,83,39,70,57,48][ch]);cc(synth,ch,91,[53,65,62,75,30,55][ch])
 program(synth,9,sf,128,0);cc(synth,9,7,69);cc(synth,9,91,46)
 ev=[]; scale=c['scale']; root=c['root']; tempo=60/c['bpm']
 def note(ch,n,t,d,v):
  n=int(n); v=max(1,min(120,int(v))); t=max(0,t)
  ev.extend([(t,1,ch,n,v),(t+d,0,ch,n,0)])
 def degree(i): return root+scale[i%7]+12*(i//7)
 def chord(d): return [degree(d+i) for i in (0,2,4)]
 for b in range(16):
  i=b%8; second=b>=8; start=b*4; d=c['prog'][i]; ch=chord(d)
  if b==15: ch=chord(0); d=0
  # sustained voiced harmony and breathing bass
  inv=sorted([n-12 if n>root+8 else n for n in ch]); 
  for j,n in enumerate(inv): note(3,n,start+.06*j,3.82,49+(8 if second else 0)+rng.randint(-3,3))
  note(4,degree(d)-24 if d>3 else degree(d)-12,start,3.76,65)
  if c['style'] in ('march','storm','shadow'):
   for j in (0,2.5): note(5,inv[0]-12,start+j,.57,50+second*7)
  # patterned arpeggios with alternating direction
  pattern=[0,1,2,1,0,2,1,2] if c['style']!='hymn' else [0,2,1,2]
  interval=4/len(pattern)
  for j,p in enumerate(pattern):
   n=ch[p]; n=n-12 if n>root+12 else n
   note(2,n,start+j*interval+rng.uniform(-.025,.025),interval*.84,55+((j%4)==0)*10+rng.randint(-3,3))
  if c['style'] in ('storm','march','shadow'):
   for j in ([0,1.5,2,3.5] if c['style']=='storm' else [0,2,3.5] if c['style']=='march' else [0,2.5]):
    note(9,35 if j in (0,2) else 41,start+j,.20,62+second*8)
   if i in (3,7): note(9,49,start,.8,42)
  motif=c['motif'][i]
  # second pass orchestration broadens into countermelody and higher voice
  rhythms={3:[1.3,.7,1.85],4:[.85,.60,1.1,1.25]}[len(motif)]
  if c['style'] in ('storm','shadow'): rhythms={3:[.8,.7,2.2],4:[.55,.85,.75,1.6]}[len(motif)]
  pos=.09
  for j,(m,du) in enumerate(zip(motif,rhythms)):
   pitch=degree(m)+(12 if c['style'] in ('luna','forest') and False else 0)
   if c['style'] in ('forest','spark'): pitch+=12
   if c['style']=='shadow': pitch+=12 if j%2 else 0
   if b==15 and j==len(motif)-1: pitch=degree(0)+(12 if c['style'] in ('forest','spark') else 0)
   note(0,pitch,start+pos,du*.92,75+second*6+rng.randint(-5,5)); 
   if second and j in (0,len(motif)-1): note(1,pitch-12,start+pos+.07,du*.94,55)
   pos+=du
  if not second and i%2==1: note(1,inv[1]+12,start+2.0,1.65,52)
 # event rendering 
 rate=32000; frames=[]; pos=0
 for t,on,ch,n,v in sorted(ev):
  target=round(t*tempo*rate); count=target-pos
  if count>0:
   buf=np.empty((count,2),dtype=np.int16); write(synth,count,buf.ctypes.data,0,2,buf.ctypes.data,1,2); frames.append(buf);pos=target
  (noteon(synth,ch,n,v) if on else noteoff(synth,ch,n))
 count=round((64*tempo+2.6)*rate)-pos
 if count>0:
  buf=np.empty((count,2),dtype=np.int16);write(synth,count,buf.ctypes.data,0,2,buf.ctypes.data,1,2);frames.append(buf)
 arr=np.concatenate(frames).astype(np.float32); peak=np.max(np.abs(arr)); arr*=29000/max(peak,1)
 fade=int(rate*1.1); arr[-fade:]*=np.linspace(1,0,fade)[:,None]
 wav=P/(name+'.wav'); 
 with wave.open(str(wav),'wb') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(rate);w.writeframes(arr.astype(np.int16).tobytes())
 mp3=P/(name+'.mp3'); subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),'-c:a','libmp3lame','-b:a','56k','-metadata','title='+c['title'],'-metadata','artist=Forever Chronicles – Original Score',str(mp3)],check=True)
 wav.unlink();delete(synth);print(name,round(len(arr)/rate,1),mp3.stat().st_size,'peak',round(float(peak)),flush=True)

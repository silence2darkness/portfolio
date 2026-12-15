import subprocess, os
D="/downloads/"
W,H,FPS = 1080,1350,25
# (file, start, dur, kind)
segs = [
  ("ad_massager_v1-6eb2d161.mp4", 2.0, 7.0, "v"),
  ("powerbank_tiktok-b6d663b9.mp4", 1.5, 7.0, "v"),
  ("battle_charge-f5d1aac8.mp4", 0.5, 7.5, "h"),
  ("island_ar_fox_s-c1732f86.mp4", 8.0, 7.0, "v"),
]
TR=0.5
clips=[]
for i,(f,ss,dur,kind) in enumerate(segs):
    out=f"tmp/ai{i}.mp4"
    if kind=="v":
        # center-crop 9:16 to 4:5 -> removes burned-in top/bottom banners
        vf=(f"split=2[bg][fg];[bg]crop={W}:{W},scale={W}:{H},gblur=sigma=30[b];"
            f"[fg]crop={W}:{W}[f];[b][f]overlay=(W-w)/2:(H-h)/2,setsar=1,fps={FPS}")
    else:
        # landscape: fit width, blurred background pad
        vf=(f"split=2[bg][fg];[bg]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},gblur=sigma=28[b];"
            f"[fg]scale={W}:-1[f];[b][f]overlay=(W-w)/2:(H-h)/2,setsar=1,fps={FPS}")
    cmd=["ffmpeg","-y","-ss",str(ss),"-t",str(dur),"-i",D+f,"-an","-vf",vf,"-c:v","libx264","-preset","veryfast","-crf","20","-pix_fmt","yuv420p",out]
    r=subprocess.run(cmd,capture_output=True,text=True)
    print(f, r.returncode, r.stderr[-300:] if r.returncode else "")
    clips.append(out)

inputs=[]
for c in clips: inputs += ["-i",c]
filt=[]; prev="[0:v]"; step=segs[0][2]-TR
offs=[]
acc=segs[0][2]-TR
for i in range(1,len(clips)):
    off=round(acc,3)
    acc += segs[i][2]-TR
    outl=f"[v{i}]"
    filt.append(f"{prev}[{i}:v]xfade=transition=fade:duration={TR}:offset={off}{outl}")
    prev=outl
    offs.append(off)
fc=";".join(filt)
r=subprocess.run(["ffmpeg","-y"]+inputs+["-filter_complex",fc,"-map",prev,"-c:v","libx264","-preset","medium","-crf","25","-pix_fmt","yuv420p","-movflags","+faststart","tmp/ai_silent.mp4"],capture_output=True,text=True)
print("concat",r.returncode, offs)
if r.returncode: print(r.stderr[-800:]); raise SystemExit(1)
total=round(sum(s[2] for s in segs) - TR*(len(segs)-1),2)
af=f"afade=t=in:st=0:d=0.6,afade=t=out:st={total-2.0}:d=2.0,volume=0.75"
r=subprocess.run(["ffmpeg","-y","-i","tmp/ai_silent.mp4","-ss","12","-t",str(total),"-i","tmp/music.mp3","-filter:a",af,"-map","0:v","-map","1:a","-c:v","copy","-c:a","aac","-b:a","128k","-shortest","-movflags","+faststart","assets/video/reel.mp4"],capture_output=True,text=True)
print("mux",r.returncode,total,"size",os.path.getsize("assets/video/reel.mp4")//1024,"KB")
if r.returncode: print(r.stderr[-800:])

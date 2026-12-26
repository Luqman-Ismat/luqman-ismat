# Numbered PNGs to H.264 (yuv420p, no sound), with Blender's own FFmpeg.
# ../round-2/bl -b --factory-startup -P site/blender/encode.py -- <frames dir> <out.mp4> <crf> [scrub] [fps30]
# gop30: a whole picture every 30 (default 10). twice: the last picture is held once more, so a 60-a-second film is as long as the 30
# scrub: every frame is a keyframe and there are no B-frames, so a page can seek to any frame at once (scroll-driven films)
import bpy, sys, os
a = sys.argv[sys.argv.index('--') + 1:]; D, OUT, CRF = a[0], a[1], int(a[2]); SCRUB = 'scrub' in a[3:]; fs = sorted(f for f in os.listdir(D) if f.endswith('.png')); fs = fs[:next((int(x[4:]) for x in a[3:] if x.startswith('last')), None)]; fs = fs[::-1] if 'rev' in a[3:] else fs   # last105: the first 105 frames; rev: backward
fs = fs if 'twice' not in a[3:] else ([fs[0]] + fs if 'rev' in a[3:] else fs + [fs[-1]])
S = bpy.context.scene; se = S.sequence_editor_create(); st = se.strips.new_image('f', os.path.join(D, fs[0]), 1, 1)
for f in fs[1:]: st.elements.append(f)
i = bpy.data.images.load(os.path.join(D, fs[0])); r = S.render; r.resolution_x, r.resolution_y = i.size; r.resolution_percentage = 100; r.fps = next((int(x[3:]) for x in a[3:] if x.startswith('fps')), 24)
S.frame_start, S.frame_end = 1, len(fs); st.frame_final_duration = len(fs); S.view_settings.view_transform = 'Standard'
r.image_settings.media_type = 'VIDEO'; r.image_settings.file_format = 'FFMPEG'; r.image_settings.color_mode = 'RGB'; m = r.ffmpeg; m.format = 'MPEG4'; m.codec = 'H264'; m.audio_codec = 'NONE'
m.constant_rate_factor = 'CUSTOM'; m.custom_constant_rate_factor = CRF
m.ffmpeg_preset = 'BEST'; m.gopsize = 1 if SCRUB else next((int(x[3:]) for x in a[3:] if x.startswith('gop')), 10); m.use_max_b_frames = SCRUB; m.max_b_frames = 0; r.use_sequencer = True; r.filepath = OUT; r.use_file_extension = False
bpy.ops.render.render(animation=True)
import subprocess; subprocess.run(['/usr/bin/python3', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tag_srgb.py'), OUT], check=True)  # Blender tags the film BT.709, which shifts the ground in Chrome on macOS
print('WROTE', OUT, os.path.getsize(OUT), len(fs), 'frames', flush=True)

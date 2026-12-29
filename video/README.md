# Rebuilding the demo video

```bash
python frames.py        # drives the live site, writes video/frames/*.png at 12 fps
python prep_frames.py   # composites each frame into a white browser window
python make_video.py    # narration (Kokoro TTS) + scenes -> first-witness-demo.mp4
```

`make_video.py` is the storyboard; `narrated_video.py` is the rendering engine. The middle
act is real footage of the deployed site, not a mock-up. Narration is synthesised locally.

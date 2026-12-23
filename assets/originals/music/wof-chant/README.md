opening-chant.m4a = "Opening Chant | Wheel of Fortune" (YouTube, Game Show Cues, id XXSvYW4J_xs; the owner's pick, Dec 23), as downloaded.
In the game: assets/music/wof-chant-1.mp3 (level -16 LUFS, the silent ends cut):
ffmpeg -i opening-chant.m4a -af "atrim=0.08:4.25,asetpts=PTS-STARTPTS,volume=-2.4dB,afade=t=out:st=4.02:d=0.15" -b:a 192k assets/music/wof-chant-1.mp3

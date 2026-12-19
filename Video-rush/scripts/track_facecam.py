"""
Cadrage vertical 9:16 suivi sur le visage pour le rush facecam.

- détecte le visage avec YuNet (OpenCV) toutes les 3 images,
- interpole + lisse le centre horizontal du visage,
- recadre chaque image en 608x1080 centré sur le visage, redimensionne en 1080x1920,
- conserve l'audio original du rush.

Sortie : Video-rush/assets/facecam-tracked.mp4 (21 s, 30 fps, 1080x1920).
"""
import subprocess
import sys
import numpy as np
import cv2

SRC = r"Video-rush/assets/facecam.mp4"
MODEL = r"Video-rush/scripts/face_detection_yunet.onnx"
OUT = r"Video-rush/assets/facecam-tracked.mp4"

OUT_W, OUT_H = 1080, 1920
CROP_W = 608
FPS_TARGET = 30
DURATION = 21.0
N_FRAMES = int(round(DURATION * FPS_TARGET))

cap = cv2.VideoCapture(SRC)
fps = cap.get(cv2.CAP_PROP_FPS)
src_w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
src_h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

detector = cv2.FaceDetectorYN.create(MODEL, "", (960, 540), 0.6, 0.3, 5000)

centers = np.full(N_FRAMES, np.nan, dtype=np.float64)
detections = 0
for n in range(N_FRAMES):
    ok, frame = cap.read()
    if not ok:
        break
    if n % 3 == 0:
        small = cv2.resize(frame, (960, 540))
        _, faces = detector.detect(small)
        if faces is not None and len(faces):
            f = max(faces, key=lambda r: r[2] * r[3])
            centers[n] = (f[0] + f[2] / 2) * (src_w / 960.0)
            detections += 1
cap.release()
print(f"detections: {detections}/{N_FRAMES // 3}")

idx = np.arange(N_FRAMES)
valid = ~np.isnan(centers)
if valid.sum() < 10:
    centers[:] = src_w / 2
else:
    # Détections valides + rejet des sauts aberrants (médiane glissante sur 5 points).
    vidx = idx[valid]
    vvals = centers[valid].copy()
    med = np.array([
        np.median(vvals[max(0, i - 2):min(len(vvals), i + 3)]) for i in range(len(vvals))
    ])
    outliers = np.abs(vvals - med) > 160
    print("outliers rejected:", [(round(vidx[i] / FPS_TARGET, 2), round(vvals[i])) for i in np.nonzero(outliers)[0]])
    vvals[outliers] = np.nan
    keep = ~np.isnan(vvals)
    centers = np.interp(idx, vidx[keep], vvals[keep])

# Lissage gaussien court (~0.27 s) pour garder une caméra fluide sans retarder le suivi.
sigma = 3.0
radius = int(round(sigma * 3))
kernel = np.exp(-0.5 * (np.arange(-radius, radius + 1) / sigma) ** 2)
kernel /= kernel.sum()
padded = np.pad(centers, (radius, radius), mode="edge")
smooth = np.convolve(padded, kernel, mode="valid")

# Le cadre de recadrage reste dans l'image source.
half = CROP_W / 2.0
smooth = np.clip(smooth, half, src_w - half)
err = np.abs(smooth[valid] - centers[valid])
print(f"tracking error: mean={err.mean():.0f}px max={err.max():.0f}px; center range={smooth.min():.0f}..{smooth.max():.0f}")

cmd = [
    "ffmpeg", "-y", "-v", "error",
    "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{OUT_W}x{OUT_H}", "-r", str(FPS_TARGET), "-i", "-",
    "-i", SRC,
    "-t", f"{DURATION}",
    "-map", "0:v:0", "-map", "1:a:0",
    "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "192k",
    "-movflags", "+faststart",
    OUT,
]
proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)

cap = cv2.VideoCapture(SRC)
for n in range(N_FRAMES):
    ok, frame = cap.read()
    if not ok:
        break
    x0 = int(round(smooth[n] - half))
    x0 = max(0, min(src_w - CROP_W, x0))
    crop = frame[:, x0:x0 + CROP_W]
    resized = cv2.resize(crop, (OUT_W, OUT_H), interpolation=cv2.INTER_CUBIC)
    proc.stdin.write(resized.tobytes())
cap.release()
proc.stdin.close()
code = proc.wait()
print("ffmpeg exit", code)
sys.exit(code)

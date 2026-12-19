import { useEffect, useRef, useState } from "react";

/**
 * Webcam -> mentor's gesture WebSocket (FastAPI /ws/gesture).
 *
 * Protocol (same as connect_websock.py and CameraCapture.jsx):
 *   1. connect, wait for  { "type": "ready" }
 *   2. warm-up: send ONE captured frame 3 times, wait for a detection_result
 *   3. loop: every 2 s capture exactly 3 JPEG frames (at 0, 0.67, 1.33 s),
 *      send them as binary, wait for ONE
 *      { "type": "detection_result", "gestures": [...], "shoot": bool,
 *        "command": "SHOOT" | "NO_SHOOT", "performance": {...} }
 *   4. batches start at least 2 s apart
 *
 * onResult({ gestures, shoot, command }) is called for every real batch.
 */
const BATCH_SIZE = 3;
const BATCH_INTERVAL = 2000;
const FRAME_INTERVAL = BATCH_INTERVAL / BATCH_SIZE;
const JPEG_QUALITY = 0.8;
const RESULT_TIMEOUT = 20000;
const CONNECT_TIMEOUT = 60000; // RunPod can take a while to wake up; the Python client waits forever

const sleepUntil = (t) => {
  const ms = t - performance.now();
  return ms > 0 ? new Promise((r) => setTimeout(r, ms)) : Promise.resolve();
};

export function useGestureSocket({ url, onResult }) {
  const [enabled, setEnabled] = useState(false);
  const [status, setStatus] = useState("off"); // off | camera | connecting | warming up | live | error
  const [error, setError] = useState("");
  const [gestures, setGestures] = useState([]);
  const [command, setCommand] = useState("WAITING");
  const [batches, setBatches] = useState(0);

  const videoRef = useRef(null);
  const onResultRef = useRef(onResult);
  onResultRef.current = onResult;

  useEffect(() => {
    if (!enabled) return;

    let active = true;
    let ws = null;
    let stream = null;
    let pending = null; // { resolve, reject, timer }
    let readyWaiter = null;
    const canvas = document.createElement("canvas");

    const failPending = (err) => {
      if (pending) {
        clearTimeout(pending.timer);
        pending.reject(err);
        pending = null;
      }
      if (readyWaiter) {
        readyWaiter.reject(err);
        readyWaiter = null;
      }
    };

    const captureFrame = () => {
      const video = videoRef.current;
      if (!video || video.readyState < 2) throw new Error("Camera frame is not ready");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
      return new Promise((resolve, reject) =>
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("JPEG encoding failed"))),
          "image/jpeg",
          JPEG_QUALITY
        )
      );
    };

    const connect = () =>
      new Promise((resolve, reject) => {
        let opened = false;
        const timer = setTimeout(() => {
          reject(
            new Error(
              opened
                ? "Connected, but the server never sent 'ready' (is its RunPod connection up?)"
                : `Could not connect to ${url} within ${CONNECT_TIMEOUT / 1000} s (server off, wrong address, or port 8000 blocked by a firewall)`
            )
          );
          readyWaiter = null;
        }, CONNECT_TIMEOUT);
        readyWaiter = {
          resolve: () => { clearTimeout(timer); resolve(); },
          reject: (e) => { clearTimeout(timer); reject(e); },
        };
        ws = new WebSocket(url);
        ws.binaryType = "arraybuffer";
        ws.onopen = () => {
          opened = true;
          console.log("[gesture] socket open, waiting for { type: 'ready' }");
          setStatus("waiting for server ready");
        };

        ws.onmessage = (ev) => {
          let msg;
          try {
            msg = JSON.parse(ev.data);
          } catch {
            return;
          }
          console.log("[gesture] server message:", msg);
          if (msg.type === "ready") {
            readyWaiter?.resolve();
            readyWaiter = null;
          } else if (msg.type === "error" || msg.error) {
            failPending(new Error(msg.message || msg.error || "Server error"));
          } else if (msg.type === "detection_result" && pending) {
            clearTimeout(pending.timer);
            pending.resolve(msg);
            pending = null;
          }
        };
        ws.onerror = () => failPending(new Error(`Cannot reach ${url}`));
        ws.onclose = () => failPending(new Error("WebSocket disconnected"));
      });

    // Send exactly 3 binary frames, then wait for one detection_result.
    const sendBatch = async (blobs) => {
      if (!ws || ws.readyState !== WebSocket.OPEN) throw new Error("WebSocket is not connected");
      if (blobs.length !== BATCH_SIZE) throw new Error(`Expected ${BATCH_SIZE} frames`);

      const response = new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          pending = null;
          reject(new Error("Server did not answer in time"));
        }, RESULT_TIMEOUT);
        pending = { resolve, reject, timer };
      });

      for (const blob of blobs) {
        ws.send(await blob.arrayBuffer());
      }
      return response;
    };

    (async () => {
      try {
        setError("");
        setStatus("camera");
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
          audio: false,
        });
        if (!active) {
          // React dev (StrictMode) mounts twice: release the camera of the cancelled run
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        videoRef.current.srcObject = stream;
        await videoRef.current.play();

        setStatus("connecting");
        console.log("[gesture] connecting to", url);
        await connect();
        if (!active) return;

        // Warm-up: same frame 3 times (the backend always wants 3 frames)
        setStatus("warming up");
        const first = await captureFrame();
        await sendBatch([first, first, first]);
        if (!active) return;

        setStatus("live");
        while (active) {
          const batchStart = performance.now();
          const frames = [];
          for (let i = 0; i < BATCH_SIZE; i++) {
            await sleepUntil(batchStart + i * FRAME_INTERVAL);
            if (!active) return;
            frames.push(await captureFrame());
          }

          const result = await sendBatch(frames);
          if (!active) return;

          const list = Array.isArray(result.gestures) ? result.gestures : [];
          const shoot = result.shoot === true;
          const cmd = result.command || (shoot ? "SHOOT" : "NO_SHOOT");
          setGestures(list);
          setCommand(cmd);
          setBatches((n) => n + 1);
          onResultRef.current?.({ gestures: list, shoot, command: cmd });

          await sleepUntil(batchStart + BATCH_INTERVAL);
        }
      } catch (e) {
        if (active) {
          setError(e?.message || String(e));
          setStatus("error");
        }
      }
    })();

    return () => {
      active = false;
      failPending(new Error("stopped"));
      if (ws) {
        ws.onclose = null;
        ws.onerror = null;
        ws.close();
      }
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
      setStatus((s) => (s === "error" ? s : "off"));
    };
  }, [enabled, url]);

  return { videoRef, enabled, setEnabled, status, error, gestures, command, batches };
}

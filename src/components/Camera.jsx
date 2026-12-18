import { useState, useRef, useEffect } from "react";
import { btn, alt } from "../ui";

// Live capture only: there is deliberately no upload option.
export default function Camera({ photo, onShot }) {
  const video = useRef(null);
  const stream = useRef(null);
  const [state, setState] = useState("off");
  const stop = () => stream.current?.getTracks().forEach((t) => t.stop());
  useEffect(() => stop, []);
  useEffect(() => {
    if (state === "on" && video.current) video.current.srcObject = stream.current;
  }, [state]);
  async function start() {
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
      setState("on");
    } catch {
      setState("blocked");
    }
  }
  function shoot() {
    const v = video.current;
    if (!v.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d").drawImage(v, 0, 0);
    stop();
    setState("off");
    onShot(c.toDataURL("image/jpeg", 0.7));
  }
  if (photo)
    return (
      <div className="space-y-2">
        {photo === "demo" ? <p className="rounded bg-stone-200 p-6 text-center">Demo photo</p> : <img src={photo} alt="Captured face" className="w-48 rounded-md" />}
        <button className={alt} onClick={() => onShot(null)}>Retake photo</button>
      </div>
    );
  return (
    <div className="space-y-2">
      {state === "on" && <video ref={video} autoPlay playsInline muted className="w-full max-w-xs rounded-md bg-black" />}
      {state === "on" ? <button className={btn} onClick={shoot}>Take photo</button> : <button className={btn} onClick={start}>Open camera</button>}
      {state === "blocked" && (
        <div className="space-y-2 text-sm">
          <p>Camera is unavailable. Allow camera access and try again.</p>
          <button className={alt} onClick={() => onShot("demo")}>Use demo photo (testing only)</button>
        </div>
      )}
    </div>
  );
}

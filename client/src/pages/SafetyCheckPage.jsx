import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { io } from "socket.io-client";
import { AlertTriangle, CheckCircle2, Volume2, VolumeX } from "lucide-react";
import { api } from "../lib/api";
import { useAuthStore } from "../store/authStore";

export default function SafetyCheckPage() {
  const token = useAuthStore((s) => s.token);
  const qc = useQueryClient();
  const [sound, setSound] = useState(false);
  const audioContextRef = useRef(null);
  const { data, isLoading } = useQuery({
    queryKey: ["active-safety-jobs"],
    queryFn: async () => (await api.get("/safety/active")).data,
    staleTime: 3000,
  });

  const jobs = data?.jobs || [];

  useEffect(() => {
    const socket = io(
      import.meta.env.VITE_SOCKET_URL || "http://localhost:5000",
      { auth: { token }, transports: ["websocket", "polling"] },
    );

    socket.on("safety:job-created", () => {
      qc.invalidateQueries({ queryKey: ["active-safety-jobs"] });
    });

    socket.on("safety:job-signed-out", () => {
      qc.invalidateQueries({ queryKey: ["active-safety-jobs"] });
    });

    socket.on("safety:active-count", () => {
      qc.invalidateQueries({ queryKey: ["active-safety-jobs"] });
    });

    return () => socket.disconnect();
  }, [token, qc]);

  useEffect(() => {
    const audioContext = audioContextRef.current;

    if (
      !sound ||
      !audioContext ||
      audioContext.state !== "running" ||
      jobs.length === 0
    ) {
      return;
    }

    // Main high-pitched alarm tone.
    const alarmOscillator = audioContext.createOscillator();
    const alarmGain = audioContext.createGain();

    // Modulates the pitch to create a repeating siren effect.
    const pitchOscillator = audioContext.createOscillator();
    const pitchGain = audioContext.createGain();

    // Modulates volume to create a strong repeating alarm pulse.
    const pulseOscillator = audioContext.createOscillator();
    const pulseGain = audioContext.createGain();

    alarmOscillator.type = "sawtooth";
    alarmOscillator.frequency.value = 1050;

    pitchOscillator.type = "sine";
    pitchOscillator.frequency.value = 2.2;
    pitchGain.gain.value = 280;

    pulseOscillator.type = "sine";
    pulseOscillator.frequency.value = 3.2;
    pulseGain.gain.value = 0.035;

    alarmGain.gain.value = 0.055;

    pitchOscillator.connect(pitchGain);
    pitchGain.connect(alarmOscillator.frequency);

    pulseOscillator.connect(pulseGain);
    pulseGain.connect(alarmGain.gain);

    alarmOscillator.connect(alarmGain);
    alarmGain.connect(audioContext.destination);

    const now = audioContext.currentTime;

    alarmOscillator.start(now);
    pitchOscillator.start(now);
    pulseOscillator.start(now);

    return () => {
      [alarmOscillator, pitchOscillator, pulseOscillator].forEach(
        (oscillator) => {
          try {
            oscillator.stop();
            oscillator.disconnect();
          } catch {
            // Oscillator may already have stopped.
          }
        },
      );

      [alarmGain, pitchGain, pulseGain].forEach((gain) => gain.disconnect());
    };
  }, [sound, jobs.length]);

  const enableSound = async () => {
    try {
      let ctx = audioContextRef.current;

      if (!ctx || ctx.state === "closed") {
        ctx = new window.AudioContext();
        audioContextRef.current = ctx;
      }

      await ctx.resume();
      setSound(true);
    } catch (error) {
      console.error("Unable to enable alarm audio:", error);
      setSound(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">
            Safety Check / Live monitoring
          </p>
          <h1 className="mt-2 text-3xl font-black text-brand-950">
            High-risk work visibility
          </h1>
          <p className="mt-2 text-slate-500">
            A live operational view for authorized Safety Personnel.
          </p>
        </div>
        <button
          onClick={sound ? () => setSound(false) : enableSound}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-brand-900"
        >
          {sound ? <Volume2 size={17} /> : <VolumeX size={17} />}{" "}
          {sound ? "Alert sound enabled" : "Enable alert sound"}
        </button>
      </div>
      <div className="mt-7 rounded-3xl bg-brand-950 p-7 text-white shadow-panel md:p-9">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-safety-500">
              Active high-risk jobs
            </p>
            <p className="mt-2 text-6xl font-black tabular-nums">
              {isLoading ? "—" : jobs.length}
            </p>
            <p className="mt-2 text-sm text-slate-300">
              Live count of jobs currently signed in.
            </p>
          </div>
          <div
            className={`flex items-center gap-3 rounded-2xl px-5 py-4 ${jobs.length ? "bg-red-500/15 text-red-200" : "bg-emerald-500/15 text-emerald-200"}`}
          >
            {jobs.length ? (
              <AlertTriangle size={25} />
            ) : (
              <CheckCircle2 size={25} />
            )}
            <div>
              <p className="font-black">
                {jobs.length ? "ACTIVE WORK REQUIRES VISIBILITY" : "ALL CLEAR"}
              </p>
              <p className="mt-1 text-xs opacity-80">
                {jobs.length
                  ? "Review the active job cards below."
                  : "No active high-risk jobs are currently signed in."}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-7 flex items-center justify-between">
        <h2 className="text-xl font-black text-brand-950">Active job alerts</h2>
        <span className="text-xs font-semibold text-slate-400">
          Updates automatically
        </span>
      </div>
      {jobs.length === 0 && !isLoading ? (
        <div className="mt-4 rounded-2xl border border-dashed border-emerald-300 bg-emerald-50 p-10 text-center">
          <CheckCircle2 className="mx-auto text-emerald-600" size={35} />
          <h3 className="mt-3 text-lg font-black text-emerald-900">
            ALL CLEAR — No Active High-Risk Jobs
          </h3>
          <p className="mt-1 text-sm text-emerald-800">
            The active alert board is clear.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {jobs.map((job) => (
            <article
              key={job._id}
              className="relative flex aspect-square w-full max-w-[260px] flex-col items-center justify-center rounded-full border-[5px] border-red-600 bg-red-50 p-6 text-center animate-pulse shadow-[0_0_25px_rgba(239,68,68,0.55),0_0_55px_rgba(239,68,68,0.25)]"
            >
              <div className="pointer-events-none absolute inset-2 rounded-full border-4 border-red-500 animate-ping opacity-60" />

              <div className="pointer-events-none absolute inset-[-5px] rounded-full border-2 border-red-400 opacity-80" />

              <h3 className="relative z-10 break-all text-3xl font-black text-red-800">
                {job.equipmentTag}
              </h3>
            </article>
          ))}
        </div>
      )}
      <p className="mt-6 text-xs leading-5 text-slate-400">
        Sound is opt-in because browsers require a user gesture. For production,
        define acknowledgement, escalation and redundant alert delivery with
        NLNG Safety/IT teams.
      </p>
    </div>
  );
}
function Info({ label, value }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className="mt-1 truncate text-sm font-bold text-brand-950">{value}</p>
    </div>
  );
}

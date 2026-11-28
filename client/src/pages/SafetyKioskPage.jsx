import { useEffect, useState } from "react";
import { api, kioskApi } from "../lib/api";
import { ShieldCheck } from "lucide-react";

// Prevent duplicate activation requests during React Strict Mode mounting.
let kioskActivationPromise = null;

async function activateKioskSession() {
  if (!kioskActivationPromise) {
    kioskActivationPromise = api
      .post("/auth/kiosk-session")
      .then(({ data }) => {
        if (!data.token) {
          throw new Error("The server did not return a kiosk session.");
        }

        localStorage.setItem("safi-kiosk-token", data.token);
        return data;
      })
      .finally(() => {
        kioskActivationPromise = null;
      });
  }

  return kioskActivationPromise;
}

export default function SafetyKioskPage() {
  const [mode, setMode] = useState("in");
  const [form, setForm] = useState({
    permitNumber: "",
    equipmentTag: "",
  });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [stationReady, setStationReady] = useState(false);
  const [activationError, setActivationError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const activate = async () => {
      try {
        setActivationError("");
        await activateKioskSession();

        if (!cancelled) {
          setStationReady(true);
        }
      } catch (err) {
        if (!cancelled) {
          setActivationError(
            err.response?.data?.message ||
              err.message ||
              "Unable to activate the Entrance Kiosk.",
          );
        }
      }
    };

    activate();

    return () => {
      cancelled = true;
    };
  }, []);

  const submit = async (e) => {
    e.preventDefault();

    if (!stationReady || busy) return;

    setBusy(true);
    setMessage("");

    const endpoint = mode === "in" ? "/kiosk/sign-in" : "/kiosk/sign-out";

    try {
      let response;

      try {
        response = await kioskApi.post(endpoint, form);
      } catch (err) {
        // Recover automatically if the kiosk session has expired or been revoked.
        if (err.response?.status !== 401) {
          throw err;
        }

        localStorage.removeItem("safi-kiosk-token");
        setStationReady(false);

        await activateKioskSession();

        response = await kioskApi.post(endpoint, form);
        setStationReady(true);
      }

      setMessage(
        mode === "in"
          ? "High-risk job signed in. Safety Personnel have been notified."
          : "Job signed out. Its active alert has been cleared.",
      );

      setForm({ permitNumber: "", equipmentTag: "" });
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
          "Unable to process this entry. Please try again.",
      );

      if (err.response?.status === 401) {
        setStationReady(false);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-3xl bg-brand-950 p-7 text-white md:p-10">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-safety-500 text-brand-950">
            <ShieldCheck size={26} />
          </span>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-safety-500">
              SAFI / Safety Check
            </p>
            <h1 className="text-2xl font-black">High-risk job entry</h1>
          </div>
        </div>

        <p className="mt-5 text-sm leading-6 text-slate-300">
          Record a high-risk job before work begins, and sign it out when the
          activity is no longer ongoing.
        </p>

        <div className="mt-7 grid grid-cols-2 rounded-xl bg-white/10 p-1">
          <button
            type="button"
            onClick={() => {
              setMode("in");
              setMessage("");
            }}
            className={`rounded-lg px-4 py-3 text-sm font-bold ${
              mode === "in"
                ? "bg-safety-500 text-brand-950"
                : "text-white"
            }`}
          >
            Sign in
          </button>

          <button
            type="button"
            onClick={() => {
              setMode("out");
              setMessage("");
            }}
            className={`rounded-lg px-4 py-3 text-sm font-bold ${
              mode === "out"
                ? "bg-safety-500 text-brand-950"
                : "text-white"
            }`}
          >
            Sign out
          </button>
        </div>

        {!stationReady && (
          <div className="mt-5 rounded-xl bg-white/10 p-4 text-sm">
            {activationError ? (
              <div className="space-y-3">
                <p className="text-red-300">{activationError}</p>

                <button
                  type="button"
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await activateKioskSession();
                      setStationReady(true);
                      setActivationError("");
                    } catch (err) {
                      setActivationError(
                        err.response?.data?.message ||
                          "Unable to activate the station.",
                      );
                    } finally {
                      setBusy(false);
                    }
                  }}
                  disabled={busy}
                  className="rounded-lg bg-safety-500 px-4 py-2 font-bold text-brand-950 disabled:opacity-60"
                >
                  {busy ? "Activating..." : "Retry activation"}
                </button>
              </div>
            ) : (
              <p>Activating Entrance Kiosk...</p>
            )}
          </div>
        )}

        {stationReady && (
          <p className="mt-5 flex items-center gap-2 text-sm font-semibold text-safety-500">
            <span className="h-2 w-2 rounded-full bg-safety-500" />
            Entrance Kiosk is active
          </p>
        )}

        <form onSubmit={submit} className="mt-6 space-y-5">
          <label className="block text-sm font-bold">
            Permit number
            <input
              required
              autoFocus
              value={form.permitNumber}
              onChange={(e) =>
                setForm({ ...form, permitNumber: e.target.value })
              }
              disabled={!stationReady || busy}
              className="mt-2 w-full rounded-xl border border-white/20 bg-white px-4 py-4 text-lg font-semibold text-brand-950 outline-none focus:ring-4 focus:ring-safety-500/40 disabled:opacity-60"
              placeholder="Enter permit number"
            />
          </label>

          <label className="block text-sm font-bold">
            Equipment tag
            <input
              required
              value={form.equipmentTag}
              onChange={(e) =>
                setForm({ ...form, equipmentTag: e.target.value })
              }
              disabled={!stationReady || busy}
              className="mt-2 w-full rounded-xl border border-white/20 bg-white px-4 py-4 text-lg font-semibold text-brand-950 outline-none focus:ring-4 focus:ring-safety-500/40 disabled:opacity-60"
              placeholder="Enter equipment tag"
            />
          </label>

          {message && (
            <div className="rounded-xl bg-white/10 p-4 text-sm">
              {message}
            </div>
          )}

          <button
            disabled={busy || !stationReady}
            className="w-full rounded-xl bg-safety-500 px-5 py-4 font-black text-brand-950 hover:bg-amber-400 disabled:opacity-60"
          >
            {busy
              ? "Processing…"
              : !stationReady
                ? "Activating station…"
                : mode === "in"
                  ? "Confirm high-risk job sign-in"
                  : "Confirm job sign-out"}
          </button>
        </form>
      </div>

      <p className="mt-4 text-xs leading-5 text-slate-400">
        This shared kiosk uses a restricted station session. Permit number and
        equipment tag identify an active record but do not independently verify
        the identity or authority of the person signing out. Resolve that
        control with NLNG before deployment.
      </p>
    </div>
  );
}
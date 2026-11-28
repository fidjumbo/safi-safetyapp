import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { ShieldCheck, Upload, Radio, UserRound } from "lucide-react";

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [radioNumber, setRadioNumber] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const token = sessionStorage.getItem("safiOnboardingToken");

  useEffect(() => {
    if (!token) navigate("/register", { replace: true });
  }, [token, navigate]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Only JPG, PNG and WebP images are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Your profile picture must not exceed 5 MB.");
      return;
    }

    setError("");
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (!image) {
      setError("Please upload your profile picture.");
      return;
    }

    if (!radioNumber.trim()) {
      setError("Please enter your radio number.");
      return;
    }

    setBusy(true);

    try {
      const payload = new FormData();
      payload.append("profileImage", image);
      payload.append("radioNumber", radioNumber.trim());

      await api.post("/profiles/onboarding", payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      navigate("/registration-pending", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to complete your profile. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-10">
      <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-6 shadow-panel md:p-10">
        <div className="mb-8 flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-900 text-white">
            <ShieldCheck size={27} />
          </div>
          <div>
            <p className="text-xl font-black tracking-widest text-brand-950">
              SAFI
            </p>
            <p className="text-xs text-slate-500">
              Safety & Permit Operations
            </p>
          </div>
        </div>

        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">
          Final registration step
        </p>
        <h1 className="mt-2 text-3xl font-black text-brand-950">
          Complete your profile
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Add your profile photograph and radio number to complete your
          registration. Both details can be updated later.
        </p>

        <form onSubmit={submit} className="mt-8 space-y-6">
          <div>
            <label className="text-sm font-semibold text-slate-700">
              Passport-style profile picture *
            </label>

            <div className="mt-3 flex flex-col items-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6">
              {preview ? (
                <img
                  src={preview}
                  alt="Profile preview"
                  className="h-32 w-32 rounded-full border-4 border-white object-cover shadow"
                />
              ) : (
                <div className="grid h-32 w-32 place-items-center rounded-full bg-slate-200 text-slate-500">
                  <UserRound size={52} />
                </div>
              )}

              <label className="mt-5 flex cursor-pointer items-center gap-2 rounded-xl bg-brand-900 px-5 py-3 text-sm font-bold text-white hover:bg-brand-800">
                <Upload size={17} />
                {image ? "Change photograph" : "Upload photograph"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleImage}
                />
              </label>

              <p className="mt-3 text-xs text-slate-500">
                JPG, PNG or WebP · Maximum 5 MB
              </p>
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Radio number *
            </label>
            <div className="relative mt-2">
              <Radio
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                required
                maxLength={30}
                value={radioNumber}
                onChange={(e) => setRadioNumber(e.target.value)}
                placeholder="Enter your assigned radio number"
                className="w-full rounded-xl border border-slate-300 py-3.5 pl-12 pr-4 outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-brand-900 px-5 py-4 font-bold text-white shadow-lg transition hover:bg-brand-800 disabled:opacity-60"
          >
            {busy ? "Submitting profile…" : "Complete registration"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Your information will be reviewed by a SAFI administrator.
        </p>
      </div>
    </main>
  );
}

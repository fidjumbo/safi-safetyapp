
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  UserRound,
  ShieldCheck,
  Mail,
  Phone,
  Building2,
  MapPin,
  Radio,
  CalendarDays,
  IdCard,
  PencilLine,
  Save,
  Sparkles,
} from "lucide-react";
import { api } from "../lib/api";
import { useAuthStore } from "../store/authStore";

export default function ProfilePage() {
  const { id } = useParams();
  const currentUser = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();

  const isOwnProfile = !id || id === currentUser?.id;
  const endpoint = isOwnProfile ? "/profiles/me" : `/profiles/${id}`;

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    radioNumber: "",
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["profile", isOwnProfile ? "me" : id],
    queryFn: async () => {
      const response = await api.get(endpoint);
      return response.data.profile;
    },
  });

  useEffect(() => {
    if (data) {
      setForm({
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        radioNumber: data.radioNumber || "",
      });
    }
  }, [data]);

  const updateProfile = useMutation({
    mutationFn: async () => {
      const response = await api.patch("/profiles/me", form);
      return response.data;
    },
    onSuccess: (result) => {
      queryClient.setQueryData(["profile", "me"], result.profile);
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      alert("Profile updated successfully.");
    },
  });

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-blue-100 text-blue-600">
            <ShieldCheck size={30} className="animate-pulse" />
          </div>
          <p className="mt-4 font-semibold text-slate-700">
            Loading your profile...
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Preparing your SAFI account information
          </p>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="m-4 rounded-3xl border border-red-200 bg-white p-8 text-center shadow-lg">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-red-100 text-red-600">
          <UserRound size={26} />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">
          Profile unavailable
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Unable to load this profile. Please try again.
        </p>
      </div>
    );
  }

  const fullName = `${data.firstName} ${data.lastName}`;

  return (
    <div className="mx-auto p-2 w-full max-w-5xl space-y-7 pb-10">

      {/* PROFILE HEADER */}
      <section className="relative overflow-hidden rounded-[2rem] bg-[#071D3A] shadow-xl shadow-blue-950/10">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B3470] via-[#09264B] to-[#06152D]" />

        <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl" />

        <div className="relative">
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-5 sm:px-9">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-blue-500 text-white shadow-lg shadow-blue-500/30">
                <ShieldCheck size={24} />
              </div>
              <div>
                <p className="text-sm font-black tracking-[0.2em] text-white">
                  SAFI
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-200">
                  User Profile
                </p>
              </div>
            </div>

            <div className="hidden items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-400/10 px-4 py-2 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
              <span className="text-xs font-bold text-emerald-300">
                Account Profile
              </span>
            </div>
          </div>

          <div className="px-6 py-9 sm:px-10 sm:py-12">
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-end">
              <div className="relative shrink-0">
                {data.profileImageUrl ? (
                  <img
                    src={data.profileImageUrl}
                    alt={fullName}
                    className="h-28 w-28 rounded-[1.8rem] border-[5px] border-white/90 bg-white object-cover shadow-2xl shadow-black/30 sm:h-36 sm:w-36"
                  />
                ) : (
                  <div className="grid h-28 w-28 place-items-center rounded-[1.8rem] border-[5px] border-white/90 bg-gradient-to-br from-blue-500 to-teal-400 text-4xl font-black text-white shadow-2xl sm:h-36 sm:w-36">
                    {data.firstName?.[0]?.toUpperCase()}
                    {data.lastName?.[0]?.toUpperCase()}
                  </div>
                )}

                <div className="absolute -bottom-2 -right-2 grid h-10 w-10 place-items-center rounded-xl border-4 border-[#09264B] bg-emerald-400 text-[#06233D]">
                  <ShieldCheck size={19} />
                </div>
              </div>

              <div className="min-w-0 flex-1 text-center sm:pb-1 sm:text-left">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-blue-200">
                  <Sparkles size={13} />
                  SAFI Personnel
                </div>

                <h1 className="break-words text-3xl font-black tracking-tight text-white sm:text-4xl">
                  {fullName}
                </h1>

                <p className="mt-3 inline-flex items-center rounded-lg bg-teal-400/15 px-3 py-1.5 text-sm font-bold capitalize text-teal-300">
                  {data.role?.replaceAll("_", " ")}
                </p>
              </div>
            </div>
          </div>

          <div className="h-1.5 bg-gradient-to-r from-blue-500 via-cyan-400 to-teal-400" />
        </div>
      </section>

      {/* PERSONAL INFORMATION */}
      <section className="overflow-hidden rounded-[1.8rem] border border-slate-200/80 bg-white shadow-lg shadow-slate-200/40">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-6 py-6 sm:px-8">
          <div className="flex items-center gap-4">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-blue-600">
              <UserRound size={23} />
            </div>
            <div>
              <h2 className="text-lg font-black text-[#071D3A]">
                Personal Information
              </h2>
              <p className="mt-1 text-xs font-medium text-slate-400">
                Account and operational details
              </p>
            </div>
          </div>

          <span className="rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-blue-700">
            Profile Details
          </span>
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-8">
          <ProfileDetail
            icon={Mail}
            label="Email Address"
            value={data.email || "—"}
            color="blue"
          />

          {isOwnProfile && (
            <ProfileDetail
              icon={Phone}
              label="Phone Number"
              value={data.phone || "—"}
              color="teal"
            />
          )}

          <ProfileDetail
            icon={Building2}
            label="Company"
            value={data.company?.name || "Not applicable"}
            color="indigo"
          />

          <ProfileDetail
            icon={MapPin}
            label="Assigned Area"
            value={data.area || "Not applicable"}
            color="orange"
          />

          <ProfileDetail
            icon={Radio}
            label="Radio Number"
            value={data.radioNumber || "Not provided"}
            color="teal"
          />

          <ProfileDetail
            icon={CalendarDays}
            label="Member Since"
            value={
              data.createdAt
                ? new Date(data.createdAt).toLocaleDateString()
                : "—"
            }
            color="blue"
          />
        </div>
      </section>

      {/* VERIFICATION DOCUMENTS */}
      {isOwnProfile && (
        <section className="overflow-hidden rounded-[1.8rem] border border-slate-200/80 bg-white shadow-lg shadow-slate-200/40">
          <div className="border-b border-slate-100 px-6 py-6 sm:px-8">
            <div className="flex items-center gap-4">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-teal-600">
                <IdCard size={24} />
              </div>
              <div>
                <h2 className="text-lg font-black text-[#071D3A]">
                  Verification Documents
                </h2>
                <p className="mt-1 text-xs font-medium text-slate-400">
                  Your submitted identification documents
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-start justify-center gap-8 p-6 sm:gap-12 sm:p-8">
            <div className="min-w-0 max-w-full">
              <div className="mb-4 flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-blue-500" />
                <h3 className="text-sm font-bold text-[#071D3A]">
                  Profile Picture
                </h3>
              </div>

              {data.profileImageUrl ? (
                <img
                  src={data.profileImageUrl}
                  alt="Profile"
                  className="block h-auto w-auto max-h-96 max-w-full rounded-2xl object-contain shadow-lg shadow-slate-200/70"
                />
              ) : (
                <div className="rounded-2xl bg-slate-50 p-6 text-sm font-medium text-slate-500">
                  No profile picture available.
                </div>
              )}
            </div>

            <div className="min-w-0 max-w-full">
              <div className="mb-4 flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-teal-500" />
                <h3 className="text-sm font-bold text-[#071D3A]">
                  Official ID Card
                </h3>
              </div>

              {data.officialIdImageUrl ? (
                <img
                  src={data.officialIdImageUrl}
                  alt="Official ID card"
                  className="block h-auto w-auto max-h-96 max-w-full rounded-2xl object-contain shadow-lg shadow-slate-200/70"
                />
              ) : (
                <div className="rounded-2xl bg-slate-50 p-6 text-sm font-medium text-slate-500">
                  No ID card available.
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* EDIT PROFILE */}
      {isOwnProfile && (
        <section className="overflow-hidden rounded-[1.8rem] border border-slate-200/80 bg-white shadow-lg shadow-slate-200/40">
          <div className="relative overflow-hidden bg-gradient-to-r from-[#071D3A] to-[#104B86] px-6 py-7 sm:px-8">
            <div className="absolute -right-10 -top-20 h-48 w-48 rounded-full bg-blue-400/20 blur-2xl" />

            <div className="relative flex items-center gap-4">
              <div className="grid h-12 w-12 place-items-center rounded-2xl border border-white/15 bg-white/10 text-white">
                <PencilLine size={23} />
              </div>
              <div>
                <h2 className="text-xl font-black text-white">
                  Edit Your Profile
                </h2>
                <p className="mt-1 text-xs font-medium text-blue-100">
                  Keep your personal information up to date.
                </p>
              </div>
            </div>
          </div>

          <form
            className="space-y-6 p-6 sm:p-8"
            onSubmit={(event) => {
              event.preventDefault();
              updateProfile.mutate();
            }}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <ProfileInput
                label="First Name"
                value={form.firstName}
                onChange={(value) => setForm({ ...form, firstName: value })}
              />
              <ProfileInput
                label="Last Name"
                value={form.lastName}
                onChange={(value) => setForm({ ...form, lastName: value })}
              />
            </div>

            <ProfileInput
              label="Radio Number"
              value={form.radioNumber}
              onChange={(value) => setForm({ ...form, radioNumber: value })}
            />

            {updateProfile.isError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
                {updateProfile.error?.response?.data?.message ||
                  "Could not update your profile."}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
              <p className="text-xs text-slate-400">
                Make sure your information is accurate.
              </p>

              <button
                type="submit"
                disabled={updateProfile.isPending}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition duration-200 hover:-translate-y-0.5 hover:from-blue-700 hover:to-blue-800 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                <Save size={17} />
                {updateProfile.isPending ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}

function ProfileDetail({ icon: Icon, label, value, color = "blue" }) {
  const colorStyles = {
    blue: "bg-blue-50 text-blue-600",
    teal: "bg-teal-50 text-teal-600",
    indigo: "bg-indigo-50 text-indigo-600",
    orange: "bg-orange-50 text-orange-600",
  };

  return (
    <div className="group flex min-w-0 items-start gap-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 transition duration-200 hover:border-blue-200 hover:bg-blue-50/40">
      <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${colorStyles[color]}`}>
        <Icon size={20} />
      </div>

      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">
          {label}
        </p>
        <p className="mt-2 break-words text-sm font-bold text-[#071D3A]">
          {value}
        </p>
      </div>
    </div>
  );
}

function ProfileInput({ label, value, onChange }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600">
        {label}
      </span>

      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-semibold text-[#071D3A] outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
      />
    </label>
  );
}

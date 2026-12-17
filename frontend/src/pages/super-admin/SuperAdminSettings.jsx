import { useEffect, useState } from "react";
import { UserRound, Mail, LockKeyhole, Save, Loader2, Eye, EyeOff, ShieldCheck, CheckCircle2, AlertCircle } from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const emptyNotice = { type: "", text: "" };
const Notice = ({ notice }) => !notice.text ? null : (
  <div role="alert" className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${notice.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-rose-200 bg-rose-50 text-rose-700"}`}>
    {notice.type === "success" ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}<span>{notice.text}</span>
  </div>
);
const Field = ({ label, icon: Icon, className = "", ...props }) => (
  <label className="block">
    <span className="mb-2 block text-sm font-semibold text-slate-700">{label}</span>
    <span className="relative flex items-center">
      {Icon && <Icon size={17} className="pointer-events-none absolute left-4 text-slate-400" />}
      <input {...props} className={`w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 ${Icon ? "pl-11" : ""} ${className}`} />
    </span>
  </label>
);
const Section = ({ icon: Icon, title, description, children }) => (
  <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-4 sm:px-6 sm:py-5">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Icon size={20} /></div>
      <div><h3 className="font-semibold text-slate-900">{title}</h3><p className="mt-0.5 text-xs text-slate-500">{description}</p></div>
    </div>
    {children}
  </section>
);

const SuperAdminSettings = () => {
  const { updateUser } = useAuth();
  const [profile, setProfile] = useState({ name: "", email: "", phone: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState({ profile: false, email: false, password: false });
  const [notice, setNotice] = useState({ profile: emptyNotice, email: emptyNotice, password: emptyNotice });
  const [emailForm, setEmailForm] = useState({ newEmail: "", currentPassword: "" });
  const [password, setPassword] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [visible, setVisible] = useState({ email: false, current: false, next: false, confirm: false });

  useEffect(() => {
    let mounted = true;
    api.get("/auth/me").then(({ data }) => {
      if (mounted) setProfile({ name: data.data.name || "", email: data.data.email || "", phone: data.data.phone || "" });
    }).catch((error) => {
      if (mounted) setNotice((p) => ({ ...p, profile: { type: "error", text: error.response?.data?.message || "Unable to load your account details." } }));
    }).finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const setMessage = (section, value) => setNotice((p) => ({ ...p, [section]: value }));
  const setBusy = (section, value) => setSaving((p) => ({ ...p, [section]: value }));
  const handleProfile = async (e) => {
    e.preventDefault(); setBusy("profile", true); setMessage("profile", emptyNotice);
    try {
      const { data } = await api.patch("/auth/me", { name: profile.name.trim(), phone: profile.phone });
      setProfile((p) => ({ ...p, name: data.data.name }));
      updateUser(data.data);
      setMessage("profile", { type: "success", text: "Your name has been updated successfully." });
    } catch (error) {
      setMessage("profile", { type: "error", text: error.response?.data?.errors?.name || error.response?.data?.message || "Unable to update your name." });
    } finally { setBusy("profile", false); }
  };

  const handleEmail = async (e) => {
    e.preventDefault(); setBusy("email", true); setMessage("email", emptyNotice);
    try {
      const { data } = await api.patch("/auth/change-email", emailForm);
      setProfile((p) => ({ ...p, email: data.data.email }));
      updateUser(data.data);
      setEmailForm({ newEmail: "", currentPassword: "" });
      setMessage("email", { type: "success", text: "Your email address has been updated successfully." });
    } catch (error) {
      const errors = error.response?.data?.errors;
      setMessage("email", { type: "error", text: errors?.newEmail || errors?.currentPassword || error.response?.data?.message || "Unable to update your email address." });
    } finally { setBusy("email", false); }
  };

  const handlePassword = async (e) => {
    e.preventDefault(); setMessage("password", emptyNotice);
    if (password.newPassword !== password.confirmPassword) return setMessage("password", { type: "error", text: "New password and confirmation password must match." });
    if (password.newPassword.length < 8) return setMessage("password", { type: "error", text: "Your new password must be at least 8 characters long." });
    if (password.currentPassword === password.newPassword) return setMessage("password", { type: "error", text: "Your new password must be different from your current password." });
    setBusy("password", true);
    try {
      const { data } = await api.patch("/auth/change-password", password);
      setPassword({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setMessage("password", { type: "success", text: data.message || "Your password has been changed successfully." });
    } catch (error) {
      const errors = error.response?.data?.errors;
      setMessage("password", { type: "error", text: errors?.currentPassword || errors?.newPassword || errors?.confirmPassword || error.response?.data?.message || "Unable to change your password." });
    } finally { setBusy("password", false); }
  };

  const toggle = (key) => setVisible((p) => ({ ...p, [key]: !p[key] }));
  const submitButton = (busy, text, icon = <Save size={17} />) => (
    <button disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
      {busy ? <Loader2 size={17} className="animate-spin" /> : icon}{busy ? "Saving..." : text}
    </button>
  );
  if (loading) return <div className="flex min-h-[420px] items-center justify-center"><Loader2 className="animate-spin text-indigo-600" size={30} /></div>;

  return (
    <div className="mx-auto max-w-5xl space-y-7 px-4 py-8 sm:px-6 lg:px-8">
      <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Administrator</p><h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">Account Settings</h1><p className="mt-1 text-sm text-slate-500">Manage your administrator profile and account security.</p></div>

      <Section icon={UserRound} title="Personal Information" description="Update the name displayed across your administrator account.">
        <form onSubmit={handleProfile} className="space-y-5 p-4 sm:p-6">
          <Field label="Full name" icon={UserRound} value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} required maxLength={100} placeholder="Enter your full name" />
          <Notice notice={notice.profile} />
          <div className="flex justify-end border-t border-slate-100 pt-5">{submitButton(saving.profile, "Save Changes")}</div>
        </form>
      </Section>

      <Section icon={Mail} title="Email Address" description="Change the email address used to sign in to KhelaHobe.">
        <form onSubmit={handleEmail} className="space-y-5 p-4 sm:p-6">
          <Field label="Current email" icon={Mail} type="email" value={profile.email} readOnly className="bg-slate-50 text-slate-500" />
          <Field label="New email address" icon={Mail} type="email" value={emailForm.newEmail} onChange={(e) => setEmailForm((p) => ({ ...p, newEmail: e.target.value }))} required placeholder="Enter your new email address" />
          <div className="relative">
            <Field label="Current password" icon={LockKeyhole} type={visible.email ? "text" : "password"} value={emailForm.currentPassword} onChange={(e) => setEmailForm((p) => ({ ...p, currentPassword: e.target.value }))} required placeholder="Confirm with your current password" className="pr-12" />
            <button type="button" onClick={() => toggle("email")} aria-label="Toggle password visibility" className="absolute right-4 top-[41px] text-slate-400 hover:text-slate-700">{visible.email ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </div>
          <p className="text-xs leading-relaxed text-slate-500">Your current password is required. Email verification is not enabled yet; we can add it when we implement the real-email workflow.</p>
          <Notice notice={notice.email} />
          <div className="flex justify-end border-t border-slate-100 pt-5">{submitButton(saving.email, "Update Email")}</div>
        </form>
      </Section>

      <Section icon={ShieldCheck} title="Password & Security" description="Keep your administrator account protected with a strong password.">
        <form onSubmit={handlePassword} className="space-y-5 p-4 sm:p-6">
          {[
            ["currentPassword", "Current password", "current"],
            ["newPassword", "New password", "next"],
            ["confirmPassword", "Confirm new password", "confirm"]
          ].map(([key, label, visibility]) => (
            <div key={key} className="relative">
              <Field label={label} icon={LockKeyhole} type={visible[visibility] ? "text" : "password"} value={password[key]} onChange={(e) => setPassword((p) => ({ ...p, [key]: e.target.value }))} required minLength={key === "currentPassword" ? undefined : 8} placeholder={`Enter ${label.toLowerCase()}`} className="pr-12" autoComplete={key === "currentPassword" ? "current-password" : "new-password"} />
              <button type="button" onClick={() => toggle(visibility)} aria-label={`Toggle ${label} visibility`} className="absolute right-4 top-[41px] text-slate-400 hover:text-slate-700">{visible[visibility] ? <EyeOff size={17} /> : <Eye size={17} />}</button>
            </div>
          ))}
          <p className="text-xs text-slate-500">Use at least 8 characters. Your current password is required to authorize the change.</p>
          <Notice notice={notice.password} />
          <div className="flex justify-end border-t border-slate-100 pt-5">{submitButton(saving.password, "Change Password", <LockKeyhole size={17} />)}</div>
        </form>
      </Section>
    </div>
  );
};
export default SuperAdminSettings;

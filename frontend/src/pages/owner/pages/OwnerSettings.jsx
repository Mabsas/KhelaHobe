
import { useEffect, useState } from "react";
import { UserRound, Mail, Phone, Save, Loader2 } from "lucide-react";
import api from "../../../services/api";
import { Skeleton } from "../../../components/LoadingState";
import { useAuth } from "../../../context/AuthContext";

const OwnerSettings = () => {
    const { user, updateUser } = useAuth();

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        email: "",
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({
        type: "",
        text: "",
    });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get("/auth/me");
                const profile = response.data.data;

                setFormData({
                    name: profile.name || "",
                    phone: profile.phone || "",
                    email: profile.email || "",
                });
            } catch (error) {
                setMessage({
                    type: "error",
                    text:
                        error.response?.data?.message ||
                        "Unable to load your profile.",
                });
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setMessage({ type: "", text: "" });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setMessage({ type: "", text: "" });

        try {
            const response = await api.patch("/auth/me", {
                name: formData.name,
                phone: formData.phone,
            });

            const updatedProfile = response.data.data;

            // Update the global authentication state.
            updateUser(updatedProfile);

            // Update the local form.
            setFormData((prev) => ({
                ...prev,
                name: updatedProfile.name,
                phone: updatedProfile.phone || "",
            }));

            setMessage({
                type: "success",
                text: "Your profile has been updated successfully.",
            });
        } catch (error) {
            const validationErrors = error.response?.data?.errors;

            setMessage({
                type: "error",
                text:
                    validationErrors?.phone ||
                    validationErrors?.name ||
                    error.response?.data?.message ||
                    "Unable to update your profile.",
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="mx-auto max-w-5xl space-y-7 px-6 py-8 lg:px-8" role="status" aria-label="Loading owner settings">
                <div><Skeleton className="h-7 w-48" /><Skeleton className="mt-2 h-4 w-72 max-w-full" /></div>
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-100 px-6 py-5"><Skeleton className="h-6 w-52" /><Skeleton className="mt-2 h-3 w-64 max-w-full" /></div>
                    <div className="space-y-6 p-6">
                        {[1, 2, 3].map((item) => <div key={item}><Skeleton className="mb-2 h-4 w-28" /><Skeleton className="h-12 w-full rounded-xl" /></div>)}
                        <div className="flex justify-end border-t border-slate-100 pt-5"><Skeleton className="h-11 w-36 rounded-xl" /></div>
                    </div>
                </section>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-5xl space-y-7 px-6 py-8 lg:px-8">

            {/* Page Introduction */}
            <div>
                <h2 className="text-xl font-bold text-slate-900">
                    Account Settings
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Manage your personal information and account preferences.
                </p>
            </div>

            {/* Profile Section */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                <div className="border-b border-slate-100 px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                            <UserRound size={20} />
                        </div>

                        <div>
                            <h3 className="font-semibold text-slate-900">
                                Personal Information
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Update your name and contact information.
                            </p>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6 p-6">

                    {/* Full Name */}
                    <div>
                        <label
                            htmlFor="name"
                            className="mb-2 block text-sm font-medium text-slate-700"
                        >
                            Full Name
                        </label>

                        <input
                            id="name"
                            name="name"
                            type="text"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                            placeholder="Enter your full name"
                        />
                    </div>

                    {/* Email */}
                    <div>
                        <label
                            htmlFor="email"
                            className="mb-2 block text-sm font-medium text-slate-700"
                        >
                            Email Address
                        </label>

                        <div className="relative">
                            <Mail
                                size={17}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                id="email"
                                type="email"
                                value={formData.email}
                                disabled
                                className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-500"
                            />
                        </div>

                        <p className="mt-2 text-xs text-slate-400">
                            Email address cannot be changed.
                        </p>
                    </div>

                    {/* Phone */}
                    <div>
                        <label
                            htmlFor="phone"
                            className="mb-2 block text-sm font-medium text-slate-700"
                        >
                            Phone Number
                        </label>

                        <div className="relative">
                            <Phone
                                size={17}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                id="phone"
                                name="phone"
                                type="tel"
                                value={formData.phone}
                                onChange={handleChange}
                                maxLength={11}
                                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                                placeholder="01XXXXXXXXX"
                            />
                        </div>

                        <p className="mt-2 text-xs text-slate-400">
                            Enter your 11-digit Bangladeshi mobile number.
                        </p>
                    </div>

                    {/* Feedback */}
                    {message.text && (
                        <div
                            className={`rounded-xl px-4 py-3 text-sm ${message.type === "success"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-rose-50 text-rose-600"
                                }`}
                        >
                            {message.text}
                        </div>
                    )}

                    {/* Save Button */}
                    <div className="flex justify-end border-t border-slate-100 pt-5">
                        <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving ? (
                                <>
                                    <Loader2 size={17} className="animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save size={17} />
                                    Save Changes
                                </>
                            )}
                        </button>
                    </div>

                </form>
            </section>
        </div>
    );
};

export default OwnerSettings;

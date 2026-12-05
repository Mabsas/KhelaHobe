
import { useState } from "react";
import {
    LockKeyhole,
    Eye,
    EyeOff,
    Save,
    Loader2,
    ShieldCheck,
} from "lucide-react";
import api from "../../../services/api";

const OwnerChangePassword = () => {
    const [formData, setFormData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [showPasswords, setShowPasswords] = useState({
        currentPassword: false,
        newPassword: false,
        confirmPassword: false,
    });

    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({
        type: "",
        text: "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setMessage({ type: "", text: "" });
    };

    const togglePasswordVisibility = (field) => {
        setShowPasswords((prev) => ({
            ...prev,
            [field]: !prev[field],
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage({ type: "", text: "" });

        if (formData.newPassword !== formData.confirmPassword) {
            setMessage({
                type: "error",
                text: "New password and confirmation password must match.",
            });
            return;
        }

        if (formData.newPassword.length < 6) {
            setMessage({
                type: "error",
                text: "New password must be at least 6 characters long.",
            });
            return;
        }

        if (formData.currentPassword === formData.newPassword) {
            setMessage({
                type: "error",
                text: "Your new password must be different from your current password.",
            });
            return;
        }

        setSaving(true);

        try {
            const response = await api.patch("/auth/change-password", {
                currentPassword: formData.currentPassword,
                newPassword: formData.newPassword,
                confirmPassword: formData.confirmPassword,
            });

            setMessage({
                type: "success",
                text: response.data.message || "Password changed successfully.",
            });

            setFormData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: "",
            });
        } catch (error) {
            const errors = error.response?.data?.errors;

            setMessage({
                type: "error",
                text:
                    errors?.currentPassword ||
                    errors?.newPassword ||
                    errors?.confirmPassword ||
                    error.response?.data?.message ||
                    "Unable to change your password. Please try again.",
            });
        } finally {
            setSaving(false);
        }
    };

    const passwordFields = [
        {
            name: "currentPassword",
            label: "Current Password",
            placeholder: "Enter your current password",
        },
        {
            name: "newPassword",
            label: "New Password",
            placeholder: "Enter your new password",
        },
        {
            name: "confirmPassword",
            label: "Confirm New Password",
            placeholder: "Re-enter your new password",
        },
    ];

    return (
        <div className="mx-auto max-w-5xl space-y-7 px-6 py-8 lg:px-8">

            {/* Page Introduction */}
            <div>
                <h2 className="text-xl font-bold text-slate-900">
                    Change Password
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Update your password to keep your account secure.
                </p>
            </div>

            {/* Password Card */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                {/* Card Header */}
                <div className="border-b border-slate-100 px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                            <LockKeyhole size={20} />
                        </div>

                        <div>
                            <h3 className="font-semibold text-slate-900">
                                Password Security
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Choose a password that you don't use elsewhere.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-6 p-6">

                    {passwordFields.map((field) => (
                        <div key={field.name}>
                            <label
                                htmlFor={field.name}
                                className="mb-2 block text-sm font-medium text-slate-700"
                            >
                                {field.label}
                            </label>

                            <div className="relative">
                                <input
                                    id={field.name}
                                    name={field.name}
                                    type={
                                        showPasswords[field.name]
                                            ? "text"
                                            : "password"
                                    }
                                    value={formData[field.name]}
                                    onChange={handleChange}
                                    required
                                    minLength={
                                        field.name === "newPassword" ||
                                        field.name === "confirmPassword"
                                            ? 6
                                            : undefined
                                    }
                                    autoComplete="new-password"
                                    placeholder={field.placeholder}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        togglePasswordVisibility(field.name)
                                    }
                                    aria-label={
                                        showPasswords[field.name]
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                                >
                                    {showPasswords[field.name] ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            </div>
                        </div>
                    ))}

                    {/* Password Hint */}
                    <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
                        <ShieldCheck
                            size={19}
                            className="mt-0.5 shrink-0 text-indigo-600"
                        />
                        <div>
                            <p className="text-sm font-medium text-slate-700">
                                Password requirements
                            </p>
                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                Your new password must contain at least 6 characters.
                                Make sure both new password fields match.
                            </p>
                        </div>
                    </div>

                    {/* Feedback */}
                    {message.text && (
                        <div
                            role="alert"
                            aria-live="polite"
                            className={`rounded-xl px-4 py-3 text-sm ${
                                message.type === "success"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-rose-50 text-rose-600"
                            }`}
                        >
                            {message.text}
                        </div>
                    )}

                    {/* Submit */}
                    <div className="flex justify-end border-t border-slate-100 pt-5">
                        <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving ? (
                                <>
                                    <Loader2
                                        size={17}
                                        className="animate-spin"
                                    />
                                    Updating...
                                </>
                            ) : (
                                <>
                                    <Save size={17} />
                                    Update Password
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
};

export default OwnerChangePassword;

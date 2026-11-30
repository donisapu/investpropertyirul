import { useForm } from "@inertiajs/react";
import AuthLayout, { AuthLink } from "@/Layouts/AuthLayout";
import { Checkbox, PasswordField, TextField } from "@/Components/Form/Field";
import SubmitButton from "@/Components/Form/SubmitButton";
import Notice from "@/Components/Form/Notice";

export default function Login({ status, back }) {
    const form = useForm({ email: "", password: "", remember: false });

    const submit = (e) => {
        e.preventDefault();
        form.post(route("login"), { onFinish: () => form.reset("password") });
    };

    return (
        <AuthLayout
            title="Masuk"
            subtitle={back ? "Masuk untuk melanjutkan ke properti yang Anda pilih." : "Masuk ke akun GAIN Properties Anda."}
            back={back}
            footer={
                <>
                    Belum punya akun? <AuthLink href={route("register")}>Daftar gratis</AuthLink>
                </>
            }
        >
            <form onSubmit={submit} noValidate className="space-y-5">
                <Notice>{status}</Notice>
                <TextField
                    label="Email"
                    type="email"
                    name="email"
                    inputMode="email"
                    autoComplete="email"
                    autoFocus
                    value={form.data.email}
                    onChange={(e) => form.setData("email", e.target.value)}
                    error={form.errors.email}
                />
                <PasswordField
                    label="Kata sandi"
                    name="password"
                    autoComplete="current-password"
                    value={form.data.password}
                    onChange={(e) => form.setData("password", e.target.value)}
                    error={form.errors.password}
                />
                <div className="flex flex-wrap items-center justify-between gap-x-4">
                    <Checkbox
                        label="Ingat saya"
                        name="remember"
                        checked={form.data.remember}
                        onChange={(e) => form.setData("remember", e.target.checked)}
                    />
                    <AuthLink href={route("password.request")} className="inline-flex min-h-[44px] items-center text-[14px] font-semibold text-gold-ink underline-offset-4 hover:underline">
                        Lupa kata sandi?
                    </AuthLink>
                </div>
                <SubmitButton processing={form.processing}>Masuk</SubmitButton>
            </form>
        </AuthLayout>
    );
}

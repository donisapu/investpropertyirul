import { useForm } from "@inertiajs/react";
import AuthLayout, { AuthLink } from "@/Layouts/AuthLayout";
import { PasswordField, TextField } from "@/Components/Form/Field";
import SubmitButton from "@/Components/Form/SubmitButton";

export default function Register({ minPassword, back }) {
    const form = useForm({ email: "", password: "", password_confirmation: "" });

    const submit = (e) => {
        e.preventDefault();
        form.post(route("register"), { onFinish: () => form.reset("password", "password_confirmation") });
    };

    return (
        <AuthLayout
            title="Daftar akun"
            subtitle="Gratis. Setelah daftar, kami kirim tautan verifikasi ke email Anda."
            back={back}
            footer={
                <>
                    Sudah punya akun? <AuthLink href={route("login")}>Masuk</AuthLink>
                </>
            }
        >
            <form onSubmit={submit} noValidate className="space-y-5">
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
                    autoComplete="new-password"
                    hint={`Minimal ${minPassword} karakter.`}
                    value={form.data.password}
                    onChange={(e) => form.setData("password", e.target.value)}
                    error={form.errors.password}
                />
                <PasswordField
                    label="Ulangi kata sandi"
                    name="password_confirmation"
                    autoComplete="new-password"
                    value={form.data.password_confirmation}
                    onChange={(e) => form.setData("password_confirmation", e.target.value)}
                    error={form.errors.password_confirmation}
                />
                <p className="text-[13px] leading-relaxed text-ink-soft">
                    Dengan mendaftar, Anda menyetujui <AuthLink href={route("terms")}>Syarat & Ketentuan</AuthLink>.
                </p>
                <SubmitButton processing={form.processing}>Daftar</SubmitButton>
            </form>
        </AuthLayout>
    );
}

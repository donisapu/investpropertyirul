import { useForm } from "@inertiajs/react";
import AuthLayout from "@/Layouts/AuthLayout";
import { PasswordField, TextField } from "@/Components/Form/Field";
import SubmitButton from "@/Components/Form/SubmitButton";

export default function ResetPassword({ token, email, minPassword }) {
    const form = useForm({ token, email, password: "", password_confirmation: "" });

    const submit = (e) => {
        e.preventDefault();
        form.post(route("password.store"), { onFinish: () => form.reset("password", "password_confirmation") });
    };

    return (
        <AuthLayout title="Buat kata sandi baru" back={route("login")}>
            <form onSubmit={submit} noValidate className="space-y-5">
                <TextField
                    label="Email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={form.data.email}
                    onChange={(e) => form.setData("email", e.target.value)}
                    error={form.errors.email}
                />
                <PasswordField
                    label="Kata sandi baru"
                    name="password"
                    autoComplete="new-password"
                    autoFocus
                    hint={`Minimal ${minPassword} karakter.`}
                    value={form.data.password}
                    onChange={(e) => form.setData("password", e.target.value)}
                    error={form.errors.password}
                />
                <PasswordField
                    label="Ulangi kata sandi baru"
                    name="password_confirmation"
                    autoComplete="new-password"
                    value={form.data.password_confirmation}
                    onChange={(e) => form.setData("password_confirmation", e.target.value)}
                    error={form.errors.password_confirmation}
                />
                <SubmitButton processing={form.processing}>Simpan kata sandi</SubmitButton>
            </form>
        </AuthLayout>
    );
}

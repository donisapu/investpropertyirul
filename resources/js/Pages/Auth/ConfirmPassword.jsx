import { useForm } from "@inertiajs/react";
import AuthLayout from "@/Layouts/AuthLayout";
import { PasswordField } from "@/Components/Form/Field";
import SubmitButton from "@/Components/Form/SubmitButton";

export default function ConfirmPassword() {
    const form = useForm({ password: "" });

    const submit = (e) => {
        e.preventDefault();
        form.post(route("password.confirm"), { onFinish: () => form.reset("password") });
    };

    return (
        <AuthLayout title="Konfirmasi kata sandi" subtitle="Halaman ini butuh konfirmasi kata sandi sekali lagi.">
            <form onSubmit={submit} noValidate className="space-y-5">
                <PasswordField
                    label="Kata sandi"
                    name="password"
                    autoComplete="current-password"
                    autoFocus
                    value={form.data.password}
                    onChange={(e) => form.setData("password", e.target.value)}
                    error={form.errors.password}
                />
                <SubmitButton processing={form.processing}>Konfirmasi</SubmitButton>
            </form>
        </AuthLayout>
    );
}

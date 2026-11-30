import { useForm } from "@inertiajs/react";
import AuthLayout, { AuthLink } from "@/Layouts/AuthLayout";
import { TextField } from "@/Components/Form/Field";
import SubmitButton from "@/Components/Form/SubmitButton";
import Notice from "@/Components/Form/Notice";

export default function ForgotPassword({ status }) {
    const form = useForm({ email: "" });

    const submit = (e) => {
        e.preventDefault();
        form.post(route("password.email"));
    };

    return (
        <AuthLayout
            title="Lupa kata sandi"
            subtitle="Masukkan email akun Anda. Kami kirim tautan untuk membuat kata sandi baru."
            back={route("login")}
            footer={
                <>
                    Ingat kata sandinya? <AuthLink href={route("login")}>Masuk</AuthLink>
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
                <SubmitButton processing={form.processing}>Kirim tautan</SubmitButton>
            </form>
        </AuthLayout>
    );
}

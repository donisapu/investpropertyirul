import { useForm } from "@inertiajs/react";
import AuthLayout from "@/Layouts/AuthLayout";
import { SelectField, TextField } from "@/Components/Form/Field";
import SubmitButton from "@/Components/Form/SubmitButton";

export default function CompleteProfile({ profile, genders, maritalStatuses }) {
    const form = useForm({
        name: profile.name ?? "",
        phone: profile.phone ?? "",
        mother_name: profile.mother_name ?? "",
        birth_date: profile.birth_date ?? "",
        gender: profile.gender ?? "",
        marital_status: profile.marital_status ?? "",
    });
    const field = (name) => ({
        name,
        value: form.data[name],
        onChange: (e) => form.setData(name, e.target.value),
        error: form.errors[name],
    });

    const submit = (e) => {
        e.preventDefault();
        form.post(route("user.update.profile"));
    };

    return (
        <AuthLayout
            title="Lengkapi profil"
            subtitle="Sekali saja. Kami butuh nama dan nomor WhatsApp untuk booking dan lelang."
        >
            <form onSubmit={submit} noValidate className="space-y-5">
                <TextField label="Nama lengkap" hint="Sesuai KTP." autoComplete="name" autoFocus {...field("name")} />
                <TextField
                    label="Nomor WhatsApp"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="081234567890"
                    {...field("phone")}
                />
                <div className="grid gap-5 sm:grid-cols-2">
                    <SelectField label="Jenis kelamin" optional options={genders} {...field("gender")} />
                    <SelectField label="Status pernikahan" optional options={maritalStatuses} {...field("marital_status")} />
                </div>
                <TextField label="Tanggal lahir" type="date" optional autoComplete="bday" {...field("birth_date")} />
                <TextField label="Nama ibu kandung" optional {...field("mother_name")} />
                <SubmitButton processing={form.processing}>Simpan dan lanjutkan</SubmitButton>
            </form>
        </AuthLayout>
    );
}

import { Link, useForm } from "@inertiajs/react";
import { MailCheck } from "lucide-react";
import AuthLayout from "@/Layouts/AuthLayout";
import SubmitButton from "@/Components/Form/SubmitButton";
import Notice from "@/Components/Form/Notice";

export default function VerifyEmail({ email, status }) {
    const form = useForm({});

    const resend = (e) => {
        e.preventDefault();
        form.post(route("verification.send"), { preserveScroll: true });
    };

    return (
        <AuthLayout
            title="Cek email Anda"
            subtitle={
                <>
                    Kami mengirim tautan verifikasi ke <strong className="font-semibold text-ink">{email}</strong>. Buka
                    tautan itu untuk melanjutkan.
                </>
            }
            footer={
                <Link href={route("logout")} method="post" as="button" className="font-semibold text-ink-soft hover:text-ink">
                    Bukan email Anda? Keluar
                </Link>
            }
        >
            <div className="space-y-5">
                <div className="flex justify-center" aria-hidden="true">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-cream-deep text-gold-ink">
                        <MailCheck size={30} />
                    </span>
                </div>
                {status === "verification-link-sent" && <Notice>Tautan baru sudah dikirim. Cek juga folder spam.</Notice>}
                <form onSubmit={resend}>
                    <SubmitButton processing={form.processing} variant="secondary">
                        Kirim ulang tautan
                    </SubmitButton>
                </form>
            </div>
        </AuthLayout>
    );
}

import { Link, usePage } from "@inertiajs/react";
import { Building2, Clock, Mail, Phone } from "lucide-react";
import LegalPage, { LegalSection } from "@/Components/Legal/LegalPage";

export const OFFICE_HOURS = "08.00 – 18.00 WIB";

/** 6285117851818 → 0851-1785-1818 */
export function displayPhone(number) {
    const digits = String(number ?? "")
        .replace(/\D/g, "")
        .replace(/^62/, "0");
    return digits.replace(/^(\d{4})(\d{4})(\d+)$/, "$1-$2-$3");
}

function Row({ icon: Icon, label, children }) {
    return (
        <div className="flex items-start gap-4">
            <Icon className="mt-0.5 h-5 w-5 flex-shrink-0 text-gold-ink" aria-hidden="true" />
            <div>
                <p className="text-xs font-bold uppercase tracking-wider text-ink">{label}</p>
                <div className="text-ink-soft">{children}</div>
            </div>
        </div>
    );
}

export default function Contact() {
    const { settings } = usePage().props;
    const phone = settings?.whatsapp;

    return (
        <LegalPage
            title="Kontak"
            eyebrow="Hubungi Kami"
            intro="Pertanyaan tentang properti, booking fee, atau refund? Tim kami siap membantu."
        >
            <LegalSection id="kontak" title={settings?.site_name || "Gain Properties"}>
                <p className="font-semibold text-ink">PT Gemilang Arta Investasi</p>

                {settings?.address && (
                    <Row icon={Building2} label="Alamat kantor">
                        <address className="not-italic">{settings.address}</address>
                    </Row>
                )}

                {phone && (
                    <Row icon={Phone} label="Telepon / WhatsApp">
                        <a
                            href={`https://wa.me/${String(phone).replace(/\D/g, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gold-ink underline"
                        >
                            {displayPhone(phone)}
                        </a>
                    </Row>
                )}

                {settings?.email && (
                    <Row icon={Mail} label="Email">
                        <a href={`mailto:${settings.email}`} className="text-gold-ink underline">
                            {settings.email}
                        </a>
                    </Row>
                )}

                <Row icon={Clock} label="Jam operasional">
                    {OFFICE_HOURS}
                </Row>
            </LegalSection>

            <p className="text-center text-sm text-ink-soft">
                Baca juga{" "}
                <Link href={route("refund-policy")} className="text-gold-ink underline">
                    Kebijakan Refund
                </Link>{" "}
                dan{" "}
                <Link href={route("terms")} className="text-gold-ink underline">
                    Syarat &amp; Ketentuan
                </Link>
                .
            </p>
        </LegalPage>
    );
}

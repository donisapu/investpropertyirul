import { Link } from "@inertiajs/react";
import LegalPage, { LegalSection } from "@/Components/Legal/LegalPage";

export default function RefundPolicy() {
    return (
        <LegalPage
            title="Kebijakan Refund"
            eyebrow="Booking Fee"
            intro="Aturan pengembalian booking fee untuk pembelian properti di Gain Properties."
            updated="2 Desember 2026"
        >
            <LegalSection id="booking-fee" title="1. Apa itu booking fee">
                <p>
                    Booking fee adalah pembayaran di awal sebagai tanda keseriusan pembeli. Selama booking aktif,
                    properti dikunci untuk Anda. Pembeli lain tidak bisa membooking properti yang sama.
                </p>
                <p>
                    Jika transaksi berlanjut, booking fee dikembalikan kepada pembeli setelah PPJB (Perjanjian
                    Pengikatan Jual Beli) atau AJB (Akta Jual Beli) ditandatangani.
                </p>
            </LegalSection>

            <LegalSection id="masa-booking" title="2. Masa booking">
                <p>
                    Masa booking adalah 1 (satu) bulan sejak booking fee dibayar. Masa ini bisa berbeda sesuai
                    kesepakatan pembeli dan penjual, misalnya saat pembeli menunggu proses KPR.
                </p>
            </LegalSection>

            <LegalSection id="refund-penuh" title="3. Booking fee dikembalikan 100%">
                <ul className="list-disc space-y-2 pl-5">
                    <li>
                        Transaksi batal karena masalah dari pihak proyek, developer, atau penjual. Contoh: properti
                        ditarik dari penjualan, atau dokumen legalitas bermasalah.
                    </li>
                    <li>
                        Pembayaran ganda: properti sudah dibooking pembeli lain saat pembayaran Anda masuk. Sistem
                        mengembalikan seluruh booking fee Anda secara otomatis.
                    </li>
                    <li>Transaksi berlanjut sampai PPJB atau AJB ditandatangani.</li>
                </ul>
            </LegalSection>

            <LegalSection id="hangus" title="4. Booking fee hangus">
                <p>
                    Booking fee hangus (tidak dikembalikan) jika pembeli membatalkan booking secara sepihak tanpa alasan
                    yang jelas.
                </p>
            </LegalSection>

            <LegalSection id="proses" title="5. Proses dan waktu refund">
                <ul className="list-disc space-y-2 pl-5">
                    <li>
                        Refund masuk ke saldo akun Gain Properties Anda dalam 1x24 jam setelah booking fee dikembalikan
                        oleh developer.
                    </li>
                    <li>Anda bisa menarik saldo ke rekening bank atas nama Anda dari halaman Wallet.</li>
                    <li>Refund untuk pembayaran ganda masuk ke saldo akun Anda secara otomatis.</li>
                </ul>
            </LegalSection>

            <LegalSection id="pengajuan" title="6. Cara mengajukan refund">
                <p>
                    Hubungi tim kami melalui halaman{" "}
                    <Link href={route("contact")} className="font-semibold text-gold-ink underline">
                        Kontak
                    </Link>
                    . Sertakan nama akun, properti yang dibooking, dan alasan pembatalan.
                </p>
            </LegalSection>
        </LegalPage>
    );
}

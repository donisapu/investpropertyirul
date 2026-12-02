import { Link } from "@inertiajs/react";
import LegalPage, { LegalSection } from "@/Components/Legal/LegalPage";

const A = "font-semibold text-gold-ink underline";

export default function TermsAndConditions() {
    return (
        <LegalPage
            title="Syarat & Ketentuan"
            eyebrow="Ketentuan Layanan"
            intro="Harap baca ketentuan ini sebelum membuat akun atau membayar booking fee di Gain Properties."
            updated="2 Desember 2026"
        >
            <LegalSection id="pendahuluan" title="1. Pendahuluan">
                <p>
                    Syarat & Ketentuan ini mengatur penggunaan situs <strong>gainproperties.id</strong> yang dikelola
                    oleh PT Gemilang Arta Investasi (&ldquo;Gain Properties&rdquo; atau &ldquo;kami&rdquo;).
                </p>
                <p>
                    Dengan membuat akun, membayar booking fee, atau menggunakan layanan kami, Anda menyatakan telah
                    membaca, memahami, dan menyetujui Syarat & Ketentuan ini, termasuk{" "}
                    <Link href={route("refund-policy")} className={A}>
                        Kebijakan Refund
                    </Link>{" "}
                    dan{" "}
                    <Link href={route("privacy")} className={A}>
                        Kebijakan Privasi
                    </Link>
                    . Jika Anda tidak setuju, mohon tidak menggunakan layanan kami.
                </p>
            </LegalSection>

            <LegalSection id="layanan" title="2. Layanan kami">
                <p>Gain Properties adalah platform pemasaran properti. Melalui situs ini, kami:</p>
                <ul className="list-disc space-y-2 pl-5">
                    <li>menampilkan properti yang dijual oleh pemilik, developer, atau mitra kami;</li>
                    <li>membantu pembeli memesan (booking) properti dengan membayar booking fee;</li>
                    <li>menampilkan informasi properti lelang dan membantu calon pembeli memahami prosesnya.</li>
                </ul>
                <p>
                    Jual beli properti terjadi antara pembeli dan penjual. Perjanjian jual beli dibuat dalam bentuk PPJB
                    (Perjanjian Pengikatan Jual Beli) dan/atau AJB (Akta Jual Beli) di hadapan notaris atau PPAT.
                </p>
            </LegalSection>

            <LegalSection id="akun" title="3. Akun pengguna">
                <ul className="list-disc space-y-2 pl-5">
                    <li>
                        Anda harus berusia minimal 21 tahun atau sudah menikah, dan cakap melakukan perbuatan hukum.
                    </li>
                    <li>Data yang Anda isi harus benar, lengkap, terbaru, dan milik Anda sendiri.</li>
                    <li>
                        Anda bertanggung jawab menjaga kerahasiaan kata sandi. Semua aktivitas di akun Anda dianggap
                        dilakukan oleh Anda.
                    </li>
                    <li>Satu orang hanya boleh memiliki satu akun.</li>
                    <li>
                        Kami dapat menangguhkan atau menutup akun yang memakai data palsu atau melanggar ketentuan ini.
                    </li>
                </ul>
            </LegalSection>

            <LegalSection id="informasi-properti" title="4. Informasi properti">
                <ul className="list-disc space-y-2 pl-5">
                    <li>
                        Informasi properti (harga, luas, lokasi, foto, dan dokumen) berasal dari penjual atau developer.
                        Kami memeriksa legalitas properti sebelum menayangkannya.
                    </li>
                    <li>Harga dan ketersediaan dapat berubah sewaktu-waktu sampai booking fee Anda kami terima.</li>
                    <li>
                        Kami menyarankan Anda melihat properti secara langsung dan memeriksa dokumennya sebelum
                        menandatangani PPJB atau AJB.
                    </li>
                </ul>
            </LegalSection>

            <LegalSection id="booking-fee" title="5. Booking fee dan pembayaran">
                <ul className="list-disc space-y-2 pl-5">
                    <li>Nominal booking fee tertera di halaman setiap properti.</li>
                    <li>
                        Booking fee adalah tanda keseriusan pembeli. Booking fee bukan pembayaran harga properti dan
                        dikembalikan kepada pembeli setelah PPJB atau AJB ditandatangani.
                    </li>
                    <li>
                        Pembayaran diproses oleh Xendit, penyedia jasa pembayaran berizin Bank Indonesia. Metode
                        pembayaran yang tersedia tampil di halaman pembayaran.
                    </li>
                    <li>
                        Anda harus membayar dalam batas waktu yang tertera di halaman pembayaran. Jika batas waktu
                        lewat, booking batal secara otomatis.
                    </li>
                    <li>
                        Setelah pembayaran diterima, properti dikunci untuk Anda selama masa booking, yaitu 1 (satu)
                        bulan atau sesuai kesepakatan pembeli dan penjual. Tim kami akan menghubungi Anda untuk langkah
                        berikutnya.
                    </li>
                    <li>
                        Pengembalian dan pembatalan booking fee diatur dalam{" "}
                        <Link href={route("refund-policy")} className={A}>
                            Kebijakan Refund
                        </Link>
                        .
                    </li>
                </ul>
            </LegalSection>

            <LegalSection id="saldo" title="6. Saldo dan penarikan dana">
                <ul className="list-disc space-y-2 pl-5">
                    <li>Dana refund masuk ke saldo akun Anda di Gain Properties.</li>
                    <li>Anda dapat menarik saldo ke rekening bank yang terdaftar atas nama Anda sendiri.</li>
                    <li>
                        Biaya administrasi serta batas minimum dan maksimum penarikan tampil sebelum Anda mengonfirmasi
                        penarikan.
                    </li>
                    <li>
                        Kami dapat menunda penarikan untuk pemeriksaan tambahan jika ada indikasi penipuan atau
                        penyalahgunaan.
                    </li>
                </ul>
            </LegalSection>

            <LegalSection id="lelang" title="7. Properti lelang">
                <p>
                    Untuk properti lelang, kami menampilkan informasi properti dan membantu calon pembeli melalui
                    WhatsApp. Keikutsertaan dalam lelang mengikuti ketentuan penyelenggara lelang. Penawaran yang sudah
                    ditetapkan sebagai pemenang bersifat mengikat dan tidak dapat dibatalkan secara sepihak.
                </p>
            </LegalSection>

            <LegalSection id="larangan" title="8. Hal yang dilarang">
                <p>Saat menggunakan layanan kami, Anda tidak boleh:</p>
                <ul className="list-disc space-y-2 pl-5">
                    <li>memakai identitas, data, atau rekening bank milik orang lain;</li>
                    <li>memakai layanan kami untuk penipuan, pencucian uang, atau kegiatan yang melanggar hukum;</li>
                    <li>mengganggu, meretas, atau membebani sistem kami;</li>
                    <li>menyalin atau memakai konten situs ini untuk kepentingan komersial tanpa izin tertulis.</li>
                </ul>
            </LegalSection>

            <LegalSection id="hak-cipta" title="9. Hak kekayaan intelektual">
                <p>
                    Merek, logo, desain, dan konten di situs ini adalah milik Gain Properties atau mitranya dan
                    dilindungi oleh hukum yang berlaku.
                </p>
            </LegalSection>

            <LegalSection id="tanggung-jawab" title="10. Batas tanggung jawab">
                <ul className="list-disc space-y-2 pl-5">
                    <li>
                        Kami berusaha menjaga situs tetap aktif dan informasinya akurat, tetapi kami tidak menjamin
                        situs bebas dari gangguan atau kesalahan.
                    </li>
                    <li>
                        Kami tidak bertanggung jawab atas kerugian akibat gangguan layanan pihak ketiga, gangguan
                        koneksi internet Anda, atau keadaan kahar (<em>force majeure</em>).
                    </li>
                    <li>
                        Tanggung jawab kami atas suatu transaksi tidak melebihi jumlah booking fee yang Anda bayar untuk
                        transaksi tersebut.
                    </li>
                </ul>
            </LegalSection>

            <LegalSection id="perubahan" title="11. Perubahan ketentuan">
                <p>
                    Kami dapat mengubah Syarat & Ketentuan ini. Versi terbaru selalu tersedia di halaman ini dengan
                    tanggal pembaruan di bagian atas. Jika Anda tetap memakai layanan kami setelah perubahan, Anda
                    dianggap menyetujui versi terbaru.
                </p>
            </LegalSection>

            <LegalSection id="hukum" title="12. Hukum yang berlaku">
                <p>
                    Syarat & Ketentuan ini tunduk pada hukum Republik Indonesia. Perselisihan diselesaikan lebih dulu
                    secara musyawarah. Jika tidak tercapai kesepakatan dalam 30 hari, perselisihan diselesaikan melalui
                    pengadilan negeri yang berwenang.
                </p>
            </LegalSection>

            <LegalSection id="kontak" title="13. Hubungi kami">
                <p>
                    Untuk pertanyaan tentang Syarat & Ketentuan ini, silakan hubungi kami melalui halaman{" "}
                    <Link href={route("contact")} className={A}>
                        Kontak
                    </Link>
                    .
                </p>
            </LegalSection>
        </LegalPage>
    );
}

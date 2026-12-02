import { Link } from "@inertiajs/react";
import LegalPage, { LegalSection } from "@/Components/Legal/LegalPage";

const A = "font-semibold text-gold-ink underline";

export default function PrivacyPolicy() {
    return (
        <LegalPage
            title="Kebijakan Privasi"
            eyebrow="Perlindungan Data"
            intro="Cara Gain Properties mengumpulkan, memakai, dan melindungi data pribadi Anda."
            updated="2 Desember 2026"
        >
            <LegalSection id="pendahuluan" title="1. Pendahuluan">
                <p>
                    Kebijakan Privasi ini berlaku untuk situs <strong>gainproperties.id</strong> yang dikelola oleh PT
                    Gemilang Arta Investasi (&ldquo;Gain Properties&rdquo; atau &ldquo;kami&rdquo;). Kami memproses data
                    pribadi sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.
                </p>
                <p>
                    Dengan membuat akun atau memakai layanan kami, Anda menyetujui pemrosesan data sesuai kebijakan ini.
                </p>
            </LegalSection>

            <LegalSection id="data" title="2. Data yang kami kumpulkan">
                <ul className="list-disc space-y-2 pl-5">
                    <li>
                        <strong>Data akun:</strong> alamat email dan kata sandi. Kata sandi disimpan dalam bentuk
                        terenkripsi dan tidak dapat dibaca oleh tim kami.
                    </li>
                    <li>
                        <strong>Data profil:</strong> nama lengkap dan nomor WhatsApp. Jika Anda mengisinya, juga
                        tanggal lahir, jenis kelamin, status pernikahan, nama ibu kandung, dan foto profil.
                    </li>
                    <li>
                        <strong>Data transaksi:</strong> riwayat booking, jumlah dan status pembayaran, serta riwayat
                        saldo dan penarikan.
                    </li>
                    <li>
                        <strong>Data rekening bank:</strong> nama bank, nomor rekening, dan nama pemilik rekening untuk
                        penarikan saldo.
                    </li>
                    <li>
                        <strong>Data teknis:</strong> alamat IP, jenis peramban, dan cookie sesi yang diperlukan agar
                        Anda tetap masuk dan situs tetap aman.
                    </li>
                </ul>
                <p>
                    Kami <strong>tidak</strong> menyimpan nomor kartu kredit, PIN, atau data login e-wallet Anda. Data
                    tersebut diproses langsung oleh penyedia jasa pembayaran kami.
                </p>
            </LegalSection>

            <LegalSection id="penggunaan" title="3. Cara kami memakai data">
                <ul className="list-disc space-y-2 pl-5">
                    <li>membuat dan mengelola akun Anda;</li>
                    <li>memproses booking, pembayaran, refund, dan penarikan saldo;</li>
                    <li>menghubungi Anda tentang booking dan proses jual beli properti;</li>
                    <li>mencegah penipuan dan menjaga keamanan layanan;</li>
                    <li>memenuhi kewajiban hukum, termasuk perpajakan dan pencegahan pencucian uang.</li>
                </ul>
                <p>Kami tidak menjual data pribadi Anda kepada siapa pun.</p>
            </LegalSection>

            <LegalSection id="berbagi" title="4. Pihak yang menerima data">
                <p>Kami hanya membagikan data yang diperlukan kepada:</p>
                <ul className="list-disc space-y-2 pl-5">
                    <li>
                        <strong>Xendit</strong>, penyedia jasa pembayaran, untuk memproses pembayaran, refund, dan
                        penarikan saldo;
                    </li>
                    <li>
                        <strong>Penjual, developer, notaris, atau PPAT</strong> yang terlibat dalam transaksi Anda,
                        untuk menyiapkan PPJB atau AJB;
                    </li>
                    <li>
                        <strong>Penyedia layanan teknis</strong>, seperti server dan pengiriman email, yang bekerja atas
                        nama kami dan wajib menjaga kerahasiaan data;
                    </li>
                    <li>
                        <strong>Instansi pemerintah atau penegak hukum</strong>, jika diwajibkan oleh hukum.
                    </li>
                </ul>
            </LegalSection>

            <LegalSection id="keamanan" title="5. Keamanan data">
                <ul className="list-disc space-y-2 pl-5">
                    <li>Semua data dikirim melalui koneksi terenkripsi (HTTPS).</li>
                    <li>Akses ke data pribadi dibatasi hanya untuk petugas yang berwenang.</li>
                    <li>Pembayaran diproses oleh penyedia jasa pembayaran berizin Bank Indonesia.</li>
                </ul>
                <p>
                    Tidak ada sistem yang sepenuhnya aman. Jika terjadi kegagalan pelindungan data yang berdampak pada
                    Anda, kami akan memberi tahu Anda sesuai ketentuan hukum yang berlaku.
                </p>
            </LegalSection>

            <LegalSection id="penyimpanan" title="6. Lama penyimpanan data">
                <p>
                    Kami menyimpan data selama akun Anda aktif. Setelah akun ditutup, kami tetap menyimpan catatan
                    transaksi selama diwajibkan oleh peraturan, misalnya untuk keperluan perpajakan. Data lain kami
                    hapus atau anonimkan.
                </p>
            </LegalSection>

            <LegalSection id="hak" title="7. Hak Anda">
                <p>Sesuai Undang-Undang Pelindungan Data Pribadi, Anda berhak:</p>
                <ul className="list-disc space-y-2 pl-5">
                    <li>mengetahui dan meminta salinan data pribadi Anda;</li>
                    <li>memperbaiki data yang salah atau tidak lengkap;</li>
                    <li>meminta penghapusan data dan penutupan akun;</li>
                    <li>menarik persetujuan pemrosesan data.</li>
                </ul>
                <p>
                    Anda dapat memperbarui sebagian besar data di halaman Pengaturan akun. Untuk permintaan lain,
                    hubungi kami melalui halaman{" "}
                    <Link href={route("contact")} className={A}>
                        Kontak
                    </Link>
                    . Kami akan merespons dalam 3 x 24 jam. Penarikan persetujuan atau penghapusan data dapat membuat
                    sebagian layanan tidak dapat Anda pakai.
                </p>
            </LegalSection>

            <LegalSection id="perubahan" title="8. Perubahan kebijakan">
                <p>
                    Kami dapat mengubah Kebijakan Privasi ini. Versi terbaru selalu tersedia di halaman ini dengan
                    tanggal pembaruan di bagian atas.
                </p>
            </LegalSection>

            <LegalSection id="kontak" title="9. Hubungi kami">
                <p>
                    Untuk pertanyaan tentang data pribadi Anda, silakan hubungi kami melalui halaman{" "}
                    <Link href={route("contact")} className={A}>
                        Kontak
                    </Link>
                    . Baca juga{" "}
                    <Link href={route("terms")} className={A}>
                        Syarat & Ketentuan
                    </Link>
                    .
                </p>
            </LegalSection>
        </LegalPage>
    );
}

import { useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { ChevronLeft, CreditCard, LogIn, MapPin, ShieldCheck, TriangleAlert } from "lucide-react";
import PublicLayout from "@/Layouts/PublicLayout";
import ImageWithFallback from "@/Components/UI/ImageWithFallback";
import { formatRupiah } from "@/lib/money";

const PRIMARY =
    "flex w-full items-center justify-center gap-2 rounded-2xl bg-ink py-4 font-black text-cream shadow-lg transition-colors hover:bg-gold-ink disabled:opacity-50";
const CARD = "rounded-3xl border border-gold-line bg-paper p-6 sm:p-8";

const percent = (value) => `${Number(value).toLocaleString("id-ID", { maximumFractionDigits: 2 })}%`;

function Row({ label, value, strong = false }) {
    return (
        <div className="flex items-baseline justify-between gap-4">
            <dt className={strong ? "font-extrabold text-ink" : "text-ink-soft"}>{label}</dt>
            <dd className={`tabular-nums text-ink ${strong ? "text-xl font-black" : "font-bold"}`}>{value}</dd>
        </div>
    );
}

/** /property-for-sale/{id}/checkout: the booking fee order. Open to guests; paying needs an account. */
export default function Checkout({ property, booking }) {
    const { errors } = usePage().props;
    const [sending, setSending] = useState(false);
    const id = property.consignment_id;

    const pay = () =>
        router.post(
            route("property-for-sale.book", id),
            {},
            { onStart: () => setSending(true), onFinish: () => setSending(false) },
        );

    return (
        <PublicLayout>
            <Head title={`Checkout ${property.name}`} />

            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
                <Link
                    href={route("property-for-sale.show", id)}
                    className="mb-5 inline-flex min-h-[44px] items-center gap-1 text-sm font-medium text-ink-soft hover:text-gold-ink"
                >
                    <ChevronLeft size={16} aria-hidden="true" /> Kembali ke properti
                </Link>
                <h1 className="mb-6 text-3xl font-black text-ink">Checkout</h1>

                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-5">
                    <div className="space-y-6 lg:col-span-3">
                        <section aria-labelledby="checkout-item" className={CARD}>
                            <h2 id="checkout-item" className="mb-4 text-lg font-extrabold text-ink">
                                Properti yang dibooking
                            </h2>
                            <div className="flex flex-col gap-4 sm:flex-row">
                                <ImageWithFallback
                                    src={property.images[0]?.thumb_url}
                                    alt={property.name}
                                    className="h-40 w-full shrink-0 rounded-2xl object-cover sm:h-28 sm:w-40"
                                />
                                <div className="space-y-1">
                                    <p className="font-extrabold text-ink">{property.name}</p>
                                    <p className="flex items-start gap-1.5 text-sm text-ink-soft">
                                        <MapPin
                                            size={16}
                                            className="mt-0.5 shrink-0 text-gold-ink"
                                            aria-hidden="true"
                                        />
                                        {property.loc}
                                    </p>
                                    <p className="text-sm text-ink-soft">
                                        {[property.specs.type, property.financials.ownership]
                                            .filter(Boolean)
                                            .join(" · ")}
                                    </p>
                                </div>
                            </div>
                        </section>

                        <section aria-labelledby="checkout-terms" className={CARD}>
                            <h2 id="checkout-terms" className="mb-3 text-lg font-extrabold text-ink">
                                Syarat booking
                            </h2>
                            {booking.terms && (
                                <p className="mb-3 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
                                    {booking.terms}
                                </p>
                            )}
                            <p className="text-sm leading-relaxed text-ink-soft">
                                Booking fee mengunci properti ini untuk Anda. Pengembalian dan pembatalan mengikuti{" "}
                                <Link href={route("refund-policy")} className="font-semibold text-gold-ink underline">
                                    Kebijakan Refund
                                </Link>{" "}
                                dan{" "}
                                <Link href={route("terms")} className="font-semibold text-gold-ink underline">
                                    Syarat & Ketentuan
                                </Link>
                                .
                            </p>
                        </section>
                    </div>

                    <section
                        aria-labelledby="checkout-summary"
                        className={`${CARD} space-y-5 lg:sticky lg:top-24 lg:col-span-2`}
                    >
                        <h2 id="checkout-summary" className="text-lg font-extrabold text-ink">
                            Ringkasan pembayaran
                        </h2>
                        <dl className="space-y-3 text-sm">
                            <Row label="Harga properti" value={formatRupiah(property.financials.price)} />
                            <Row
                                label={`Booking fee (${percent(booking.fee_percent)})`}
                                value={formatRupiah(booking.fee_amount)}
                            />
                            <div className="border-t border-dashed border-gold-line pt-4">
                                <Row label="Total bayar sekarang" value={formatRupiah(booking.fee_amount)} strong />
                            </div>
                        </dl>

                        {errors?.booking && (
                            <p
                                role="alert"
                                className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                            >
                                <TriangleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                                {errors.booking}
                            </p>
                        )}

                        {booking.viewer === "buyer" && (
                            <button type="button" className={PRIMARY} onClick={pay} disabled={sending}>
                                <CreditCard size={18} aria-hidden="true" />
                                {sending ? "Memproses…" : "Bayar Sekarang"}
                            </button>
                        )}
                        {booking.viewer === "guest" && (
                            <>
                                <Link href={route("property-for-sale.book.login", id)} className={PRIMARY}>
                                    <LogIn size={18} aria-hidden="true" /> Masuk & Bayar
                                </Link>
                                <p className="text-center text-xs text-ink-soft">
                                    Masuk atau daftar dulu agar booking tercatat atas nama Anda.
                                </p>
                            </>
                        )}
                        {booking.viewer === "unverified" && (
                            <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                                Verifikasi email Anda sebelum membayar.{" "}
                                <Link href={route("verification.notice")} className="font-bold underline">
                                    Kirim ulang email verifikasi
                                </Link>
                            </p>
                        )}
                        {booking.viewer === "staff" && (
                            <p className="rounded-2xl bg-cream-sink p-4 text-sm text-ink">
                                Booking hanya untuk akun member.
                            </p>
                        )}

                        <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-soft">
                            <ShieldCheck size={16} className="shrink-0" aria-hidden="true" />
                            Pembayaran diproses oleh Xendit. Tagihan berlaku {booking.invoice_hours} jam.
                        </p>
                    </section>
                </div>
            </div>
        </PublicLayout>
    );
}

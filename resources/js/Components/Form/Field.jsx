import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

/*
 * Form fields for the public site. 16px text so iOS does not zoom on focus, 48px tall for
 * thumbs, and the error is tied to the input (aria-invalid + aria-describedby).
 */
const INPUT =
    "block h-12 w-full rounded-xl border bg-white px-4 text-[16px] text-ink placeholder:text-ink-faint " +
    "transition focus:outline-none focus:ring-2 focus:ring-gold/40 disabled:bg-cream-deep";

function inputClass(error) {
    return `${INPUT} ${error ? "border-status-danger focus:border-status-danger" : "border-gold-edge focus:border-ink"}`;
}

function FieldShell({ id, label, hint, error, optional, children }) {
    return (
        <div>
            <label htmlFor={id} className="mb-1.5 block text-[14px] font-semibold text-ink">
                {label}
                {optional && <span className="ml-1 font-normal text-ink-soft">(opsional)</span>}
            </label>
            {children}
            {error ? (
                <p id={`${id}-msg`} role="alert" className="mt-1.5 text-[13px] text-status-danger">
                    {error}
                </p>
            ) : (
                hint && (
                    <p id={`${id}-msg`} className="mt-1.5 text-[13px] text-ink-soft">
                        {hint}
                    </p>
                )
            )}
        </div>
    );
}

function a11y(id, error, hint) {
    return {
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error || hint ? `${id}-msg` : undefined,
    };
}

export function TextField({ label, hint, error, optional, ...input }) {
    const id = useId();
    return (
        <FieldShell id={id} label={label} hint={hint} error={error} optional={optional}>
            <input {...a11y(id, error, hint)} className={inputClass(error)} {...input} />
        </FieldShell>
    );
}

export function PasswordField({ label, hint, error, ...input }) {
    const id = useId();
    const [visible, setVisible] = useState(false);
    return (
        <FieldShell id={id} label={label} hint={hint} error={error}>
            <div className="relative">
                <input
                    {...a11y(id, error, hint)}
                    type={visible ? "text" : "password"}
                    className={`${inputClass(error)} pr-12`}
                    {...input}
                />
                <button
                    type="button"
                    onClick={() => setVisible((v) => !v)}
                    aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                    aria-pressed={visible}
                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-ink-soft hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-ink"
                >
                    {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
            </div>
        </FieldShell>
    );
}

export function SelectField({ label, hint, error, optional, options, placeholder = "Pilih", ...select }) {
    const id = useId();
    return (
        <FieldShell id={id} label={label} hint={hint} error={error} optional={optional}>
            <select {...a11y(id, error, hint)} className={inputClass(error)} {...select}>
                <option value="">{placeholder}</option>
                {options.map((o) => (
                    <option key={o.value} value={o.value}>
                        {o.label}
                    </option>
                ))}
            </select>
        </FieldShell>
    );
}

export function Checkbox({ label, ...input }) {
    return (
        <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-[14px] text-ink">
            <input type="checkbox" className="h-5 w-5 rounded border-gold-edge accent-ink" {...input} />
            {label}
        </label>
    );
}

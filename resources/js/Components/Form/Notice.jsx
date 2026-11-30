/* A short message above a form: "link sent", "password changed". */
export default function Notice({ children, tone = "success" }) {
    if (!children) return null;
    const look =
        tone === "success" ? "bg-status-success-bg text-status-success" : "bg-status-info-bg text-status-info";
    return (
        <p role="status" className={`rounded-xl px-4 py-3 text-[14px] leading-relaxed ${look}`}>
            {children}
        </p>
    );
}

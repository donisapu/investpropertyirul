import { useState } from "react";
import { PLACEHOLDER_IMAGE } from "@/lib/placeholder";

/** <img> that shows the local placeholder when there is no src or the file fails to load. */
export default function ImageWithFallback({ src, alt = "", loading = "lazy", ...props }) {
    const [failed, setFailed] = useState(false);
    const shown = !src || failed ? PLACEHOLDER_IMAGE : src;

    return <img src={shown} alt={alt} loading={loading} decoding="async" onError={() => setFailed(true)} {...props} />;
}

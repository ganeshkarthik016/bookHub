export default function Highlight({ text = "", query = "" }) {
    const words = query.match(/[\p{L}\p{M}\p{N}]+/gu);
    if (!words) return text;

    return text
        .split(new RegExp(`(${words.join("|")})`, "giu"))
        .map((part, index) => (index % 2 ? <mark key={index}>{part}</mark> : part));
}

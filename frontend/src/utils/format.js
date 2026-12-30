const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

const formatDate = (value) => (value ? dateFormat.format(new Date(value)) : "");

const plural = (count, word) => `${count || 0} ${word}${count === 1 ? "" : "s"}`;

const startsWithQuote = (text = "") => /^["“‘']/.test(text);

export { formatDate, plural, startsWithQuote };

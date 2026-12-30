const getWords = (query) => query.match(/[\p{L}\p{M}\p{N}]+/gu) || [];

const getPreview = (text, words) => {
    const position = text.toLowerCase().search(words.join("|").toLowerCase());
    const start = Math.max(position - 80, 0);
    return text.slice(start, start + 240).replace(/\s+/g, " ").trim();
};

export { getWords, getPreview };

import { extractText, getDocumentProxy } from "unpdf";

const getPdfPages = async (buffer) => {
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    try {
        const { text } = await extractText(pdf, { mergePages: false });
        return text.map((page) => page.trim());
    } finally {
        await pdf.loadingTask.destroy();
    }
};

export { getPdfPages };

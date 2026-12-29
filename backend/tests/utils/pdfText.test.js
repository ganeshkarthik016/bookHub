import test from "node:test";
import assert from "node:assert/strict";
import PDFDocument from "pdfkit";
import { getPdfPages } from "../../src/utils/pdfText.js";

const makePdf = (pages) => new Promise((resolve) => {
    const document = new PDFDocument({ autoFirstPage: false });
    const chunks = [];
    document.on("data", (chunk) => chunks.push(chunk));
    document.on("end", () => resolve(Buffer.concat(chunks)));
    pages.forEach((text) => document.addPage().text(text));
    document.end();
});

test("getPdfPages should return the text of each page", async () => {
    const pages = await getPdfPages(await makePdf(["First law of thermodynamics", "Entropy"]));
    assert.deepEqual(pages, ["First law of thermodynamics", "Entropy"]);
});

test("getPdfPages should return empty text for a page without text", async () => {
    assert.deepEqual(await getPdfPages(await makePdf([""])), [""]);
});

test("getPdfPages should reject a file that is not a PDF", async () => {
    await assert.rejects(getPdfPages(Buffer.from("not a pdf")));
});

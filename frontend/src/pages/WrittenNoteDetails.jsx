import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { FileText } from "lucide-react";
import { getBlog } from "../services/blog.service";
import { EmptyState, Loading, PageHeader } from "../components";

export default function WrittenNoteDetails() {
    const { blogId } = useParams();
    const [blog, setBlog] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        getBlog(blogId).then(setBlog).catch((err) => setError(err.message));
    }, [blogId]);

    if (error) return <EmptyState title="Written note not found" description={error} />;
    if (!blog) return <Loading />;
    if (blog.pdfStatus !== "READY") {
        return <EmptyState icon={FileText} title="The PDF isn't ready yet" description="It usually takes less than a minute. Refresh the page to check again." />;
    }

    return (
        <>
            <PageHeader title={blog.title} description={blog.description}>
                <a href={blog.pdf.url} target="_blank" rel="noreferrer" className="rounded-lg bg-blue-600 px-4 py-2 font-semibold whitespace-nowrap text-white hover:bg-blue-700">Download PDF</a>
            </PageHeader>
            <p className="-mt-4 mb-4 text-sm text-gray-600">Written by @{blog.owner?.userName}</p>
            <iframe src={`https://docs.google.com/viewer?url=${encodeURIComponent(blog.pdf.url)}&embedded=true`} title={blog.title} className="surface h-[75svh] w-full" />
        </>
    );
}

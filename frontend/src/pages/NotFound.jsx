import { Link } from "react-router-dom";

export default function NotFound() {
    return (
        <main className="flex min-h-svh flex-col items-start justify-center bg-gray-100 px-6 sm:items-center sm:text-center">
            <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">This page doesn&apos;t exist</h1>
            <p className="mt-3 max-w-md text-gray-600">The link may be wrong, or the page was removed.</p>
            <Link to="/" className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 font-semibold whitespace-nowrap text-white hover:bg-blue-700">Go to home</Link>
        </main>
    );
}

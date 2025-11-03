'use client';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const MarkdownRenderer = ({ content }) => {
    // --- PERBAIKAN UTAMA ADA DI SINI ---
    // Pastikan 'content' selalu berupa string, bahkan jika ia null atau undefined.
    const safeContent = String(content || '');
    // ------------------------------------

    return (
        <div className="prose prose-invert max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {safeContent}
            </ReactMarkdown>
        </div>
    );
};

export default MarkdownRenderer;
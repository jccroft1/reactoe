import { useState } from "react";

type CopyButtonProps = {
    text: string;
};

export function CopyButton({ text }: CopyButtonProps) {

    async function copyInvitation() {
        try {
            await navigator.clipboard.writeText(text);
        } catch {
        }
    }

    return (
        <>
            <button type="button" className="button" onClick={copyInvitation} aria-label="Copy invitation link" title="Copy invitation link">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <rect x="8" y="8" width="12" height="12" rx="2" />
                    <path d="M16 8V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h4" />
                </svg>
            </button>
        </>
    );
}

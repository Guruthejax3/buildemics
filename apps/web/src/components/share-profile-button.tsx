"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";

export default function ShareProfileButton() {
  const [message, setMessage] = useState("");

  async function share() {
    const payload = { title: document.title, url: window.location.href };
    try {
      if (navigator.share) {
        await navigator.share(payload);
        setMessage("Profile shared.");
      } else {
        await navigator.clipboard.writeText(payload.url);
        setMessage("Profile link copied.");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      try {
        await navigator.clipboard.writeText(payload.url);
        setMessage("Profile link copied.");
      } catch {
        setMessage("Copy this profile URL from your browser address bar.");
      }
    }
  }

  return (
    <span className="profile-share-control">
      <button aria-label="Share this profile" className="button button-outline profile-share-button" onClick={() => void share()} type="button">
        {message.includes("copied") ? <Check size={15} /> : message ? <Check size={15} /> : <Share2 size={15} />}
        {message.includes("copied") ? "Link copied" : message ? "Shared" : "Share profile"}
      </button>
      {message && <span aria-live="polite" className="sr-only" role="status">{message}</span>}
    </span>
  );
}

"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

import ReactBitsProfileCard from "./react-bits-profile-card";
import "./directory-profile-card.css";

export type ProfileCardStudent = {
  slug: string;
  fullName: string;
  profilePhotoUrl: string | null;
  headline: string | null;
  grade: string | null;
  location: string | null;
  isBuildemicsResearcher: boolean;
  researchInterests: string[];
};

export default function ProfileCard({ student, preview = false }: { student: ProfileCardStudent; preview?: boolean }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const root = document.documentElement;
    const syncTheme = () => setTheme(root.dataset.theme === "dark" ? "dark" : "light");
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  const card = (
    <>
      {student.isBuildemicsResearcher && <span className="profile-card__researcher"><Sparkles size={12} /> Buildemics Researcher</span>}
      <ReactBitsProfileCard
        avatarUrl={student.profilePhotoUrl || "/student-profile-art.svg"}
        backdropColor={undefined}
        className="buildemics-profile-card"
        contactText=""
        enableMobileTilt={false}
        enableTilt
        glare={0.18}
        handle={student.grade ? `Grade ${student.grade}` : "Student researcher"}
        holo={0.28}
        iconUrl={undefined}
        intro={false}
        miniAvatarUrl={undefined}
        name={student.fullName}
        onContactClick={() => undefined}
        radius={13}
        showUserInfo
        status={[student.researchInterests[0], student.location].filter(Boolean).join(" · ") || "Research interests"}
        theme={theme}
        tiltStrength={7}
        title={student.headline || "Student researcher and builder"}
      />
    </>
  );

  if (preview) return <div aria-label="Preview of your profile card" className="profile-card-shell is-preview">{card}</div>;
  return (
    <Link aria-label={`View ${student.fullName}'s profile`} className="profile-card-shell" href={`/students/${student.slug}`}>
      {card}
    </Link>
  );
}

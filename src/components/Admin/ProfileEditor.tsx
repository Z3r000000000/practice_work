"use client";

import { FormEvent, useState } from "react";
import type { Profile } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Label } from "@/components/ui/Label";
import { validateProfileBusiness } from "@/lib/validation";

type Props = {
  initial: Profile;
  onSaved: (profile: Profile) => void;
  onMessage: (text: string, variant?: "ok" | "err") => void;
};

export function ProfileEditor({ initial, onSaved, onMessage }: Props) {
  const [fullName, setFullName] = useState(initial.fullName);
  const [role, setRole] = useState(initial.role);
  const [bio, setBio] = useState(initial.bio);
  const [skillsRaw, setSkillsRaw] = useState(initial.skills.join(", "));
  const [email, setEmail] = useState(initial.contacts.email);
  const [github, setGithub] = useState(initial.contacts.github);
  const [telegram, setTelegram] = useState(initial.contacts.telegram ?? "");
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const skills = skillsRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const profile: Profile = {
      fullName: fullName.trim(),
      role: role.trim(),
      bio: bio.trim(),
      skills,
      contacts: {
        email: email.trim(),
        github: github.trim(),
        telegram: telegram.trim() || undefined,
      },
    };
    const v = validateProfileBusiness(profile);
    if (v) {
      onMessage(v, "err");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Ошибка сохранения");
      }
      const saved = (await res.json()) as Profile;
      onSaved(saved);
      onMessage("Профиль сохранён", "ok");
    } catch (err) {
      onMessage(err instanceof Error ? err.message : "Ошибка", "err");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <Label htmlFor="fullName">Имя / псевдоним</Label>
          <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} required maxLength={120} />
        </div>
        <div>
          <Label htmlFor="role">Роль</Label>
          <Input id="role" value={role} onChange={(e) => setRole(e.target.value)} required />
        </div>
      </div>
      <div>
        <Label htmlFor="bio">Био</Label>
        <Textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={5} required maxLength={4000} />
      </div>
      <div>
        <Label htmlFor="skills">Навыки (через запятую)</Label>
        <Input
          id="skills"
          value={skillsRaw}
          onChange={(e) => setSkillsRaw(e.target.value)}
          placeholder="React, Next.js, Figma"
        />
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <Label htmlFor="github">GitHub URL</Label>
          <Input id="github" type="url" value={github} onChange={(e) => setGithub(e.target.value)} required />
        </div>
      </div>
      <div>
        <Label htmlFor="telegram">Telegram (@username или ссылка t.me, необязательно)</Label>
        <Input
          id="telegram"
          type="text"
          value={telegram}
          onChange={(e) => setTelegram(e.target.value)}
          placeholder="@username или https://t.me/username"
          maxLength={120}
        />
      </div>
      <Button type="submit" disabled={saving}>
        {saving ? "Сохранение…" : "Сохранить профиль"}
      </Button>
    </form>
  );
}

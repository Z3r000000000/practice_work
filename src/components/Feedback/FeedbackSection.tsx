"use client";

import { FormEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Label } from "@/components/ui/Label";
import { isValidEmail, validateBudgetText, validateMessengerOrPhone } from "@/lib/validation";

const ACCEPT = ".pdf,.doc,.docx,.txt,.md,.png,.jpg,.jpeg,.webp,.gif";

type FieldErrors = Partial<Record<"name" | "email" | "messenger" | "proposal" | "budget", string>>;

function validateFields(fd: FormData): FieldErrors {
  const e: FieldErrors = {};
  const name = String(fd.get("name") ?? "").trim();
  if (name.length < 1 || name.length > 120) e.name = "Имя: 1–120 символов.";

  const email = String(fd.get("email") ?? "").trim();
  if (!isValidEmail(email)) e.email = "Введите корректный email.";

  const messenger = String(fd.get("messenger") ?? "");
  const mErr = validateMessengerOrPhone(messenger);
  if (mErr) e.messenger = mErr;

  const proposal = String(fd.get("proposal") ?? "").trim();
  if (proposal.length < 10 || proposal.length > 8000) {
    e.proposal = "Описание: от 10 до 8000 символов.";
  }

  const budget = String(fd.get("budget") ?? "");
  const bErr = validateBudgetText(budget);
  if (bErr) e.budget = bErr;

  return e;
}

function FieldHint({ id, text }: { id: keyof FieldErrors; text?: string }) {
  if (!text) return null;
  return (
    <p id={`${String(id)}-error`} className="mt-1.5 text-xs text-red-400/95" role="alert">
      {text}
    </p>
  );
}

export function FeedbackSection() {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [fileHint, setFileHint] = useState("До 3 файлов, по 8 МБ: PDF, DOC/DOCX, TXT, MD или изображения.");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = formRef.current;
    if (!form) return;
    setMessage(null);
    const fd = new FormData(form);
    const nextErrors = validateFields(fd);
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setMessage({ type: "err", text: "Проверьте поля формы." });
      return;
    }

    setPending(true);
    try {
      const files = fd.getAll("tz").filter((x) => x instanceof File && x.size > 0) as File[];
      if (files.length > 3) {
        setMessage({ type: "err", text: "Не больше трёх файлов." });
        setPending(false);
        return;
      }
      const res = await fetch("/api/feedback", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as { error?: string; retryAfterSec?: number };
      if (res.status === 429) {
        setMessage({
          type: "err",
          text:
            data.retryAfterSec != null
              ? `Слишком частые отправки. Подождите ${data.retryAfterSec} с.`
              : (data.error ?? "Попробуйте позже."),
        });
        return;
      }
      if (!res.ok) {
        setMessage({ type: "err", text: data.error ?? "Не удалось отправить форму." });
        return;
      }
      form.reset();
      setFieldErrors({});
      setFileHint("Файлы отправлены. Можно прикрепить новые (до 3) при следующей заявке.");
      setMessage({ type: "ok", text: "Спасибо! Заявка сохранена — я свяжусь с вами по указанным контактам." });
    } catch {
      setMessage({ type: "err", text: "Ошибка сети. Проверьте подключение и попробуйте снова." });
    } finally {
      setPending(false);
    }
  }

  return (
    <section id="commission" className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8">
        <h2 className="text-2xl font-bold uppercase tracking-[0.25em] text-zinc-100">Предложение работы</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-500">
          Кратко опишите задачу, укажите бюджет или формат оплаты и контакты. При необходимости приложите до трёх
          файлов с ТЗ (PDF, документы или скриншоты).
        </p>
      </div>

      <form ref={formRef} className="space-y-6" onSubmit={(e) => void onSubmit(e)} noValidate>
        <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <Label htmlFor="fb-name">Имя или название</Label>
            <Input
              id="fb-name"
              name="name"
              required
              maxLength={120}
              autoComplete="name"
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "name-error" : undefined}
              onChange={() => setFieldErrors((prev) => ({ ...prev, name: undefined }))}
            />
            <FieldHint id="name" text={fieldErrors.name} />
          </div>
          <div>
            <Label htmlFor="fb-email">Email</Label>
            <Input
              id="fb-email"
              name="email"
              type="email"
              required
              maxLength={120}
              autoComplete="email"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
              onChange={() => setFieldErrors((prev) => ({ ...prev, email: undefined }))}
            />
            <FieldHint id="email" text={fieldErrors.email} />
          </div>
        </div>

        <div>
          <Label htmlFor="fb-messenger">Доп. контакт (Telegram, телефон — необязательно)</Label>
          <Input
            id="fb-messenger"
            name="messenger"
            maxLength={120}
            placeholder="@username или +7 900 000-00-00"
            autoComplete="tel"
            inputMode="text"
            aria-invalid={Boolean(fieldErrors.messenger)}
            aria-describedby={fieldErrors.messenger ? "messenger-error" : undefined}
            onChange={() => setFieldErrors((prev) => ({ ...prev, messenger: undefined }))}
          />
          <FieldHint id="messenger" text={fieldErrors.messenger} />
        </div>

        <div>
          <Label htmlFor="fb-proposal">Суть задачи / предложение</Label>
          <Textarea
            id="fb-proposal"
            name="proposal"
            required
            minLength={10}
            maxLength={8000}
            rows={6}
            placeholder="Стиль, сроки, референсы, объём работ…"
            aria-invalid={Boolean(fieldErrors.proposal)}
            aria-describedby={fieldErrors.proposal ? "proposal-error" : undefined}
            onChange={() => setFieldErrors((prev) => ({ ...prev, proposal: undefined }))}
          />
          <FieldHint id="proposal" text={fieldErrors.proposal} />
        </div>

        <div>
          <Label htmlFor="fb-budget">Бюджет / условия оплаты</Label>
          <Input
            id="fb-budget"
            name="budget"
            required
            maxLength={200}
            placeholder="Например: 40 000 ₽, почасовая 1500 ₽/ч, бартер…"
            aria-invalid={Boolean(fieldErrors.budget)}
            aria-describedby={fieldErrors.budget ? "budget-error" : undefined}
            onChange={() => setFieldErrors((prev) => ({ ...prev, budget: undefined }))}
          />
          <FieldHint id="budget" text={fieldErrors.budget} />
        </div>

        <div>
          <Label htmlFor="fb-tz">Файлы ТЗ (необязательно, до 3)</Label>
          <Input
            id="fb-tz"
            name="tz"
            type="file"
            multiple
            accept={ACCEPT}
            className="cursor-pointer file:mr-4 file:rounded-md file:border-0 file:bg-zinc-800 file:px-3 file:py-2 file:text-sm file:text-zinc-200 hover:file:bg-zinc-700"
            onChange={(e) => {
              const list = Array.from(e.target.files ?? []);
              if (list.length > 3) {
                setMessage({ type: "err", text: "Выберите не больше трёх файлов." });
                e.target.value = "";
                return;
              }
              setMessage(null);
            }}
          />
          <p className="mt-2 text-xs text-zinc-600">{fileHint}</p>
        </div>

        {message ? (
          <div
            className={`rounded-xl border px-4 py-3 text-sm ${
              message.type === "ok"
                ? "border-emerald-900/50 bg-emerald-950/35 text-emerald-100"
                : "border-red-900/50 bg-red-950/35 text-red-100"
            }`}
          >
            {message.text}
          </div>
        ) : null}

        <Button type="submit" disabled={pending}>
          {pending ? "Отправка…" : "Отправить заявку"}
        </Button>
      </form>
    </section>
  );
}

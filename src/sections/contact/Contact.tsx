"use client";

import { useState } from "react";

import SectionTitle from "@/components/ui/SectionTitle";
import FadeIn from "@/components/ui/FadeIn";

import { sendContactMessage } from "@/api/contactApi";

export default function Contact() {
  const [name, setName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [honeypot, setHoneypot] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [success, setSuccess] =
    useState("");

  const [error, setError] =
    useState("");

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    setLoading(true);
    setSuccess("");
    setError("");

    try {
      await sendContactMessage({
        name,
        email,
        message,
        _hp: honeypot,
      });

      setSuccess(
        "Message sent successfully!"
      );

      setName("");
      setEmail("");
      setMessage("");
      setHoneypot("");

    } catch (err: unknown) {
      console.error(err);

      const errorMsg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to send message.";

      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <FadeIn>
      <section
        id="contact"
        className="mx-auto max-w-6xl px-6 py-24"
      >
        <SectionTitle
          title="Get In Touch"
          subtitle="Contact"
        />

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-transparent dark:shadow-none p-8">
          <form
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            {/* Honeypot field for bot protection (hidden from humans) */}
            <input
              type="text"
              name="_gotcha"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            <input
              type="text"
              placeholder="Your Name"
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
              required
              minLength={2}
              maxLength={100}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-4 text-zinc-900 placeholder-slate-400 focus:border-cyan-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:placeholder-zinc-500 dark:focus:border-cyan-400 outline-none transition"
            />

            <input
              type="email"
              placeholder="Your Email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              required
              maxLength={150}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-4 text-zinc-900 placeholder-slate-400 focus:border-cyan-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:placeholder-zinc-500 dark:focus:border-cyan-400 outline-none transition"
            />

            <textarea
              rows={6}
              placeholder="Your Message (minimum 10 characters)"
              value={message}
              onChange={(e) =>
                setMessage(e.target.value)
              }
              required
              minLength={10}
              maxLength={5000}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-4 text-zinc-900 placeholder-slate-400 focus:border-cyan-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:placeholder-zinc-500 dark:focus:border-cyan-400 outline-none transition"
            />

            {success && (
              <p className="text-emerald-600 dark:text-green-400">
                {success}
              </p>
            )}

            {error && (
              <p className="text-red-600 dark:text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white dark:bg-cyan-400 dark:hover:bg-cyan-300 dark:text-black px-6 py-3 font-medium transition disabled:opacity-50"
            >
              {loading
                ? "Sending..."
                : "Send Message"}
            </button>

          </form>
        </div>
      </section>
    </FadeIn>
  );
}
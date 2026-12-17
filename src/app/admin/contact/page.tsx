"use client";

import { useEffect, useState } from "react";
import {
  getContacts,
  deleteContact,
} from "@/api/contactApi";
import { Contact } from "@/types/contact";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";

export default function ContactPage() {
  const isAuthenticated = useProtectedRoute();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchContacts = async () => {
    try {
      const data = await getContacts();
      setContacts(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      await deleteContact(id);
      setContacts((prev) =>
        prev.filter((contact) => contact._id !== id)
      );
      setDeleteConfirm(null);
    } catch (error) {
      console.error(error);
    } finally {
      setDeleting(false);
    }
  };

  // Prevent render until auth is confirmed
  if (!isAuthenticated) {
    return null;
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 text-zinc-950 dark:bg-black p-10 dark:text-white transition-colors duration-200">
        <p>Loading messages...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-zinc-950 dark:bg-black p-10 dark:text-white transition-colors duration-200">
      <h1 className="mb-10 text-4xl font-bold">
        Contact Messages
      </h1>

      {contacts.length === 0 ? (
        <p className="text-slate-600 dark:text-zinc-400">No messages found.</p>
      ) : (
        <div className="space-y-4">
          {contacts.map((contact) => (
            <div
              key={contact._id}
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-transparent dark:shadow-none p-5 gap-4"
            >
              <div>
                <h2 className="font-semibold text-zinc-950 dark:text-white">
                  {contact.name}
                </h2>

                <p className="text-slate-600 dark:text-zinc-400">
                  {contact.email}
                </p>

                <p className="mt-2 text-slate-600 dark:text-zinc-400">
                  {contact.message.length > 100
                    ? contact.message.slice(0, 100) + "..."
                    : contact.message}
                </p>

                <p className="mt-2 text-sm text-slate-500 dark:text-zinc-500">
                  {new Date(contact.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="flex gap-3 flex-shrink-0 w-full sm:w-auto">
                <button
                  onClick={() => setSelectedContact(contact)}
                  className="rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white dark:bg-cyan-500 dark:hover:bg-cyan-400 dark:text-black font-medium px-4 py-2 flex-1 sm:flex-none transition"
                >
                  View
                </button>

                <button
                  onClick={() => setDeleteConfirm(contact._id)}
                  className="rounded-lg bg-red-600 hover:bg-red-700 dark:bg-red-500 text-white font-medium px-4 py-2 flex-1 sm:flex-none transition"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-slate-900/50 dark:bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="rounded-2xl border border-slate-200 bg-white dark:border-zinc-800 p-6 max-w-sm w-full dark:bg-black shadow-2xl">
            <h2 className="text-2xl font-bold mb-2">Delete Message</h2>
            <p className="text-slate-600 dark:text-zinc-400 mb-6">
              Are you sure you want to delete this message? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                disabled={deleting}
                className="flex-1 rounded-lg border border-slate-200 dark:border-zinc-800 px-4 py-2 font-medium transition hover:bg-slate-100 dark:hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
                disabled={deleting}
                className="flex-1 rounded-lg bg-red-600 text-white dark:bg-red-500 px-4 py-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {selectedContact && (
        <div className="fixed inset-0 bg-slate-900/50 dark:bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="rounded-2xl border border-slate-200 bg-white dark:border-zinc-800 p-6 max-w-sm w-full dark:bg-black shadow-2xl">
            <h2 className="text-2xl font-bold mb-4">Message Details</h2>

            <div className="space-y-4 mb-6">
              <div>
                <p className="text-sm text-slate-500 dark:text-zinc-400 mb-1">Name</p>
                <p className="text-zinc-950 dark:text-white">
                  {selectedContact.name}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500 dark:text-zinc-400 mb-1">Email</p>
                <a
                  href={`mailto:${selectedContact.email}`}
                  className="text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 dark:hover:text-cyan-300"
                >
                  {selectedContact.email}
                </a>
              </div>

              <div>
                <p className="text-sm text-slate-500 dark:text-zinc-400 mb-1">Message</p>
                <p className="text-slate-700 dark:text-zinc-300 whitespace-pre-wrap">
                  {selectedContact.message}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500 dark:text-zinc-400 mb-1">Date</p>
                <p className="text-slate-700 dark:text-zinc-300">
                  {new Date(selectedContact.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setSelectedContact(null)}
                className="flex-1 rounded-lg border border-slate-200 dark:border-zinc-800 px-4 py-2 font-medium transition hover:bg-slate-100 dark:hover:bg-zinc-800"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setSelectedContact(null);
                  setDeleteConfirm(selectedContact._id);
                }}
                className="flex-1 rounded-lg bg-red-600 text-white dark:bg-red-500 px-4 py-2 font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
"use client";

import { useState, useEffect } from "react";
import API_BASE_URL from "../../config/api";

import { useRouter } from "next/navigation";

import {
  FaBook,
  FaUser,
  FaBookOpen,
  FaSignOutAlt,
} from "react-icons/fa";

export default function UserDashboard() {

  const router = useRouter();

  // Role Protection
  useEffect(() => {

    const user =
      localStorage.getItem("user");

    if (!user) {

      router.push("/login");

      return;
    }

    const parsedUser =
      JSON.parse(user);

    if (
      !["USER", "user", "member"].includes(parsedUser.role)
    ) {

      router.push("/login");
    }

  }, []);

  const [activePage, setActivePage] = useState("dashboard");
  const [profile, setProfile] = useState<{ fullName: string; email: string } | null>(null);
  const [books, setBooks] = useState<{ id: number; title: string; author: string; quantity: number }[]>([]);
  const [borrows, setBorrows] = useState<{ bookId: number; bookName: string; quantity: number; borrowDate: string }[]>([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadLibrary() {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const headers = { Authorization: 'Bearer ' + token };
      const [bookRes, borrowRes] = await Promise.all([
        fetch(API_BASE_URL + "/books"),
        fetch(API_BASE_URL + "/borrows/my", { headers }),
      ]);
      if (!bookRes.ok || !borrowRes.ok) throw new Error("Library could not be loaded");
      setBooks(await bookRes.json());
      setBorrows(await borrowRes.json());
    } catch {
      setStatus("Could not load the library. Please refresh or sign in again.");
    }
  }
  useEffect(() => {
    try {
      const raw = localStorage.getItem("user");
      if (raw) setProfile(JSON.parse(raw));
      void loadLibrary();
    } catch {
      router.push("/login");
    }
  }, []);

  async function borrowBook(id: number) {
    const token = localStorage.getItem("token");
    if (!token || busy) return;
    setBusy(true);
    try {
      const res = await fetch(API_BASE_URL + "/borrows", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: 'Bearer ' + token },
        body: JSON.stringify({ bookId: id }),
      });
      const data = await res.json();
      setStatus(res.ok ? (data.message || "Request processed") : "Unable to borrow this book.");
      await loadLibrary();
    } catch {
      setStatus("Unable to connect to the borrowing service.");
    } finally { setBusy(false); }
  }

  return (
    <div className="min-h-screen bg-[#0B1120] text-white flex flex-col md:flex-row">

      {/* Sidebar */}
      <aside className="w-full md:w-72 bg-[#111827] border-r border-white/10 p-6 flex flex-col justify-between">

        <div>

          {/* Logo */}
          <div className="flex items-center gap-4 mb-12">

            <img
              src="/library-logo.png"
              alt="Logo"
              className="w-14 h-14 rounded-full bg-white"
            />

            <h1 className="text-3xl font-bold">
              Library
            </h1>

          </div>

          {/* Menu */}
          <nav className="flex flex-col gap-5 text-lg">

            {/* Dashboard */}
            <button
              onClick={() =>
                setActivePage("dashboard")
              }
              className={`flex items-center gap-4 px-5 py-4 rounded-2xl transition ${
                activePage === "dashboard"
                  ? "bg-blue-600"
                  : "hover:bg-white/10"
              }`}
            >

              <FaBookOpen />

              Dashboard

            </button>

            {/* Profile */}
            <button
              onClick={() =>
                setActivePage("profile")
              }
              className={`flex items-center gap-4 px-5 py-4 rounded-2xl transition ${
                activePage === "profile"
                  ? "bg-blue-600"
                  : "hover:bg-white/10"
              }`}
            >

              <FaUser />

              My Profile

            </button>

            {/* Books */}
            <button
              onClick={() =>
                setActivePage("books")
              }
              className={`flex items-center gap-4 px-5 py-4 rounded-2xl transition ${
                activePage === "books"
                  ? "bg-blue-600"
                  : "hover:bg-white/10"
              }`}
            >

              <FaBook />

              Books

            </button>

            {/* Borrowed */}
            <button
              onClick={() =>
                setActivePage("borrowed")
              }
              className={`flex items-center gap-4 px-5 py-4 rounded-2xl transition ${
                activePage === "borrowed"
                  ? "bg-blue-600"
                  : "hover:bg-white/10"
              }`}
            >

              <FaBook />

              Borrowed Books

            </button>

          </nav>

        </div>

        {/* Logout */}
        <button
          onClick={() => {

            localStorage.removeItem(
              "token"
            );

            localStorage.removeItem(
              "user"
            );

            router.push("/login");
          }}
          className="flex items-center gap-4 hover:bg-red-500/20 text-red-400 px-5 py-4 rounded-2xl transition"
        >

          <FaSignOutAlt />

          Logout

        </button>

      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-5 md:p-10">

        {/* Header */}
        <div className="flex flex-wrap gap-5 justify-between items-center mb-10">

          <div>

            <h1 className="text-5xl font-bold">
              User Dashboard
            </h1>

            <p className="text-zinc-400 mt-3 text-lg">
              Welcome back to your library panel.
            </p>

          </div>

          {/* User Info */}
          <div className="flex items-center gap-4 bg-white/5 px-5 py-3 rounded-2xl border border-white/10">

            <img
              src="https://i.pravatar.cc/100"
              alt="User"
              className="w-14 h-14 rounded-full"
            />

            <div>

              <h2 className="font-bold text-lg">
                {profile?.fullName || "Member"}
              </h2>

              <p className="text-zinc-400 text-sm">
                {profile?.email || ""}
              </p>

            </div>

          </div>

        </div>

        {status && <p role="status" className="mb-5 text-sm text-blue-200">{status}</p>}
        {activePage === "dashboard" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <button onClick={() => setActivePage("books")} className="rounded-2xl border border-white/10 bg-white/5 p-6 text-left">
              <p className="text-zinc-400">Books in catalog</p><p className="mt-2 text-4xl font-bold">{books.length}</p>
            </button>
            <button onClick={() => setActivePage("borrowed")} className="rounded-2xl border border-white/10 bg-white/5 p-6 text-left">
              <p className="text-zinc-400">My borrowed books</p><p className="mt-2 text-4xl font-bold">{borrows.length}</p>
            </button>
          </div>
        )}
        {activePage === "profile" && <section className="rounded-2xl border border-white/10 bg-white/5 p-6"><h2 className="text-2xl font-semibold">My profile</h2><p className="mt-4">{profile?.fullName}</p><p className="text-zinc-400">{profile?.email}</p></section>}
        {activePage === "books" && <section><h2 className="text-2xl font-semibold mb-4">Book catalog</h2><div className="grid gap-4 lg:grid-cols-2">
          {books.map(book => <article key={book.id} className="rounded-2xl border border-white/10 bg-white/5 p-5"><h3 className="font-semibold text-lg">{book.title}</h3><p className="text-zinc-400">{book.author}</p><p className="my-3 text-sm">{book.quantity} available</p><button disabled={busy || book.quantity <= 0} onClick={() => borrowBook(book.id)} className="rounded-xl bg-blue-600 disabled:opacity-40 px-4 py-2">Borrow book</button></article>)}
          {!books.length && <p className="text-zinc-400">No books are available yet.</p>}
        </div></section>}
        {activePage === "borrowed" && <section><h2 className="text-2xl font-semibold mb-4">My borrowed books</h2><div className="grid gap-3">
          {borrows.map((item, index) => <article key={item.bookId + "-" + index} className="rounded-2xl border border-white/10 bg-white/5 p-5"><p className="font-semibold">{item.bookName || "Book"}</p><p className="text-zinc-400 text-sm">Quantity: {item.quantity} · {new Date(item.borrowDate).toLocaleDateString()}</p></article>)}
          {!borrows.length && <p className="text-zinc-400">You have not borrowed any books yet.</p>}
        </div></section>}
      </main>

    </div>
  );
}
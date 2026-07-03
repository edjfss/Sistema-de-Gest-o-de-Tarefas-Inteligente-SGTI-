"use client";

import Link from "next/link";
import { useAuth } from "@/app/context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/tasks" className="text-lg font-bold text-blue-700">
          SGTI
        </Link>

        <div className="flex items-center gap-4 text-sm">
          {user && (
            <>
              <span className="hidden text-gray-600 sm:inline">Olá, {user.name}</span>
              <button
                onClick={logout}
                className="rounded-md bg-gray-800 px-3 py-1 text-white hover:bg-gray-900"
              >
                Sair
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

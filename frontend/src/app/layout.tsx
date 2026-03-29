import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Dashboard de Transparência Municipal",
  description: "Acompanhe as receitas, despesas e obras do seu município de forma simples e clara.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        <div className="min-h-screen bg-slate-50 flex flex-col">
          <header className="bg-blue-700 text-white shadow-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
              <h1 className="text-xl font-bold tracking-tight">Transparência Municipal</h1>
              <nav>
                <ul className="flex space-x-4 text-sm font-medium">
                  <li><a href="#" className="hover:text-blue-200">Visão Geral</a></li>
                  <li><a href="#" className="hover:text-blue-200">Fornecedores</a></li>
                  <li><a href="#" className="hover:text-blue-200">Obras</a></li>
                </ul>
              </nav>
            </div>
          </header>
          <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
            {children}
          </main>
          <footer className="bg-slate-800 text-slate-400 py-6 text-center text-sm">
            <p>© {new Date().getFullYear()} Dashboard de Transparência Municipal - Dados abertos simplificados para o cidadão.</p>
          </footer>
        </div>
      </body>
    </html>
  );
}

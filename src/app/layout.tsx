import type { Metadata, Viewport } from "next";
import { Breadcrumb } from "@/components/shell/breadcrumb";
import { Footer } from "@/components/shell/footer";
import { Sidebar } from "@/components/shell/sidebar";
import { Topbar } from "@/components/shell/topbar";
import { author } from "@/content/about";
import { navigation } from "@/content/navigation";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "CODEX — Atlas da Programação", template: "%s — CODEX" },
  description:
    "Biblioteca de conceitos de programação em português, da lógica à arquitetura de sistemas.",
  authors: [{ name: author.name, url: author.github }],
  creator: author.name,
};

export const viewport: Viewport = { themeColor: "#070a10" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <body>
        <a
          href="#conteudo"
          className="fixed top-2 left-2 z-50 -translate-y-20 rounded-lg bg-verde px-4 py-2 font-semibold text-fundo focus:translate-y-0"
        >
          Ir para o conteúdo
        </a>
        <div className="flex min-h-dvh">
          <Sidebar areas={navigation} />
          <div className="min-w-0 flex-1">
            <Topbar areas={navigation} />
            <main id="conteudo" tabIndex={-1} className="px-(--margem) pb-7 outline-none">
              <div className="pt-4 lg:hidden">
                <Breadcrumb areas={navigation} />
              </div>
              {children}
            </main>
            <Footer />
          </div>
        </div>
      </body>
    </html>
  );
}

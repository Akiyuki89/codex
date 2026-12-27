> [!definicao]
>
> O **`useReportWebVitals`** é um hook que entrega as medidas de desempenho **de cada visita real**. O significado de cada uma está em [Core Web Vitals](/conceitos/core-web-vitals). Aqui você as recolhe.

> [!analogia] O relógio esportivo
>
> Correr na esteira do laboratório mostra o seu ritmo em condições perfeitas. O **relógio no pulso** mostra a corrida de verdade: com chuva, subida e cansaço. O Lighthouse é a esteira. Este hook é o relógio no pulso de cada visitante.

```animacao
relogio-esportivo-nextjs
```

## Recolha e envie

```tsx components/medidas.tsx
"use client";

import { useReportWebVitals } from "next/web-vitals";

type Relatar = Parameters<typeof useReportWebVitals>[0];

const relatar: Relatar = (medida) => {
  const corpo = JSON.stringify({
    nome: medida.name,
    valor: medida.value,
    nota: medida.rating, // "good", "needs-improvement" ou "poor"
    pagina: location.pathname,
  });
  navigator.sendBeacon("/api/medidas", corpo);
};

export function Medidas() {
  useReportWebVitals(relatar);
  return null;
}
```

```tsx app/layout.tsx
import { Medidas } from "@/components/medidas";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body>
        <Medidas />
        {children}
      </body>
    </html>
  );
}
```

O componente não desenha nada. Ele existe para que só esse pedacinho seja [`"use client"`](/conceitos/use-client), e o layout continue no servidor.

## Receba

```ts app/api/medidas/route.ts
const nomes = ["TTFB", "FCP", "LCP", "INP", "CLS"];

export async function POST(request: Request) {
  const medida = await request.json().catch(() => null);
  if (!nomes.includes(medida?.nome) || typeof medida.valor !== "number") {
    return new Response(null, { status: 400 });
  }
  console.log("[medida]", medida.nome, Math.round(medida.valor), medida.pagina); // no site real, grave no banco
  return new Response(null, { status: 204 });
}
```

```bash
curl -s -o /dev/null -w "%{http_code}\n" -d '{"nome":"LCP","valor":1843.2,"pagina":"/cardapio"}' http://localhost:3000/api/medidas
curl -s -o /dev/null -w "%{http_code}\n" -d '{"nome":"XYZ"}' http://localhost:3000/api/medidas
```

```text
204
400
```

O 204 quer dizer “recebi, e não tenho nada a dizer”. A conferência importa, porque qualquer um pode chamar essa rota.

## O que vem em cada medida

| Campo | Para que serve |
| --- | --- |
| `name` | Qual medida é |
| `value` | O valor, em milissegundos (menos o CLS, que é uma proporção) |
| `rating` | Boa, a melhorar ou ruim, já calculado |
| `id` | Único por medida, para juntar atualizações |
| `navigationType` | Se foi visita nova, recarga ou volta |

## Leia os números direito

Imagine dez visitas: nove em 1 segundo e uma em 11. A **média** dá 2 segundos, e ninguém teve essa experiência. Use o **percentil 75**: o valor que 75% das visitas não ultrapassam. É a régua do Google.

Separe por página e por tipo de aparelho. “O site está bom” pode esconder que o checkout no celular está péssimo.

## Serviços prontos

Se não quiser cuidar de tabela e gráfico, o Vercel Speed Insights, o Google Analytics e ferramentas parecidas recebem os mesmos dados. No Google Analytics, multiplique o CLS por mil: ele só aceita números inteiros.

## Erro comum: função dentro do componente

```tsx
export function Medidas() {
  useReportWebVitals((medida) => enviar(medida)); // função nova a cada desenho
  return null;
}
```

A cada função nova, o hook entrega de novo as medidas que já tinha. Seus números dobram. Declare a função **fora**, como no exemplo.

> [!atencao] Por que não um fetch comum
>
> O INP e o CLS só ficam prontos quando a pessoa **sai** da página. Nesse instante, o navegador cancela um `fetch` normal. O `sendBeacon` é um recado que o navegador promete entregar, mesmo com a página fechada.

> [!definicao]
>
> Uma aplicação **multi-tenant** (“vários inquilinos”) atende muitos clientes com **um código só**. A Pizzaria vê `pizzaria.exemplo.com`, a Doceria vê `doceria.exemplo.com`, e cada uma só enxerga os próprios dados.

> [!analogia] O salão de festas
>
> O salão é um só, com a mesma cozinha e o mesmo piso. No sábado, é o aniversário da Lia, todo azul. No domingo, o casamento do Beto, todo branco. A **placa na porta** diz de quem é a festa. E ninguém do casamento pode levar o bolo da Lia.

```animacao
salao-de-festas-nextjs
```

## Do domínio à rota

O visitante digita o domínio da loja. O [proxy](/conceitos/redirecionar-e-reescrever-no-proxy) lê esse nome e **reescreve** para uma rota com o nome da loja. O endereço no navegador não muda.

```ts proxy.ts
import { NextResponse, type NextRequest } from "next/server";

const dominioBase = "localhost:3000"; // em produção, "exemplo.com"

export function proxy(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  if (!host.endsWith(`.${dominioBase}`)) return; // o site principal

  const loja = host.slice(0, -dominioBase.length - 1);
  const url = request.nextUrl.clone();
  url.pathname = `/lojas/${loja}${url.pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
```

## Os dados, sempre com a loja

```ts lib/lojas.ts
import "server-only";
import { cacheLife, cacheTag } from "next/cache";

const lojas = [
  { slug: "pizzaria", nome: "Pizzaria do Zé", cor: "tomato", pratos: ["Margherita"] },
  { slug: "doceria", nome: "Doceria da Bia", cor: "plum", pratos: ["Brigadeiro"] },
];

export async function buscarLoja(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(`loja-${slug}`);
  return lojas.find((loja) => loja.slug === slug);
}
```

O `slug` é **argumento** da função. Por isso entra na [chave do cache](/conceitos/chaves-do-use-cache), e cada loja tem a sua cópia. A etiqueta com o nome da loja deixa atualizar uma sem mexer nas outras.

```tsx app/lojas/[loja]/page.tsx
import { notFound } from "next/navigation";
import { buscarLoja } from "@/lib/lojas";

export function generateStaticParams() {
  return [{ loja: "pizzaria" }];
}

export default async function Page({ params }: PageProps<"/lojas/[loja]">) {
  const { loja: slug } = await params;
  const loja = await buscarLoja(slug);
  if (!loja) notFound();

  return (
    <main style={{ borderTop: `8px solid ${loja.cor}` }}>
      <h1>{loja.nome}</h1>
      <p>{loja.pratos.join(", ")}</p>
    </main>
  );
}
```

```bash
for host in localhost:3000 pizzaria.localhost:3000 doceria.localhost:3000; do
  curl -s -H "Host: $host" http://localhost:3000/ | grep -oE '<h1>[^<]+'
done
```

```text
<h1>Restaurante
<h1>Pizzaria do Zé
<h1>Doceria da Bia
```

Uma aplicação, três sites. No navegador, `pizzaria.localhost:3000` funciona sem configurar nada.

## O isolamento é seu trabalho

O proxy só escolhe a **decoração**. Quem impede a Pizzaria de ler os pedidos da Doceria é a consulta ao banco:

```ts lib/pedidos.ts
export async function buscarPedidos() {
  const usuario = await exigirUsuario(); // da sessão, nunca do endereço
  return db.pedido.findMany({ where: { lojaId: usuario.lojaId } });
}
```

> [!nao] Confiar no endereço
>
> O domínio é escolhido por quem faz o pedido. Uma pessoa logada na Pizzaria pode abrir o painel em `doceria.exemplo.com`. Compare a loja do endereço com a loja da **sessão** antes de mostrar qualquer dado privado. O lugar disso é a [camada de dados](/conceitos/data-access-layer).

## Subdomínio, pasta ou domínio próprio

| Endereço | Bom para | Trabalho extra |
| --- | --- | --- |
| `exemplo.com/pizzaria` | Começar | Nenhum: é uma rota dinâmica |
| `pizzaria.exemplo.com` | Marca separada | Domínio curinga: `*.exemplo.com` no DNS e no certificado |
| `pizzariadoze.com.br` | Clientes maiores | Uma tabela de domínio para loja e um certificado por domínio |

Para domínio próprio, o proxy procura o `host` na tabela em vez de cortar o texto.

## Erro comum: cookie que vaza entre lojas

Um cookie criado com `domain: ".exemplo.com"` vale em **todos** os subdomínios. A sessão da Pizzaria chegaria à Doceria. Deixe o `domain` de fora: o cookie vale só para o endereço que o criou.

> [!atencao] A porta dos fundos
>
> `exemplo.com/lojas/pizzaria` também funciona, porque a rota existe. Para o Google não ver duas cópias, aponte o [endereço canônico](/conceitos/metadata-no-nextjs) para o subdomínio, ou responda 404 no proxy quando o caminho começar com `/lojas`.

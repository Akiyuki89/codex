> [!definicao]
>
> **JSON-LD** é um bloco de dados dentro da página que diz, num formato combinado, **o que ela é**. Uma pessoa lê “R$ 62” e entende que é o preço. A máquina precisa que alguém escreva: `price: 62`.

> [!analogia] Código de barras
>
> Na embalagem, você lê “café torrado 500 g”. O leitor do caixa não lê letras bonitas: ele quer o **código de barras**. São duas versões da mesma informação, uma para cada leitor. Se o código diz “café” e o pacote tem feijão, alguém está trapaceando.

```animacao
codigo-de-barras-nextjs
```

## Um prato que a máquina entende

```tsx app/pratos/[id]/page.tsx
import { notFound } from "next/navigation";
import { buscarPrato } from "@/lib/pratos";
import { JsonLd } from "@/components/json-ld";

export async function generateStaticParams() {
  return [{ id: "1" }];
}

export default async function Page({ params }: PageProps<"/pratos/[id]">) {
  const prato = await buscarPrato((await params).id);
  if (!prato) notFound();

  return (
    <article>
      <JsonLd
        dados={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: prato.nome,
          description: prato.resumo,
          offers: { "@type": "Offer", price: prato.preco, priceCurrency: "BRL" },
        }}
      />
      <h1>{prato.nome}</h1>
      <p>{prato.resumo}</p>
      <p>{`R$ ${prato.preco}`}</p>
    </article>
  );
}
```

```tsx components/json-ld.tsx
export function JsonLd({ dados }: { dados: Record<string, unknown> }) {
  const texto = JSON.stringify(dados).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: texto }} />;
}
```

- `@context` diz qual dicionário você usa. O `schema.org` é o mais comum.
- `@type` diz o que a coisa é: `Product`, `Recipe`, `Event`, `Article`.

## Por que trocar o sinal de menor

Suponha que alguém cadastre um prato com este resumo:

```ts lib/pratos.ts
import { cacheLife } from "next/cache";

export async function buscarPrato(id: string) {
  "use cache";
  cacheLife("hours");
  if (id !== "1") return null;
  return { nome: "Moqueca", preco: 62, resumo: "Peixe </script><script>alert(1)</script>" };
}
```

Sem a troca, o navegador encontraria `</script>` no meio dos dados, fecharia a etiqueta e **executaria** o resto. Com a troca, sai assim:

```bash
curl -s http://localhost:3000/pratos/1 | grep -oE '<script type="application/ld\+json">[^<]*</script>'
```

```text
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Product","name":"Moqueca","description":"Peixe \u003c/script>\u003cscript>alert(1)\u003c/script>","offers":{"@type":"Offer","price":62,"priceCurrency":"BRL"}}</script>
```

O código `\u003c` volta a ser `<` quando a máquina lê o JSON, e o texto continua certo. Este ataque se chama XSS.

## Conferir

Dois sites públicos leem a sua página e apontam erros: o *Rich Results Test*, do Google, e o *Schema Markup Validator*, do schema.org.

> [!nao] Usar o componente Script do Next.js
>
> Ele serve para carregar e **executar** JavaScript. JSON-LD é só dado. Use a etiqueta `<script>` comum.

> [!nao] Descrever o que não está na página
>
> Colocar cinco estrelas nos dados sem nenhuma avaliação na tela é contra as regras dos buscadores e pode render punição.

> [!atencao] Não é garantia de destaque
>
> O buscador **pode** mostrar preço ou estrelas no resultado, se quiser. O JSON-LD só dá a ele a chance. O título e a descrição continuam sendo o mais importante.

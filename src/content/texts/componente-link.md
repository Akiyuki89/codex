> [!definicao]
>
> **`<Link>`** é o componente do Next.js para ir de uma página a outra **sem recarregar** o site. Por baixo, ele escreve um [`<a>`](/conceitos/links-em-html) normal.

> [!analogia] O garçom atento
>
> Você olha para a carta de sobremesas, e o garçom já avisa a cozinha. Quando você pede, o doce está **quase pronto**. E ele não recolhe a toalha nem os copos: troca só o prato. O `<Link>` adianta a próxima página e troca só o conteúdo.

```animacao
garcom-atento-nextjs
```

## Uso

```tsx app/page.tsx
import Link from "next/link";

const pratos = [
  { id: "1", nome: "Moqueca" },
  { id: "2", nome: "Feijoada" },
];

export default function Page() {
  return (
    <ul>
      {pratos.map((prato) => (
        <li key={prato.id}>
          <Link href={`/pratos/${prato.id}`}>{prato.nome}</Link>
        </li>
      ))}
    </ul>
  );
}
```

No HTML, sai um link de verdade:

```text
<ul><li><a href="/pratos/1">Moqueca</a></li><li><a href="/pratos/2">Feijoada</a></li></ul>
```

Por isso, tudo o que um link faz continua valendo: abrir em outra aba, copiar o endereço, funcionar sem JavaScript, ser seguido por buscadores.

## O que muda em relação ao a

| | `<a>` | `<Link>` |
| --- | --- | --- |
| Ao clicar | Recarrega tudo | Troca só a parte que mudou |
| Estado do layout | Perde | Mantém |
| Antes do clique | Nada | [Adianta o carregamento](/conceitos/prefetching-no-nextjs) |

O carregamento antecipado só funciona **em produção**. Em `next dev`, a navegação parece mais lenta do que será.

## As opções

```tsx app/exemplos/page.tsx
import Link from "next/link";

export default function Page() {
  return (
    <>
      <Link href="/cardapio#bebidas">Vai até as bebidas</Link>
      <Link href="/login" replace>Não deixa rastro no botão Voltar</Link>
      <Link href="/pratos?pagina=2" scroll={false}>Não sobe a página</Link>
      <Link href="/relatorio" prefetch={false}>Não adianta nada</Link>
      <Link href={{ pathname: "/pratos", query: { tipo: "peixe" } }}>Monta o endereço</Link>
    </>
  );
}
```

`prefetch={false}` ajuda numa tabela com centenas de links que quase ninguém clica.

## Quando usar a

- **Outro site:** `<a href="https://…">`.
- **Baixar um arquivo:** `<a href="/cardapio.pdf" download>`.
- **Uma rota que devolve dados**, feita com [`route.ts`](/conceitos/route-handlers).

> [!nao] Link para sair da conta
>
> `<Link href="/sair">` pode ser carregado **sozinho**, antes do clique, e desconectar a pessoa. Ação que muda algo nunca é link: use um botão com [Server Action](/conceitos/formularios-com-server-actions).

## Segurar quem vai sair

O `onNavigate` roda na navegação dentro do site e aceita `preventDefault()`:

```tsx app/link-com-aviso.tsx
"use client";

import Link from "next/link";

export function LinkComAviso({ temRascunho }: { temRascunho: boolean }) {
  return (
    <Link
      href="/"
      onNavigate={(evento) => {
        if (temRascunho && !window.confirm("Sair sem salvar?")) {
          evento.preventDefault();
        }
      }}
    >
      Voltar
    </Link>
  );
}
```

Fechar a aba ou clicar em Voltar no navegador não passa por aqui.

> [!atencao] Título escondido atrás do menu fixo
>
> Se o topo do conteúdo some sob um cabeçalho fixo depois de navegar, avise a altura dele no CSS: `html { scroll-padding-top: 64px; }`.

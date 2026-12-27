> [!definicao]
>
> Com o Cache Components, a página da qual você sai fica **escondida**, e não destruída. O Next.js usa o [`<Activity>`](/conceitos/activity) do React para isso. Se a pessoa volta, encontra tudo como deixou.

> [!analogia] O videogame em pausa
>
> O telefone toca, e você aperta *pause*. A tela congela: a fase, as vidas, a posição. Depois do telefonema, você continua **do mesmo ponto**. Sem a pausa, seria desligar o aparelho e recomeçar do início.

```animacao
videogame-em-pausa-nextjs
```

## O que fica e o que para

| Ao sair da página | O que acontece |
| --- | --- |
| Texto digitado e `useState` | Ficam |
| Rolagem de uma lista interna | Fica |
| `useEffect` | A limpeza roda; ao voltar, o efeito roda de novo |
| O HTML | Continua no documento, com `display: none` |

O Next.js guarda **até três** páginas assim. Quando chega a quarta, a mais antiga é destruída.

Para a maioria das telas, é um presente: a pessoa abre outra página no meio de um formulário, volta, e o texto está lá.

## O que precisa de cuidado

**1. O que devia fechar.** Um menu aberto continuaria aberto na volta. Feche na limpeza do efeito:

```tsx components/menu-conta.tsx
"use client";

import { useLayoutEffect, useState } from "react";

export function MenuConta() {
  const [aberto, setAberto] = useState(false);

  useLayoutEffect(() => {
    return () => setAberto(false); // roda quando a página é escondida
  }, []);

  return (
    <div>
      <button onClick={() => setAberto(!aberto)}>Conta</button>
      {aberto ? <p>Sair</p> : null}
    </div>
  );
}
```

**2. O que devia recomeçar.** Um formulário de “novo prato” deve abrir vazio depois de salvar. Limpe os campos no envio, antes de navegar:

```tsx components/novo-prato.tsx
"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function NovoPrato() {
  const router = useRouter();
  const [nome, setNome] = useState("");

  function salvar(evento: React.SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    setNome(""); // limpa antes de sair
    router.push("/pratos");
  }

  return (
    <form onSubmit={salvar}>
      <input value={nome} onChange={(e) => setNome(e.target.value)} />
      <button>Salvar</button>
    </form>
  );
}
```

**3. Troca de pessoa.** O rascunho da Ana não pode aparecer para o Bruno. Use o id de quem entrou como `key`: chave diferente, componente novo.

```tsx components/rascunho.tsx
"use client";

import { useState } from "react";

export function Rascunho({ idUsuario }: { idUsuario: string }) {
  return <Campo key={idUsuario} />;
}

function Campo() {
  const [texto, setTexto] = useState("");
  return <textarea value={texto} onChange={(e) => setTexto(e.target.value)} />;
}
```

Ao sair da conta, o mais seguro é recarregar tudo, com `window.location.href = "/"`.

## Zerar a página inteira

Alguma tela precisa nascer nova a cada visita? O `useRouter` traz um código que muda a cada visita nova e se repete quando a pessoa usa Voltar:

```tsx components/sempre-novo.tsx
"use client";

import { useRouter } from "next/navigation";
import { MenuConta } from "./menu-conta";

export function SempreNovo() {
  const { bfcacheId } = useRouter();
  return <MenuConta key={bfcacheId} />;
}
```

## Erro comum: dois elementos com o mesmo id

A página escondida ainda está no documento. Se as duas têm `id="email"`, o rótulo pode apontar para o campo errado. Gere o id com `useId`, do React.

> [!atencao] Testes que acham o elemento errado
>
> Um teste de navegador que busca “o botão Salvar” pode encontrar dois: o da tela e o da página em pausa. Busque pelo papel, com `getByRole`, que ignora o que está escondido.

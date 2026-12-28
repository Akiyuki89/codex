> [!definicao]
>
> **Estado** é o que o aplicativo lembra enquanto está aberto. O **local** mora em um componente, com `useState`. O **Context** é um lugar de onde vários componentes leem o mesmo valor, sem passar de mão em mão.

> [!analogia] O bolso e o mural do corredor
>
> A lista do que você vai comprar hoje fica **no bolso**: só você lê, e ela muda a cada minuto. O aviso “sexta não haverá água” vai para o **mural do corredor**: todos os apartamentos precisam, e ele muda pouco. Prenda a sua lista no mural e o prédio inteiro vai parar para ler cada vez que você riscar um item.

```animacao
bolso-e-mural-rn
```

As duas ferramentas são as mesmas do React da web. Se elas ainda são novas para você, leia antes [estado no React](/conceitos/estado-no-react) e [introdução ao contexto](/conceitos/introducao-ao-contexto). Aqui ficamos com o que muda no celular.

## O que muda no celular

Em um site, trocar de página costuma desmontar a anterior. No aplicativo, a tela de baixo da [pilha](/conceitos/pilha-abas-e-gaveta-no-react-native) **continua montada**, e as abas também. Daí saem três consequências:

| No celular | O que isso faz com o estado |
| --- | --- |
| A tela de baixo continua viva | O `useState` dela não se perde ao empilhar outra |
| Cinco telas podem estar montadas | Mudou o contexto, **as cinco** podem renderizar |
| O sistema pode encerrar tudo | Nada disso sobrevive: o que importa precisa ir para o [aparelho](/conceitos/asyncstorage-e-mmkv-no-react-native) |

## Um mural bem dividido

A sacola é lida no cabeçalho, na lista e na tela de pagamento. Ela merece o mural:

```tsx src/sacola.tsx
import { createContext, use, useMemo, useState, type ReactNode } from 'react';

type Itens = Record<string, number>;
type Acoes = { por: (id: string) => void; tirar: (id: string) => void; esvaziar: () => void };

const ItensContexto = createContext<Itens | null>(null);
const AcoesContexto = createContext<Acoes | null>(null);

export function SacolaProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<Itens>({});

  const acoes = useMemo<Acoes>(
    () => ({
      por: (id) => setItens((antes) => ({ ...antes, [id]: (antes[id] ?? 0) + 1 })),
      tirar: (id) => setItens(({ [id]: _, ...resto }) => resto),
      esvaziar: () => setItens({}),
    }),
    [],
  );

  return (
    <AcoesContexto value={acoes}>
      <ItensContexto value={itens}>{children}</ItensContexto>
    </AcoesContexto>
  );
}

export function useItens() {
  const itens = use(ItensContexto);
  if (!itens) throw new Error('useItens precisa do SacolaProvider.');
  return itens;
}

export function useAcoesDaSacola() {
  const acoes = use(AcoesContexto);
  if (!acoes) throw new Error('useAcoesDaSacola precisa do SacolaProvider.');
  return acoes;
}
```

São **dois** contextos. O das funções nunca muda, e por isso um botão “Pôr na sacola” não renderiza quando a sacola muda. Em uma lista com quarenta botões, a diferença aparece.

O provider fica no `src/app/_layout.tsx`, em volta da `<Stack>`. É o ponto que não desmonta enquanto o aplicativo está aberto.

## A lista de compras no mural

Fizemos o teste: três telas montadas leem o mesmo contexto, e a pessoa digita “tomate” em um campo de busca.

| Onde está o texto digitado | Renders ao digitar 6 letras |
| --- | --- |
| No contexto, com as três telas lendo | 18 |
| No `useState` do campo | 6, só do campo |

As telas que ninguém está vendo gastaram bateria doze vezes à toa.

```tsx campo-de-busca.tsx
import { useState } from 'react';
import { TextInput } from 'react-native';

export function CampoDeBusca({ aoBuscar }: { aoBuscar: (texto: string) => void }) {
  const [texto, setTexto] = useState('');

  return (
    <TextInput
      accessibilityLabel="Buscar produto"
      value={texto}
      onChangeText={setTexto}
      onSubmitEditing={() => aoBuscar(texto.trim())}
      returnKeyType="search"
    />
  );
}
```

O texto mora no bolso. Só quando a pessoa toca em “buscar” o resultado sai dali.

> [!nao] O React Compiler resolve sozinho
>
> O projeto do Expo já vem com ele ligado, e ele evita muito render repetido. Mas quem **lê** um contexto renderiza quando o valor muda, com ou sem compilador. A divisão continua sendo sua.

## Onde guardar cada coisa

> [!sim] No bolso, `useState`
>
> Texto digitado, item aberto, aba escolhida, modal visível.

> [!sim] No mural, Context
>
> Tema, idioma, sessão, sacola pequena.

> [!sim] No endereço
>
> O que um link precisa reproduzir: qual barraca, qual filtro. São os [parâmetros](/conceitos/parametros-entre-telas-no-react-native).

> [!nao] No mural, uma lista que veio do servidor
>
> Ela envelhece, e o contexto não sabe disso. Use o [TanStack Query](/conceitos/tanstack-query-no-react-native).

Se o mural enche, com muita gente lendo pedaços diferentes, é hora de uma store como o [Zustand](/conceitos/zustand-no-react-native).

> [!atencao] O usuário trocou, e a sacola ficou
>
> A Ana sai da conta, o Beto entra no mesmo celular e vê os tomates da Ana. O provider está na raiz e não desmontou. Dê a ele uma `key` com o identificador da pessoa: `<SacolaProvider key={usuario.id}>`. Mudou a pessoa, nasce um mural novo.

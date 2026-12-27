> [!definicao]
>
> **`server-only`** é um import que funciona como alarme. O arquivo que o contém **não pode** ser usado por código de navegador. Se alguém tentar, o build falha.

> [!analogia] A etiqueta antifurto
>
> Na loja, a jaqueta cara tem uma etiqueta que **apita na porta**. Ela não atrapalha ninguém lá dentro. Só dispara quando alguém tenta sair com a peça, mesmo sem querer. `server-only` é essa etiqueta, colada no arquivo que tem segredo.

```animacao
etiqueta-antifurto-nextjs
```

## O vazamento silencioso

Um arquivo de dados com uma regra que só a empresa pode ver:

```ts lib/precos.ts
import "server-only";

const custos = { moqueca: 23, feijoada: 17 }; // quanto a casa gasta

export function lucroDoPrato(nome: keyof typeof custos, preco: number) {
  return preco - custos[nome];
}
```

Meses depois, alguém precisa do cálculo num botão e importa o arquivo:

```tsx app/calculadora.tsx
"use client";

import { lucroDoPrato } from "@/lib/precos";

export function Calculadora({ prato }: { prato: "moqueca" | "feijoada" }) {
  return <button onClick={() => alert(lucroDoPrato(prato, 60))}>Ver lucro</button>;
}
```

**Sem** a primeira linha de `precos.ts`, isso compila, funciona e entrega a tabela de custos a qualquer visitante. Procurando nos arquivos do navegador:

```bash
grep -rohE "\{moqueca:[^}]*\}" .next/static/chunks
```

```text
{moqueca:23,feijoada:17}
```

**Com** a linha, o build para e mostra por onde o arquivo escapou:

```text
./lib/precos.ts:1:1
Error: You're importing a module that depends on "server-only" into a React Client
Component module. This API is only available in Server Components but one of its
parents is marked with "use client", so this module is also a Client Component.

Import traces:
  Client Component Browser:
    ./lib/precos.ts [Client Component Browser]
    ./app/calculadora.tsx [Client Component Browser]
    ./app/calculadora.tsx [Server Component]
    ./app/page.tsx [Server Component]
```

## O certo: fazer a conta no servidor

```tsx app/page.tsx
import { lucroDoPrato } from "@/lib/precos";

export default function Page() {
  return <p>Lucro da moqueca: R$ {lucroDoPrato("moqueca", 60)}</p>;
}
```

O navegador recebe “R$ 37”, e a tabela de custos fica em casa.

## Onde colar a etiqueta

| Arquivo | Coloque? |
| --- | --- |
| Conexão com o banco | Sim |
| Chamada a API paga com chave | Sim |
| Regras de permissão e [camada de dados](/conceitos/data-access-layer) | Sim |
| Função que formata moeda | Não, os dois lados usam |
| Componente de tela | Quase nunca |

> [!sim] Não precisa instalar nada
>
> O Next.js reconhece o nome `server-only` por conta própria. O pacote existe no npm, e instalá-lo só evita reclamação de ferramentas que exigem toda dependência declarada.

## O par: client-only

Um arquivo que mexe em `window` pode levar `import "client-only"`. Aí o erro aparece no sentido contrário, quando um Server Component o importa.

## Erro comum: confiar que a variável some

Variáveis sem `NEXT_PUBLIC_` [não chegam ao navegador](/conceitos/variaveis-de-ambiente-no-nextjs): lá, `process.env.CHAVE` fica vazia. Isso protege a **variável**, e mais nada. A função em volta dela, os endereços internos e as regras escritas no código vão junto. A etiqueta protege o **arquivo inteiro**.

> [!nao] server-only não protege os dados
>
> Ele impede o **código** de sair. Se o servidor devolver o registro completo como prop, os dados saem pela porta da frente. Para isso, veja [o que atravessa a fronteira](/conceitos/props-serializaveis).

> [!atencao] Quem chama também conta
>
> Server Functions e Route Handlers podem importar arquivos com `server-only` à vontade, porque rodam no servidor. O alarme só toca quando o caminho de imports passa por um `"use client"`.

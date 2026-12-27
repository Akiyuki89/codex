> [!definicao]
>
> Na primeira visita, o servidor manda três coisas: o **HTML**, que é a página já desenhada; o **RSC payload**, que é o mapa dos componentes; e o **JavaScript** dos Client Components. **Hidratar** é usar os dois últimos para dar vida ao primeiro.

> [!analogia] O eletricista da casa nova
>
> A casa está de pé: paredes, portas, interruptores na parede. Você **já enxerga tudo**, mas aperta o interruptor e nada acontece. Chega o eletricista com a planta, vai de ponto em ponto e **liga os fios**. Ele não reconstrói a casa. Hidratar é passar a fiação numa casa que já existe.

```animacao
eletricista-da-casa-nextjs
```

## As três entregas, na ordem

**A primeira visita**

```fluxo
O HTML chega e a página aparece
O payload chega junto, no fim do HTML
O navegador baixa o JavaScript dos Client Components
O React compara o mapa com a tela e liga os cliques
```

| Entrega | Para que serve | Sem ela |
| --- | --- | --- |
| HTML | Ver a página já | Tela branca até o JavaScript |
| RSC payload | O React saber quem é quem | Ele não acha onde ligar |
| JavaScript | Clique, estado, efeito | Página parada, mas legível |

## Vendo o payload

Uma página com texto de servidor e um botão de cliente:

```tsx app/page.tsx
import { Curtir } from "./curtir";

export default function Page() {
  return (
    <main>
      <h1>Moqueca</h1>
      <Curtir inicial={12} />
    </main>
  );
}
```

```tsx app/curtir.tsx
"use client";

import { useState } from "react";

export function Curtir({ inicial }: { inicial: number }) {
  const [n, setN] = useState(inicial);
  return <button onClick={() => setN(n + 1)}>Curtir ({n})</button>;
}
```

O próprio Next.js pede o payload mandando o cabeçalho `rsc: 1`. Podemos imitá-lo e ver só as linhas que interessam:

```bash
curl -s -H "rsc: 1" "http://localhost:3000/?_rsc" | grep -oE '\["\$","main".*"inicial":12\}\]|.*"Curtir".*'
```

```text
8:I[40723,["$2","$7"],"Curtir"]
["$","main",null,{"children":[["$","h1",null,{"children":"Moqueca"}],["$","$L8",null,{"inicial":12}]
```

Leia com calma, que ele se explica:

- `"h1"` com “Moqueca” é o **resultado** do Server Component. O código dele não está ali.
- `$L8` é um **espaço reservado**: “aqui entra um Client Component”.
- A linha que começa com `8:I` diz em qual arquivo JavaScript o `Curtir` mora. O `$L8` aponta para ela.
- `"inicial":12` são as [props que atravessaram](/conceitos/props-serializaveis).

## E quando a pessoa clica num Link?

Não vem HTML novo. O navegador pede **só o payload** da próxima página, e o React troca o que mudou. Por isso o layout fica parado e o que você digitou nele [não some](/conceitos/template-no-nextjs).

| | Primeira visita | Clique em `<Link>` |
| --- | --- | --- |
| HTML | Sim | Não |
| Payload | Sim, dentro do HTML | Sim, sozinho |
| JavaScript | O da página | Só o que ainda não foi baixado |

## O intervalo sem vida

Entre ver e poder clicar existe um espaço curto. Quanto mais JavaScript, maior ele fica. Três coisas o encurtam:

- menos `"use client"`, e mais perto da ponta;
- `<Suspense>` em volta das partes lentas: o React hidrata **por pedaços** e dá preferência ao pedaço em que a pessoa clicou;
- formulários com [Server Actions](/conceitos/formularios-com-server-actions), que funcionam mesmo antes da hidratação.

## Erro comum: achar que o payload é secreto

O payload vai inteiro no HTML, dentro de `<script>`. Quem abrir o código-fonte lê todas as props. Nada de senha, documento ou preço de custo ali.

> [!atencao] A comparação é rigorosa
>
> Na hidratação, o React espera desenhar **a mesma coisa** que já está na tela. Se o servidor escreveu “10:00” e o navegador calcula “10:01”, aparece o [erro de hidratação](/conceitos/erros-de-hidratacao).

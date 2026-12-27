> [!definicao]
>
> Buscas em **sequência** esperam uma pela outra. Em **paralelo**, começam juntas. A fila indevida tem nome: **cascata** (*waterfall*).

> [!analogia] A máquina de lavar e o forno
>
> Você precisa lavar a roupa, uma hora, e assar um bolo, uma hora. Se ficar **olhando a máquina** até ela terminar, e só então acender o forno, gasta duas horas. Ligue os dois. Em uma hora, roupa limpa e bolo pronto. Você não ficou mais rápido: parou de esperar à toa.

```animacao
maquina-e-forno-nextjs
```

## A cascata escondida

```tsx app/fila/page.tsx
import { Suspense } from "react";
import { buscarAvaliacoes, buscarPrato } from "@/lib/lento";

async function Prato() {
  const prato = await buscarPrato("1"); // um segundo
  const avaliacoes = await buscarAvaliacoes("1"); // mais um segundo

  return <p>{`${prato.nome}, nota ${avaliacoes.media}`}</p>;
}

export default function Page() {
  return (
    <Suspense fallback={<p>Buscando…</p>}>
      <Prato />
    </Suspense>
  );
}
```

O código está certo e está lento. A segunda busca só precisa do `"1"`, que você já tinha, e mesmo assim esperou.

## Comece tudo, espere depois

```tsx app/junto/page.tsx
import { Suspense } from "react";
import { buscarAvaliacoes, buscarPrato } from "@/lib/lento";

async function Prato() {
  const [prato, avaliacoes] = await Promise.all([
    buscarPrato("1"), // as duas começam agora
    buscarAvaliacoes("1"),
  ]);

  return <p>{`${prato.nome}, nota ${avaliacoes.media}`}</p>;
}

export default function Page() {
  return (
    <Suspense fallback={<p>Buscando…</p>}>
      <Prato />
    </Suspense>
  );
}
```

```bash
for p in fila junto; do curl -s -o /dev/null -w "$p  %{time_total}s\n" http://localhost:3000/$p; done
```

```text
fila   2.029415s
junto  1.009982s
```

Quem começa a busca é a **chamada** da função. O `await` só espera. Chame todas antes do primeiro `await` e a fila acaba.

## Um pedaço para cada busca

Quando as partes aparecem em lugares diferentes da tela, dê um componente e um `<Suspense>` a cada uma. Componentes irmãos já rodam em paralelo, e ninguém espera o mais lento:

```tsx app/pedacos/page.tsx
import { Suspense } from "react";
import { buscarAvaliacoes, buscarPrato } from "@/lib/lento";

async function Nome() {
  return <h1>{(await buscarPrato("1")).nome}</h1>;
}

async function Nota() {
  return <p>Nota {(await buscarAvaliacoes("1")).media}</p>;
}

export default function Page() {
  return (
    <>
      <Suspense fallback={<h1>…</h1>}>
        <Nome />
      </Suspense>
      <Suspense fallback={<p>Calculando nota…</p>}>
        <Nota />
      </Suspense>
    </>
  );
}
```

| Forma | A tela aparece |
| --- | --- |
| Dois `await` seguidos | Depois da soma dos tempos |
| `Promise.all` | Depois do mais lento |
| Um `<Suspense>` para cada | Cada parte no seu tempo |

## Quando a fila é necessária

Para buscar os pedidos **da Ana**, você precisa saber que é a Ana. Isso é dependência de verdade, e a fila é correta. Ainda assim, mostre o que já tem: ponha a segunda busca num componente filho, com o seu próprio `<Suspense>`.

## Adiantar a busca

Às vezes há uma conferência antes, como “está disponível?”. Dá para **começar** a busca do prato sem esperar a conferência:

```tsx app/adiantado/page.tsx
import { Suspense, cache } from "react";
import { buscarPrato, estaDisponivel } from "@/lib/lento";

const prato = cache(buscarPrato); // mesma chamada, um resultado só

async function Detalhe() {
  return <h1>{(await prato("1")).nome}</h1>;
}

async function Conferir() {
  void prato("1"); // começa e não espera
  const disponivel = await estaDisponivel("1");
  return disponivel ? <Detalhe /> : <p>Acabou por hoje</p>;
}

export default function Page() {
  return (
    <Suspense fallback={<p>Conferindo…</p>}>
      <Conferir />
    </Suspense>
  );
}
```

O [`cache`](/conceitos/react-cache) garante que `Detalhe` receba a busca que já estava em andamento.

## Erro comum: uma falha derruba todas

`Promise.all` rejeita se **uma** busca falhar. Se as avaliações saírem do ar, o prato some junto. Para partes opcionais, use `Promise.allSettled`, ou dê a cada uma o seu componente com tratamento de erro.

> [!atencao] Cuidado com o for
>
> Um `await` dentro de um `for` de cinquenta itens faz cinquenta esperas em fila. Prefira **uma** consulta que traga os cinquenta. Disparar cinquenta em paralelo cansa o banco, e o problema já tem nome: [N+1](/conceitos/problema-n-mais-1).

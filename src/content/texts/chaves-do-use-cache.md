> [!definicao]
>
> A **chave** é o nome sob o qual um resultado fica guardado. O Next.js a monta com **qual função** foi chamada e **com quais argumentos**. Chave igual, resultado reaproveitado.

> [!analogia] Potes no congelador
>
> Você congela feijão em potes com etiqueta: “com sal”, “sem sal”, “com bacon”. Quem quer “sem sal” pega o pote certo. Se a etiqueta trouxesse **o nome de quem vai comer**, você teria cinquenta potes de feijão iguais, e nenhum serviria para a próxima pessoa.

```animacao
potes-no-congelador-nextjs
```

## Um pote por combinação

```tsx app/page.tsx
import { Suspense } from "react";

async function Entrega({ cidade }: { cidade: string }) {
  "use cache";
  return <p>{`${cidade}: calculado às ${new Date().toISOString().slice(14, 23)}`}</p>;
}

export default function Page({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<p>Calculando…</p>}>
      {searchParams.then(({ cidade }) => (
        <Entrega cidade={String(cidade ?? "Recife")} />
      ))}
    </Suspense>
  );
}
```

Quatro pedidos seguidos: Recife, Olinda, Recife, Olinda.

```text
Recife: calculado às 15:12.393
Olinda: calculado às 15:12.832
Recife: calculado às 15:12.393
Olinda: calculado às 15:12.832
```

Dois horários, dois potes. A terceira e a quarta visita só abriram o congelador.

## O que entra na chave

| Parte | Exemplo |
| --- | --- |
| A função | `Entrega`, neste arquivo |
| Os argumentos | `"Recife"` |
| Variáveis de fora que ela usa | Ver abaixo |
| O próprio código | Editou a função, chave nova |

A terceira linha pega gente desprevenida:

```tsx app/conta/page.tsx
import { Suspense } from "react";
import { cookies } from "next/headers";

async function Pagina() {
  const id = (await cookies()).get("id")?.value ?? "0";

  async function pedidos(situacao: string) {
    "use cache";
    return `pedidos ${situacao} do cliente ${id}`; // id veio de fora
  }

  return <p>{await pedidos("abertos")}</p>;
}

export default function Page() {
  return (
    <Suspense>
      <Pagina />
    </Suspense>
  );
}
```

A chave aqui é `situacao` **e** `id`. Está correto: cada cliente tem o seu pote. Só que agora você guarda um por cliente.

## Menos potes, mais proveito

Quem visita só uma vez não aproveita o que guardou. Compare:

| Argumento | Potes possíveis | Vale a pena? |
| --- | --- | --- |
| `cidade` | Algumas dezenas | Sim |
| `categoria` | Uma dezena | Sim |
| `usuarioId` | Um por pessoa | Raramente |
| `busca` digitada | Infinitos | Não |
| `usuario` (objeto inteiro) | Muda a cada campo | Não |

> [!sim] Passe o mínimo
>
> O componente precisa só do plano da pessoa? Passe `plano="premium"`, não `usuario={usuario}`. Dez mil clientes premium passam a dividir **um** resultado.

```tsx app/vantagens/page.tsx
import { Suspense } from "react";
import { cookies } from "next/headers";

async function Vantagens({ plano }: { plano: "comum" | "premium" }) {
  "use cache";
  return <p>{plano === "premium" ? "Frete grátis" : "Frete por R$ 9"}</p>;
}

async function VantagensDaPessoa() {
  const premium = (await cookies()).get("plano")?.value === "premium";
  return <Vantagens plano={premium ? "premium" : "comum"} />;
}

export default function Page() {
  return (
    <Suspense>
      <VantagensDaPessoa />
    </Suspense>
  );
}
```

## Limpe o argumento antes

`"recife"`, `"Recife"` e `"Recife "` são três potes. Padronize antes de chamar, com `cidade.trim().toLowerCase()`. Confira também se o valor existe na sua lista: senão, qualquer pessoa enche a sua memória pedindo cidades inventadas.

## Erro comum: a data como argumento

`resumo({ agora: new Date() })` cria uma chave por milésimo, e **nada** é reaproveitado. Passe o dia, `"2026-12-27"`, ou leia a data dentro da função.

> [!atencao] Publicar não apaga tudo
>
> No build com Turbopack, a chave usa o **código** da função e as variáveis de ambiente que ela lê. Com um armazenamento que sobrevive ao deploy, quem não mudou continua válido. Ler `process.env[nome]` com nome variável estraga isso, porque o Next.js não sabe o que você leu.

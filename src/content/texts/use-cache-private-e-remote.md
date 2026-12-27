> [!definicao]
>
> São duas variações de [`"use cache"`](/conceitos/use-cache). A **private** guarda o resultado só para **aquela pessoa**. A **remote** guarda num lugar **comum a vários servidores**.

> [!analogia] O diário, o quadro do corredor e o mural da praça
>
> No **diário** você escreve o que é só seu, e o leva consigo. No **quadro do corredor**, quem trabalha naquele andar lê, e o outro andar não vê. No **mural da praça**, todos os prédios leem o mesmo aviso, mas é preciso andar até lá. Private é o diário. O comum é o quadro. Remote é a praça.

```animacao
diario-quadro-e-mural-nextjs
```

## Os três, lado a lado

| | `use cache` | `use cache: private` | `use cache: remote` |
| --- | --- | --- | --- |
| Onde fica | Memória deste servidor | Memória do navegador | Armazenamento comum |
| Quem aproveita | Todos | Só a pessoa | Todos, em todos os servidores |
| Pode ler cookies | Não | Sim | Não |
| Custo extra | Nenhum | Nenhum | Uma ida à rede, e a conta do serviço |

## private: o que é da pessoa

```tsx app/page.tsx
import { Suspense } from "react";
import { cookies } from "next/headers";
import { cacheLife } from "next/cache";

async function sugestoes() {
  "use cache: private";
  cacheLife({ stale: 60 }); // um minuto na memória do navegador
  const nome = (await cookies()).get("nome")?.value ?? "visitante";
  return `Sugestões para ${nome}: tapioca e café`;
}

async function Sugestoes() {
  return <p>{await sugestoes()}</p>;
}

export default function Page() {
  return (
    <Suspense fallback={<p>Pensando em algo…</p>}>
      <Sugestoes />
    </Suspense>
  );
}
```

O servidor **não guarda** esse resultado entre visitas: dois pedidos com cookies diferentes recebem textos diferentes.

```text
Sugestões para Ana: tapioca e café
Sugestões para Rui: tapioca e café
```

O ganho aparece na navegação. A pessoa sai da página, volta em menos de um minuto, e o navegador usa o que já tem. Recarregar a página apaga essa memória.

> [!sim] Primeiro, tente sem
>
> Quase sempre dá para ler o cookie fora e passar [só o valor necessário](/conceitos/chaves-do-use-cache) para um `"use cache"` comum. Use `private` quando a função já lê cookies por dentro e mudar isso seria um transtorno, ou quando uma regra proíbe guardar aquele dado no servidor.

## remote: vários servidores, um resultado

Com três cópias da aplicação no ar, cada uma tem a sua memória. A mesma consulta roda três vezes, e some quando a cópia reinicia. `remote` manda guardar fora:

```ts lib/cotacao.ts
import { cacheLife } from "next/cache";

export async function cotacao(moeda: string) {
  "use cache: remote";
  cacheLife("hours");
  return { moeda, valor: 5.4 }; // aqui entraria uma API paga por chamada
}
```

Vale a pena quando a origem é **cara, lenta ou limitada**: uma API que cobra por chamada, um relatório de dez segundos.

## Onde é “fora”?

Você decide, com um programa pequeno chamado *cache handler*. Ele recebe e devolve os resultados, e pode falar com um [Redis](/conceitos/cache-de-queries-com-redis):

```ts next.config.ts
const nextConfig: NextConfig = {
  cacheComponents: true,
  cacheHandlers: {
    remote: require.resolve("./cache/redis.js"),
  },
};
```

**Sem** essa configuração, `remote` funciona e guarda na memória local, igual ao comum. Algumas hospedagens já trazem o armazenamento pronto. O artigo sobre [várias instâncias](/conceitos/varias-instancias-do-nextjs) mostra um cache handler inteiro.

## Erro comum: remote para tudo

Ir ao armazenamento comum leva alguns milésimos a **cada** leitura. Para uma consulta que já é rápida, você pagou para ficar igual. E para argumentos que quase nunca se repetem, como uma busca digitada, guarda-se muito e aproveita-se nada.

> [!atencao] A casca dispensa o remote
>
> O que entra na [casca da página](/conceitos/partial-prerendering) já fica pronto no build, em todos os servidores. `remote` só faz diferença para o que é calculado **durante a visita**, dentro de um `<Suspense>`.

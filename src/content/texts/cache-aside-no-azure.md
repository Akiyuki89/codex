> [!definicao]
>
> No **cache-aside**, a aplicação pergunta primeiro ao cache. Se não encontra, busca no banco, **guarda uma cópia com prazo** e responde.

> [!analogia] O preço na etiqueta
>
> O funcionário lê o preço **na etiqueta**. Não tem? Consulta o sistema e **escreve uma**. Mudou o preço? A regra é **arrancar a etiqueta**, e não torcer para alguém notar.

```animacao
etiqueta-de-preco
```

## O código

```ts produto.ts
import { DefaultAzureCredential } from "@azure/identity";
import { EntraIdCredentialsProviderFactory, REDIS_SCOPE_DEFAULT } from "@redis/entraid";
import { createCluster } from "redis";
import { buscarNoBanco, gravarNoBanco, type Produto } from "./repositorio.ts";

const redis = createCluster({
  rootNodes: [{ url: "rediss://redis-loja-prod.brazilsouth.redis.azure.net:10000" }],
  defaults: {
    credentialsProvider: EntraIdCredentialsProviderFactory.createForDefaultAzureCredential({
      credential: new DefaultAzureCredential(),
      scopes: REDIS_SCOPE_DEFAULT,
      tokenManagerConfig: { expirationRefreshRatio: 0.8 },
    }),
    socket: { connectTimeout: 2_000 },
  },
});
redis.on("error", (erro) => console.error("redis", erro));
await redis.connect();

const PRAZO = 300; // 5 minutos
const comFolga = () => PRAZO + Math.floor(Math.random() * 60); // até 1 minuto a mais
const buscando = new Map<string, Promise<Produto | null>>();

export async function obterProduto(id: string): Promise<Produto | null> {
  const chave = `produto:${id}`;
  const guardado = await redis.get(chave).catch(() => null); // sem Redis, segue a vida
  if (guardado !== null) return JSON.parse(guardado) as Produto | null;

  // cem pedidos ao mesmo tempo viram uma consulta só, nesta instância
  let busca = buscando.get(chave);
  if (!busca) {
    busca = buscarNoBanco(id).finally(() => buscando.delete(chave));
    buscando.set(chave, busca);
  }
  const produto = await busca;
  // guarda também o "não existe", por pouco tempo
  await redis.set(chave, JSON.stringify(produto), { EX: produto ? comFolga() : 30 }).catch(() => {});
  return produto;
}

export async function salvarProduto(produto: Produto) {
  await gravarNoBanco(produto); // primeiro a verdade
  await redis.del(`produto:${produto.id}`); // depois arranca a etiqueta
}
```

```ts repositorio.ts
export interface Produto {
  id: string;
  nome: string;
  preco: number;
}
export declare function buscarNoBanco(id: string): Promise<Produto | null>;
export declare function gravarNoBanco(produto: Produto): Promise<void>;
```

## Os quatro acidentes

| Acidente | O que é | Defesa |
| --- | --- | --- |
| **Stampede** | A chave popular vence, e mil pedidos vão ao banco juntos | Uma busca só, como acima |
| **Avalanche** | Mil chaves vencem no **mesmo segundo** | Prazo com folga aleatória |
| **Penetração** | Alguém pede IDs que não existem | Guardar o *"não existe"* |
| **Dado velho** | Gravou no banco e esqueceu o cache | Apagar a chave **e** ter prazo |

> [!atencao] Apagar, e não atualizar
>
> Dois processos gravando o cache ao mesmo tempo podem deixar lá o valor **antigo**. Apagar é mais seguro: o próximo leitor busca a verdade.

## Está valendo a pena?

Olhe a taxa de acerto (*hit ratio*). Abaixo de uns **80%**, algo está errado: prazo curto demais, memória pequena ou dados que ninguém repete.

> [!nao] Cache para esconder consulta ruim
>
> Uma consulta de 8 segundos continua levando 8 segundos no primeiro acesso e em cada vencimento. **Primeiro o índice**, depois o cache.

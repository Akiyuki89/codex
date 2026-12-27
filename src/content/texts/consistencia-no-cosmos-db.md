> [!definicao]
>
> Com cópias em vários lugares, a **consistência** diz **quão atualizada** é a leitura. Quanto mais exigente, mais lenta e mais cara.

> [!analogia] Placar do jogo
>
> **Strong**: o placar só muda quando o estádio inteiro já viu o gol. **Eventual**: cada telão atualiza quando dá, e um pode mostrar 2 a 1 enquanto outro ainda mostra 1 a 1. **Session**: quem **fez** o gol nunca vê o placar antigo.

```animacao
placar-do-jogo
```

## Os cinco

| Nível | Garante | Custo da leitura |
| --- | --- | --- |
| **Strong** | Sempre o último valor | Dobro |
| **Bounded staleness** | Atraso máximo combinado | Dobro |
| **Session** (padrão) | **Você** vê o que gravou, na ordem | Normal |
| **Consistent prefix** | Pode estar atrasado, mas na ordem certa | Normal |
| **Eventual** | Em algum momento, todos concordam | Normal |

```ramos
O que dói mais?
Vender o mesmo assento duas vezes -> Strong, ou uma gravação com condição
Eu mudar o endereço e ver o antigo -> Session
A contagem de curtidas atrasar um segundo -> Eventual
```

## Session em vários servidores

O segredo do *session* é um **token** que volta em cada gravação. O SDK o guarda sozinho **naquela instância**. Se a próxima requisição cai em outro servidor, ele não o tem. Para garantir, passe adiante:

```ts sessao.ts
import type { Container } from "@azure/cosmos";

export async function trocarEndereco(clientes: Container, id: string, endereco: string) {
  const { headers } = await clientes.item(id, id).patch([{ op: "set", path: "/endereco", value: endereco }]);
  return headers["x-ms-session-token"] as string; // devolva ao navegador, em um cookie
}

export async function lerCliente(clientes: Container, id: string, sessionToken?: string) {
  const { resource } = await clientes.item(id, id).read({ sessionToken });
  return resource;
}
```

## Não perder a atualização do outro

```ts etag.ts
import type { Container } from "@azure/cosmos";

export async function baixarEstoque(estoque: Container, sku: string, quantidade: number) {
  for (let tentativa = 0; tentativa < 5; tentativa++) {
    const { resource, etag } = await estoque.item(sku, sku).read<{ id: string; saldo: number }>();
    if (!resource || resource.saldo < quantidade) return false;
    try {
      await estoque.item(sku, sku).replace(
        { ...resource, saldo: resource.saldo - quantidade },
        { accessCondition: { type: "IfMatch", condition: etag } },
      );
      return true;
    } catch (erro) {
      if ((erro as { code?: number }).code !== 412) throw erro; // 412: alguém gravou antes
    }
  }
  throw new Error("muita disputa pelo mesmo item");
}
```

> [!dominio]
>
> Com **escrita em várias regiões**, duas pessoas podem mudar o mesmo documento ao mesmo tempo, em continentes diferentes. O padrão é *a última gravação vence*, e a outra some em silêncio. Se isso é inaceitável, escreva em **uma** região e leia nas outras. *Strong* nem existe com escrita múltipla.

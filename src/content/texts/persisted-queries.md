> [!definicao]
>
> Uma **consulta registrada** (*persisted query*) é trocada pelo seu **hash**. O servidor guarda o texto e reconhece o código.

> [!analogia] O número do prato
>
> Em vez de recitar a receita, você pede "o **42**". Existem dois restaurantes: em um, qualquer cliente pode **inventar** um prato e ganhar um número. No outro, só valem os números **do cardápio**.

## Os dois tipos

```animacao
so-o-que-esta-na-lista
```

| | Automática (APQ) | Lista fechada |
| --- | --- | --- |
| Quem registra | Qualquer cliente, na primeira vez | Você, ao publicar o aplicativo |
| Economiza bytes | Sim | Sim |
| Permite GET e CDN | Sim | Sim |
| **Protege** | **Não** | **Sim** |
| Serve para API pública | Sim | Não: o público escreve as próprias consultas |

## Automática, por dentro

```fluxo
Cliente manda só o hash -> PERSISTED_QUERY_NOT_FOUND -> Manda hash + texto -> Servidor guarda -> Próximas vezes: só o hash
```

No Apollo Server ela já vem **ligada**. Com vários servidores, guarde em um cache comum, como o Redis, em vez da memória de cada um.

## Lista fechada

O passo de build extrai as consultas do front e gera os hashes. O servidor recusa o resto:

```ts lista-permitida.ts
import type { ApolloServerPlugin } from "@apollo/server";
import { GraphQLError } from "graphql";

export function soPermitidas(hashes: ReadonlySet<string>): ApolloServerPlugin {
  return {
    async requestDidStart() {
      return {
        async didResolveOperation({ queryHash }) {
          if (hashes.has(queryHash)) return;
          throw new GraphQLError("Consulta não permitida", {
            extensions: { code: "CONSULTA_NAO_PERMITIDA", http: { status: 403 } },
          });
        },
      };
    },
  };
}
```

`queryHash` é o SHA-256 do texto **exato**: um espaço a mais muda o código.

> [!sim] Quase sempre dá para fechar
>
> Se só os **seus** aplicativos usam a API, você conhece todas as consultas. A lista fechada troca uma dúzia de defesas por uma.

> [!atencao] Não apague as antigas
>
> Quem não atualizou o aplicativo do celular ainda manda as consultas da **versão passada**. Mantenha os hashes enquanto houver uso.

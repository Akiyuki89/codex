## Definição

> [!definicao]
>
> Uma **feature flag** é uma chave que **liga ou desliga uma funcionalidade sem publicar o código de novo**. Ela separa **publicar** o código de **lançar** a funcionalidade.

## Como funciona

Alguns usos comuns:

- **Lançamento gradual:** liberar para 5%, 25% e depois todos.
- **Experimento:** mostrar versões diferentes a cada grupo.
- **Desligamento rápido:** desativar o que está causando erro.
- **Permissão:** liberar só para certos clientes.

## Exemplo

O código consulta a chave antes de escolher o caminho:

```ts
interface Flags {
  isEnabled(name: string, userId: string): boolean;
}

function checkoutFor(flags: Flags, userId: string) {
  return flags.isEnabled("novo-checkout", userId)
    ? "checkout novo"
    : "checkout antigo";
}
```

Se o checkout novo falhar, basta desligar a chave. Todos voltam ao antigo em segundos.

## Quando usar

> [!sim] Use quando
>
> Você quer publicar com frequência e lançar com controle.

> [!nao] Erro comum
>
> Nunca remover as chaves antigas. Elas se acumulam e deixam o código difícil de entender.

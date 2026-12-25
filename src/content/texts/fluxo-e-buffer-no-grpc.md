> [!definicao]
>
> **Controle de fluxo** é o receptor dizer ao emissor quanto ainda aguenta. No HTTP/2, isso é uma **janela** de bytes por stream.

> [!analogia] O garçom com a bandeja
>
> Ele só traz mais pratos quando há **espaço na mesa**. Se a cozinha ignorar e continuar cozinhando, a comida empilha **na cozinha**, e não na mesa.

## Respeite o write

```ts
import { once } from "node:events";

for (const evento of eventos) {
  if (!chamada.write(evento)) await once(chamada, "drain");
}
```

> [!nao] Ignorar o retorno do write
>
> Nada falha. As mensagens se acumulam na memória do servidor até ele cair, por causa de **um** cliente lento.

Para ler, prefira `for await`: ele só pede a próxima mensagem quando você termina a atual.

## Ritmo fixo

Para preço, posição ou placar, o valor antigo não serve. Guarde só o **último** e envie em intervalos:

```ts
const ultimos = new Map<string, Preco>();
precos.on("mudou", (p: Preco) => ultimos.set(p.sku, p)); // sobrescreve

const relogio = setInterval(() => {
  if (chamada.writableNeedDrain) return; // cliente lento: pula esta rodada
  for (const p of ultimos.values()) chamada.write(p);
  ultimos.clear();
}, 200);

chamada.on("close", () => clearInterval(relogio));
```

O cliente lento recebe **menos** atualizações, mas sempre a mais nova.

## Escolha pelo dado

| O dado | Faça |
| --- | --- |
| Precisa chegar todo: pedidos, log | Espere o `drain` |
| Só o último importa: preço | Junte e pule |
| O cliente não acompanha nunca | Encerre com `RESOURCE_EXHAUSTED` |

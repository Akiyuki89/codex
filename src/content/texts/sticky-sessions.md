> [!definicao]
>
> **Sticky session** (afinidade) é o balanceador enviar os pedidos de um mesmo cliente **sempre ao mesmo servidor**.

> [!analogia] O mesmo caixa até o fim
>
> Você está passando as compras no caixa 3. Se, no meio, mandassem o resto da sacola para o caixa 5, ele perguntaria: "que compra é essa?"

## Quem precisa?

| Situação | Precisa? | Por quê |
| --- | --- | --- |
| WebSocket puro | **Não** | É uma conexão TCP só, do começo ao fim |
| Socket.IO padrão | **Sim** | Começa com vários pedidos HTTP |
| Socket.IO só com WebSocket | **Não** | Não há long polling |

> [!nao] "WebSocket exige sticky session"
>
> É uma confusão comum. Depois do upgrade, a conexão **não muda** de servidor. Quando ela cai e volta, pode ir para outro, e a sua aplicação deve [aceitar isso](/conceitos/conexao-persistente).

## Configurar no nginx

```nginx
upstream tempo_real {
  hash $remote_addr consistent;
  server app-1:3000;
  server app-2:3000;
}
```

Muita gente atrás do mesmo IP de empresa cai no mesmo servidor. Um **cookie** distribui melhor: o ALB da AWS e a maioria dos ingress do Kubernetes oferecem.

## Ou dispense

```ts
const socket = io(url, { transports: ["websocket"] });
```

Você perde o plano B para redes que bloqueiam WebSocket, hoje raras.

> [!atencao] O adapter não resolve isso
>
> Ele leva **mensagens** entre servidores. O erro `400 Session ID unknown` é do **balanceador**.

## Deploy desequilibra

Ao reiniciar um servidor, os clientes dele vão para os outros e **ficam lá**. O que voltou fica vazio. Troque os servidores aos poucos e use `least_conn`, que manda para quem tem menos conexões.

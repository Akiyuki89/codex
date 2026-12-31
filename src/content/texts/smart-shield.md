> [!definicao]
>
> O **Smart Shield** é o conjunto de recursos da Cloudflare para **fazer menos pedidos e menos conexões** chegarem ao seu servidor. É um lugar só no painel para ferramentas que antes ficavam espalhadas.

> [!analogia] A recepção do consultório
>
> Sem recepção, cada paciente **bate direto na porta** da médica com uma dúvida. Com recepção, as perguntas repetidas são respondidas ali, e as que sobram chegam **juntas, em uma folha**. A médica atende melhor sem trabalhar mais.

```animacao
recepcao-do-consultorio-cloudflare
```

## O que vem em cada pacote

Segundo a documentação de dezembro de 2026:

| Recurso | Smart Shield | + Argo | Advanced |
| --- | --- | --- | --- |
| [Smart Tiered Cache](/conceitos/tiered-cache) | Sim | Sim | Sim |
| Reuso de conexões | Sim | Sim | Sim |
| [Argo Smart Routing](/conceitos/argo-smart-routing) | | Sim | Sim |
| Regional Tiered Cache | | | Sim |
| [Cache Reserve](/conceitos/cache-reserve) | | | Sim |
| Quem pode contratar | Todos, grátis | Todos, a partir de US$ 5 por mês | Enterprise |

O **Cache Reserve** também pode ser contratado sozinho, por uso. As [verificações de saúde](/conceitos/verificacoes-de-saude-na-cloudflare) da origem entram do plano Pro para cima. IPs de saída exclusivos são do Enterprise.

## O reuso de conexões

As camadas de cache têm artigo próprio. A outra metade do pacote básico é menos conhecida: **aproveitar a mesma conexão** para muitos pedidos.

Abrir uma conexão custa ao servidor memória, processador e, com HTTPS, o cálculo do cadeado. Este teste conta quantas o servidor precisou abrir para atender os mesmos 200 pedidos:

```js conexoes.mjs
import http from "node:http";

let abertas = 0;
const servidor = http.createServer((q, r) => r.end("ok"));
servidor.on("connection", () => abertas++);
await new Promise((ok) => servidor.listen(4851, "127.0.0.1", ok));

const pedir = (agent) => new Promise((ok) =>
  http.get({ host: "127.0.0.1", port: 4851, agent }, (r) => r.resume().on("end", ok)));

async function medir(nome, agent) {
  abertas = 0;
  for (let i = 0; i < 20; i++) await Promise.all(Array.from({ length: 10 }, () => pedir(agent)));
  console.log(nome.padEnd(22), abertas, "conexões para 200 pedidos");
  agent.destroy();
}

await medir("uma para cada pedido:", new http.Agent({ keepAlive: false }));
await medir("reaproveitando:", new http.Agent({ keepAlive: true, maxSockets: 10 }));
servidor.close();
```

O resultado:

```text saída
uma para cada pedido:  200 conexões para 200 pedidos
reaproveitando:        10 conexões para 200 pedidos
```

Os pedidos foram os mesmos. O trabalho de abrir e fechar quase sumiu.

O Smart Shield soma isso às camadas: como poucas cidades falam com a sua origem, as conexões delas ficam sempre ocupadas e raramente precisam ser refeitas.

## O caminho com o escudo

**Um pedido até a origem**

```fluxo
O visitante chega à cidade mais próxima
Se não há cópia, ela pergunta à cidade central
Se a central também não tem, usa uma conexão que já está aberta
A origem responde uma vez
As duas cidades guardam
```

## Ligando

1. Confira se os nomes estão na [nuvem laranja](/conceitos/nuvem-laranja-e-nuvem-cinza).
2. No painel do domínio, abra **Speed > Smart Shield**.
3. Escolha **Get started for free** e siga as telas.

Depois, acompanhe na área de velocidade: a quantidade de pedidos que chega à origem deve cair em poucos dias.

## O que fazer do lado do servidor

O reuso só acontece se o seu servidor **aceitar manter** a conexão aberta:

- Deixe o **keep-alive** ligado, com tempo generoso. A Cloudflare fecha conexões paradas depois de 900 segundos. Se o seu servidor fecha antes, no momento errado, aparecem erros `520`.
- Aceite **HTTP/2** com a borda. Vários pedidos passam juntos por uma conexão.
- Cuidado com limites de conexões **por IP**: agora poucos IPs trazem muitos pedidos, e isso é o esperado.

## Escudo contra quê?

O nome sugere segurança, e o recurso é de **alívio**. Compare:

| Preocupação | Recurso certo |
| --- | --- |
| Servidor sobrecarregado por visitas normais | Smart Shield |
| Alguém descobriu o IP e entra direto | [Só a Cloudflare chega na origem](/conceitos/so-a-cloudflare-chega-na-origem) |
| Ataque de muitos pedidos | [DDoS](/conceitos/ddos-e-a-rede-da-cloudflare) e [limite de pedidos](/conceitos/limite-de-pedidos-na-cloudflare) |
| Invasão pelo formulário | [WAF](/conceitos/waf-da-cloudflare) |

> [!nao] Contratar o pacote maior sem medir
>
> O básico já traz os dois recursos que mais aliviam. Fique nele por um mês, olhe os números e só então pense no Argo.

> [!atencao] O que ele não resolve
>
> Página que nunca vai para o cache continua chegando inteira à origem. Antes de esperar milagre, aumente o que pode ser guardado, com [Cache Rules](/conceitos/cache-rules).

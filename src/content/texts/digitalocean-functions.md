> [!definicao]
>
> Uma **função** (*function*) é um pedaço de código que **só existe enquanto trabalha**. Alguém chama, ela acorda, responde e some. Você paga pelos instantes em que rodou. O nome desse modelo é **serverless**: o servidor existe, mas não é problema seu.

> [!analogia] A lâmpada com sensor
>
> No corredor do prédio, a luz **acende** quando alguém passa e apaga depois. Ninguém paga pela noite inteira. Só que há aquele instante de escuro antes de ela perceber você. Na função, esse instante se chama **partida a frio** (*cold start*).

```animacao
lampada-com-sensor-digitalocean
```

## Uma função inteira

```js ola.js
export function main(evento) {
  const nome = evento.nome ?? "visitante";
  return {
    statusCode: 200,
    headers: { "content-type": "application/json" },
    body: { mensagem: `Olá, ${nome}!` },
  };
}
```

`evento` traz o que veio no pedido. O que você devolve vira a resposta. As linguagens são JavaScript (Node.js), Python, Go e PHP.

## Quando combina

| Combina | Não combina |
| --- | --- |
| Receber o aviso de um pagamento | API com movimento constante |
| Formulário de contato de um site estático | Conexão aberta por horas |
| Transformar uma imagem de vez em quando | Processo de mais de 15 minutos |
| Uma tarefa pequena, algumas vezes ao dia | Programa que guarda estado na memória |

## A conta

Conferida em 27/12/2026: **90.000 GiB-segundos** gratuitos por mês, e depois US$ 0,0000185 por GiB-segundo.

**GiB-segundo** é memória vezes tempo. Uma função de 256 MB que leva 1 segundo gasta 0,25. A franquia dá, então, umas 360 mil chamadas dessas por mês.

## Limites

| O quê | Limite |
| --- | --- |
| Duração | 15 minutos |
| Memória | 128 MB a 1 GB, com 256 MB de padrão |
| Entrada e resposta | 1 MB cada |
| Ao mesmo tempo | 120 por *namespace*; depois disso, erro 429 |
| Por minuto | 600 chamadas por *namespace* |
| Registros guardados | 3 dias |

Agendar uma função está em **prévia privada**. Para tarefa com hora marcada, o caminho aberto é o [job do App Platform](/conceitos/jobs-e-workers-no-app-platform).

> [!sim] A cola entre dois sistemas
>
> O serviço de pagamento avisa, a função confere a assinatura e grava no banco. São vinte linhas, sem servidor ligado para receber três avisos por dia.

> [!nao] Uma API inteira em cinquenta funções
>
> Fica difícil testar, e o custo do movimento constante passa o de um serviço de US$ 5. Para API de verdade, use um serviço no [App Platform](/conceitos/app-platform).

> [!atencao] Banco e função
>
> Cada chamada pode abrir uma conexão nova, e cem ao mesmo tempo esgotam o banco. A documentação avisa que [pools de conexão](/conceitos/pool-de-conexoes-na-digitalocean) do PostgreSQL não são aceitos em Functions, e que elas não entram na VPC pelo App Platform. Se o trabalho é conversar muito com banco, prefira um serviço.

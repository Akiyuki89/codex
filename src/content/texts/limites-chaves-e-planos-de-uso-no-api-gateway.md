> [!definicao]
>
> O [API Gateway](/conceitos/rest-api-http-api-e-websocket-api-no-api-gateway) pode dizer "devagar". O **limite** (*throttling*) define quantos pedidos por segundo passam. A **chave de API** identifica cada parceiro. O **plano de uso** junta os dois: este parceiro pode tantos por segundo e tantos por mês.

> [!analogia] A catraca que solta fichas
>
> Na entrada da feira, uma máquina solta **uma ficha por segundo** em um pote. Cada pessoa que passa pega uma. Se ninguém veio por dez segundos, o pote tem dez fichas, e **dez pessoas passam juntas**. Esvaziou o pote, é uma por segundo. O pote tem tamanho: não adianta esperar o dia inteiro para entrar com mil amigos.

```animacao
catraca-de-fichas-aws
```

## O pote, em números

O nome do método é *[token bucket](/conceitos/rate-limiting-na-arquitetura)*. São dois ajustes: `rate`, as fichas por segundo, e `burst`, o tamanho do pote.

```py pote.py
RATE, BURST = 5, 10
fichas, antes = BURST, 0.0

def pede(t):
    global fichas, antes
    fichas = min(BURST, fichas + (t - antes) * RATE)
    antes = t
    if fichas >= 1:
        fichas -= 1
        return True
    return False

chegadas = {0: 15, 1: 15, 2: 3, 3: 0, 4: 0, 5: 15}      # pedidos em cada segundo, todos juntos
for segundo, n in chegadas.items():
    passou = sum(pede(float(segundo)) for _ in range(n))
    print(f"segundo {segundo}: chegaram {n:>2}, passaram {passou:>2}, 429 para {n - passou}")
```

O resultado:

```text saída
segundo 0: chegaram 15, passaram 10, 429 para 5
segundo 1: chegaram 15, passaram  5, 429 para 10
segundo 2: chegaram  3, passaram  3, 429 para 0
segundo 3: chegaram  0, passaram  0, 429 para 0
segundo 4: chegaram  0, passaram  0, 429 para 0
segundo 5: chegaram 15, passaram 10, 429 para 5
```

No segundo 0, o pote cheio deixou passar dez de uma vez. No seguinte, só as cinco fichas repostas. Depois de três segundos calmos, o pote encheu de novo.

## As camadas

**Da mais específica para a mais geral**

```fluxo
Plano de uso | por chave, e por rota dentro do plano
Estágio ou rota | para todos os que chamam
Conta e região | 10.000 por segundo, somando TODAS as APIs
```

A última linha é a armadilha. A API de testes, em um laço infinito, gasta a cota da API de produção. Ponha limite em cada estágio, ou separe em [contas](/conceitos/aws-organizations). Algumas regiões mais novas começam com 2.500.

Abaixo da API está a [concorrência da Lambda](/conceitos/memoria-tempo-limite-e-concorrencia-na-lambda). Liberar 2.000 pedidos por segundo com funções de um segundo pede 2.000 cópias, e a conta talvez tenha 1.000.

## Um plano por parceiro

Só a REST API tem chaves e planos:

```bash plano.sh
ID=$(aws apigateway get-rest-apis --query 'items[0].id' --output text)

PLANO=$(aws apigateway create-usage-plan --name parceiro-pequeno \
  --throttle rateLimit=5,burstLimit=10 \
  --quota limit=100000,period=MONTH \
  --api-stages apiId=$ID,stage=producao --query id --output text)

CHAVE=$(aws apigateway create-api-key --name mercado-do-bairro --enabled \
  --query id --output text)
aws apigateway create-usage-plan-key --usage-plan-id $PLANO \
  --key-id $CHAVE --key-type API_KEY --query name --output text

aws apigateway get-usage-plan --usage-plan-id $PLANO --query '[throttle,quota]'
```

```text saída
mercado-do-bairro
[
    {
        "burstLimit": 10,
        "rateLimit": 5.0
    },
    {
        "limit": 100000,
        "period": "MONTH"
    }
]
```

O parceiro manda a chave no cabeçalho `x-api-key`. As configurações foram registradas em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que não aplica o limite. Na AWS, a mudança leva alguns minutos para valer.

| O que o parceiro recebe | Motivo |
| --- | --- |
| `403 {"message":"Forbidden"}` | Sem chave, chave errada, ou chave fora de um plano **ligado ao estágio** |
| `429 {"message":"Too Many Requests"}` | Passou do ritmo por segundo |
| `429 {"message":"Limit Exceeded"}` | Acabou a cota do mês |

Três esquecimentos dão o primeiro erro: não ligar o plano ao estágio, não pôr a chave no plano e não marcar a rota com `apiKeyRequired`. No terceiro caso acontece o contrário: a rota fica **aberta**, sem pedir chave nenhuma.

## Chave não é login

A documentação da AWS é direta: não use chave de API para controlar acesso. Ela viaja igual em todo pedido, não vence, costuma parar em aplicativos e planilhas, e vale em **todas** as APIs do plano.

Ela serve para saber **de quem** é o consumo. Para provar identidade, use um [autorizador](/conceitos/autorizadores-no-api-gateway) junto.

E um segundo aviso oficial: limites e cotas são aplicados "no melhor esforço". Um cliente pode passar um pouco. Não conte com a cota para **segurar a fatura**. Para isso há o [WAF](/conceitos/aws-waf), que limita por endereço IP, e os [alertas de custo](/conceitos/alertas-de-custo-com-aws-budgets).

## O lado de quem chama

Recebeu 429? Repetir na hora piora. Espere, dobre a espera e some um sorteio, para mil clientes não voltarem juntos:

```js cliente.mjs
export async function comCalma(pedir, tentativas = 5) {
  for (let i = 0; ; i++) {
    const r = await pedir();
    if (r.status !== 429 || i === tentativas - 1) return r;
    const teto = Math.min(10_000, 200 * 2 ** i);
    const espera = Math.random() * teto;
    await new Promise((ok) => setTimeout(ok, espera));
  }
}
```

```text Com um servidor de mentira que recusa três vezes
resposta 200 na tentativa 4
```

O motivo de cada parte está em [retry, backoff e jitter](/conceitos/retry-backoff-e-jitter-segundo-a-aws). Os SDKs da AWS já fazem isso sozinhos.

## Que número pôr?

```ramos
De onde sai o limite?
Conheço o movimento normal -> Duas a três vezes o pico medido
Há um banco pequeno atrás -> O que o banco aguenta, e não o que a API aguenta
Rota cara, como gerar relatório -> Um limite só dela, baixo
Login e recuperação de senha -> Baixo, e por IP, no WAF
```

Comece medindo. A métrica `Count` do estágio, por minuto, dá o pico. `4XXError` sobe quando o limite está apertado demais.

> [!nao] O 429 aparece também sem limite seu
>
> Ele surge quando a Lambda não tem cópia livre. Compare a hora com a métrica `Throttles` da função antes de mexer no plano.

> [!atencao] Dê nome e dono a cada chave
>
> Uma chave por parceiro, com o nome dele. Chave dividida por dez parceiros não identifica ninguém, e cancelar o acesso de um derruba os outros nove.

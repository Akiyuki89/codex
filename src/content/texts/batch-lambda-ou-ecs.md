> [!definicao]
>
> Os três rodam o seu código sem você cuidar de servidor. O que muda é o **ritmo**. A [Lambda](/conceitos/gatilhos-da-lambda) acorda por acontecimento. O [ECS](/conceitos/cluster-task-definition-e-service-no-ecs) mantém programas ligados. O [Batch](/conceitos/filas-e-definicoes-de-job-no-aws-batch) esvazia uma pilha de trabalho e desliga.

> [!analogia] Moto, van e caminhão de mudança
>
> Um remédio para um cliente vai de **moto**: sai na hora, leva pouco. A entrega do bairro, o dia todo, vai de **van**, que já está na rua. A mudança de uma casa vai de **caminhão**, marcado para sábado. Mandar a mudança em quarenta motos é possível. E levar um remédio de caminhão também. Nenhum dos dois é barato.

```animacao
moto-van-e-caminhao-aws
```

## As três perguntas

```ramos
1. Quanto tempo dura cada trabalho?
Até poucos minutos -> Lambda, ou qualquer um
Até 30 minutos, com folga -> Lambda serve. Compare o preço
Mais que isso -> ECS ou Batch
Não termina nunca, é um servidor -> ECS
```

```ramos
2. Como ele chega?
Um de cada vez, a qualquer hora -> Lambda
Sem parar, o dia inteiro -> ECS
Mil de uma vez, de madrugada -> Batch
```

```ramos
3. Quem está esperando?
Uma pessoa, na tela -> ECS ligado, ou Lambda com partida rápida
Uma fila -> Lambda ou ECS
Ninguém até amanhã -> Batch, em Spot
```

## Lado a lado

| | Lambda | ECS no Fargate | Batch |
| --- | --- | --- | --- |
| Duração máxima | 30 minutos | Sem limite | Sem limite. Ponha um |
| Tempo para começar | Milésimos a segundos | 20 a 60 segundos, ou já ligado | Um a vários minutos |
| Maior tamanho | 10 GB, cerca de 6 vCPUs | 32 vCPUs e 244 GB | O da maior máquina, com placa de vídeo |
| Pedidos por cópia | Um | Muitos | Uma tarefa |
| Paga parado | Não | Sim | Não |
| Novas tentativas | [Do gatilho](/conceitos/erros-novas-tentativas-e-dlq-na-lambda) | Você programa | Prontas |
| Embalagem | Zip ou imagem | Imagem | Imagem |

## Onde a Lambda fica cara

Cada pedido da quitanda usa 200 ms e 512 MB. O ECS que aguenta o pico são duas tarefas de 0,5 vCPU e 1 GB, mais um balanceador. Para a Lambda, somamos a HTTP API:

```py virada.py
def lambda_mes(n):  return n * 2e-7 + n * 0.2 * 0.5 * 1.33334e-5 + n * 1.59e-6
def ecs_mes(n):
    tarefas = max(2, -(-n // 30_000_000))                     # uma tarefa a mais a cada 30 milhões
    return 730 * (tarefas * (0.5 * 0.0557 + 1 * 0.00612) + 0.034) + n * 2e-8

print("pedidos por mês      Lambda        ECS")
for n in (100_000, 1_000_000, 10_000_000, 30_000_000, 100_000_000):
    a, b = lambda_mes(n), ecs_mes(n)
    print(f"{n:>15,}  US$ {a:>7.0f}  US$ {b:>6.0f}   {'Lambda' if a < b else 'ECS'}".replace(",", "."))
```

O resultado:

```text saída
pedidos por mês      Lambda        ECS
        100.000  US$       0  US$     74   Lambda
      1.000.000  US$       3  US$     74   Lambda
     10.000.000  US$      31  US$     75   Lambda
     30.000.000  US$      94  US$     75   ECS
    100.000.000  US$     312  US$    126   ECS
```

Os preços são os de São Paulo em 1º de janeiro de 2027. Duas suposições são minhas: que uma tarefa aguenta 30 milhões de pedidos por mês, e o uso do balanceador. Troque pelos números medidos no seu sistema, que mudam muito a virada.

A tabela não mostra o resto da conta. Até a virada, a Lambda custa quase nada **e** não tem imagem para atualizar nem escala para ajustar. Depois dela, o ECS economiza dinheiro e pede alguém que cuide.

## O mesmo trabalho nos três

Redimensionar fotos dos produtos:

| Situação | Escolha | Por quê |
| --- | --- | --- |
| 200 fotos por dia, quando o vendedor envia | Lambda | Três segundos cada, e silêncio no resto |
| 40 fotos por segundo, o dia todo | ECS lendo a fila | Sempre ocupado: máquina cheia é barata |
| 3 milhões de fotos antigas, uma vez | Batch em Spot | Tem fim, pode ser interrompido |

Se o código recebe uma foto e devolve outra, sem saber **quem** chamou, mudar de serviço é trocar a casca:

```js casca.mjs
export function redimensionar(foto, largura) {
  return { nome: foto.nome, largura, altura: Math.round(foto.altura * largura / foto.largura) };
}

// casca da Lambda: um acontecimento por vez
export const handler = async (evento) => redimensionar(evento.foto, 800);

// casca do Batch: a fatia que tem o meu número
export function tarefa(fotos, numero, porTarefa) {
  return fotos.slice(numero * porTarefa, (numero + 1) * porTarefa).map((f) => redimensionar(f, 800));
}
```

```text saída
Lambda: { nome: 'manga', largura: 800, altura: 600 }
Batch:  [
  { nome: 'uva', largura: 800, altura: 450 },
  { nome: 'kiwi', largura: 800, altura: 800 }
]
```

Essa separação vale mais que a escolha inicial. Ela deixa a escolha **reversível**.

## Armadilhas de cada um

- **Lambda chamando Lambda** e esperando a resposta: você paga as duas, e a primeira só espera. Use uma fila ou o [Step Functions](/conceitos/desenhar-um-fluxo-de-estados-no-step-functions).
- **ECS ligado o mês todo para um trabalho de cinco minutos.** Uma [tarefa agendada](/conceitos/tarefas-agendadas-e-avulsas-no-ecs) liga, roda e desliga.
- **Batch para mil tarefas de dois segundos.** O tempo de ligar é maior que o de trabalhar. Junte em fatias, ou use Lambda.

> [!nao] Existe o meio do caminho
>
> As [Managed Instances da Lambda](/conceitos/lambda-managed-instances-e-funcoes-duraveis) dão várias chamadas por cópia e preço de máquina. Servem para quem já escreveu tudo em funções e chegou à virada da tabela.

> [!atencao] Não escolha pelo que está na moda
>
> Escolha pelo ritmo do trabalho, e refaça a conta quando o volume mudar dez vezes. A comparação com EC2 e Kubernetes está em [qual usar](/conceitos/ecs-eks-lambda-ou-ec2-qual-usar).

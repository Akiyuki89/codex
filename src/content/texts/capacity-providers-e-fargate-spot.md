> [!definicao]
>
> Um **capacity provider** (provedor de capacidade) é a resposta à pergunta "onde rodar esta tarefa?". No [Fargate](/conceitos/containers-sem-servidor-aws-fargate) há dois prontos: `FARGATE`, o normal, e `FARGATE_SPOT`, a capacidade que está **sobrando**. O segundo custa bem menos e pode ser retirado com dois minutos de aviso. A **estratégia** diz quanto vai em cada um.

> [!analogia] A lista de espera do avião
>
> A companhia vende os assentos que sobraram por uma fração do preço, com uma condição: se aparecer quem pague inteiro, você **desce**. Para visitar a tia em qualquer dia, é ótimo. Para o casamento da irmã, não. A família esperta compra **duas passagens cheias** para quem não pode faltar, e as outras na lista.

```animacao
lista-de-espera-aws
```

## Base e peso

```bash estrategia.sh
aws ecs create-cluster --cluster-name quitanda --query cluster.status --output text
aws ecs put-cluster-capacity-providers --cluster quitanda \
  --capacity-providers FARGATE FARGATE_SPOT \
  --default-capacity-provider-strategy \
    capacityProvider=FARGATE,base=2,weight=1 \
    capacityProvider=FARGATE_SPOT,weight=3 \
  --query 'cluster.defaultCapacityProviderStrategy[].[capacityProvider,base,weight]' \
  --output text
```

```text saída
ACTIVE
FARGATE	2	1
FARGATE_SPOT	None	3
```

O `None` é a base que ninguém preencheu: vale zero.

Leia assim: as **duas primeiras** são normais. Do que vier depois, **uma** normal para cada **três** Spot. A conta, com o serviço crescendo:

```py dividir.py
def dividir(total, base=2, pesos=(1, 3)):
    normal = min(total, base); spot = 0
    for _ in range(total - normal):
        # a próxima vai para quem está mais longe da sua proporção
        if (normal - base) / pesos[0] <= spot / pesos[1]: normal += 1
        else: spot += 1
    return normal, spot

for n in (2, 3, 6, 10, 18):
    a, b = dividir(n)
    print(f"{n:>2} tarefas: {a} normais, {b:>2} Spot")
```

```text Uma conta que segue a regra
 2 tarefas: 2 normais,  0 Spot
 3 tarefas: 3 normais,  0 Spot
 6 tarefas: 3 normais,  3 Spot
10 tarefas: 4 normais,  6 Spot
18 tarefas: 6 normais, 12 Spot
```

Se o Spot sumir inteiro, com dez tarefas sobram quatro. A pergunta que decide a base é: **com quantas tarefas o sistema ainda fica de pé?**

## O aviso

**Dois minutos**

```fluxo
A AWS precisa do lugar | evento no EventBridge e SIGTERM no programa
O serviço reage | tira a tarefa do balanceador e pede outra
O programa arruma | termina o pedido, devolve a mensagem à fila
stopTimeout | acabou o prazo, SIGKILL
```

O `stopTimeout` padrão é de **30 segundos**, e o máximo no Fargate é 120. Sem aumentá-lo, os dois minutos viram trinta segundos.

Um consumidor de fila que respeita o aviso:

```js consumidor.mjs
const fila = ["pedido 1", "pedido 2", "pedido 3", "pedido 4"];
let parar = false;

process.on("SIGTERM", () => {
  console.log("aviso recebido: termino este e não pego outro");
  parar = true;
});

while (fila.length && !parar) {
  const pedido = fila.shift();
  await new Promise((ok) => setTimeout(ok, 300));       // o trabalho
  console.log("pronto:", pedido);
}
console.log(parar ? `saí. Ficaram na fila: ${fila.length}` : "fila vazia");
```

```text O aviso chegando no meio do pedido 2
pronto: pedido 1
aviso recebido: termino este e não pego outro
pronto: pedido 2
saí. Ficaram na fila: 2
```

O pedido 2 terminou, e os outros ficaram para a próxima cópia. Trabalho que dura **mais** que o prazo precisa salvar o progresso pelo caminho, como mostra o [projeto de processamento no Spot](/conceitos/workers-na-aws-fargate-spot).

## Quando falta Spot

O pedido fica esperando: `Capacity is unavailable at this time. Please try again later or in a different availability zone`. O ECS tenta de novo, sem parar. Ele **não** usa o Fargate normal no lugar. É por isso que a base existe. E quem roda 100% em Spot descobre isso justo no dia em que todos querem máquina.

Aumente a chance com mais zonas. Todas as sub-redes da região servem, e não só duas.

## O que cabe em Spot

| | Spot? | Por quê |
| --- | --- | --- |
| Consumidor de fila | Sim | A mensagem volta sozinha |
| API com várias cópias e `SIGTERM` tratado | Uma parte | Base normal, resto Spot |
| Testes e homologação | Sim | Ninguém chora se reiniciar |
| Tarefa única que não pode parar | Não | |
| Banco de dados, ou algo com estado | Não | |
| Conversão de 6 horas que não salva progresso | Não | Recomeça do zero a cada aviso |

## Quanto economiza

O preço do Fargate Spot muda ao longo do tempo, e a AWS fala em até 70% de desconto. Ele não está na lista de preços fixa que usamos aqui. Consulte a página de preços do Fargate no dia. Dez tarefas de 1 vCPU e 2 GB no preço cheio, para ter a referência:

```text Dez tarefas, sem Spot
Fargate, CPU (ARM)      7.300 vCPU-hora  US$    406,61
Fargate, memória (ARM)   14.600 GB-hora  US$     89,35
------------------------------------------------------
Total do mês                             US$    495,96
```

Com quatro normais e seis Spot, **supondo** 60% de desconto, a conta seria 64% dessa.

## Mudar um serviço que já existe

Serviço criado com `--launch-type FARGATE` ignora a estratégia do cluster. Troque assim, e a mudança só vale com uma publicação nova:

```bash
aws ecs update-service --cluster quitanda --service consumidor \
  --capacity-provider-strategy \
    capacityProvider=FARGATE,base=1,weight=0 \
    capacityProvider=FARGATE_SPOT,weight=1 \
  --force-new-deployment
```

Uma estratégia não mistura tipos: ou Fargate com Fargate Spot, ou grupos de EC2, ou [Managed Instances](/conceitos/ecs-managed-instances). Passar de um tipo para outro às vezes exige criar outro serviço.

> [!nao] Zero é diferente de um
>
> Na API e na CLI, o peso padrão é **zero**, e provedor com peso zero só recebe a base. No console, o padrão é 1. Se nenhuma tarefa vai para o Spot, confira o peso.

> [!atencao] Teste a interrupção de propósito
>
> Pare uma tarefa em horário calmo, com `aws ecs stop-task`, e olhe os erros no balanceador. O caminho é o mesmo do Spot: SIGTERM, prazo e SIGKILL. Melhor descobrir em uma terça de manhã.

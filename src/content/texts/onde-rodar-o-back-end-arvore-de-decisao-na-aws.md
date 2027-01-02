> [!definicao]
>
> A AWS tem mais de dez lugares para rodar um programa. Para um back-end comum, quatro bastam para decidir: **Lambda**, **ECS Fargate**, **EKS** e **EC2**. Este artigo faz as perguntas na ordem em que elas eliminam opções.

> [!analogia] Como ir ao trabalho
>
> Quem vai uma vez por mês chama um **táxi**. Quem vai todo dia compra um **carro**. Uma empresa com trezentas pessoas contrata uma **frota** com oficina. Ninguém pergunta "qual é o melhor veículo?" sem dizer quantas viagens, com que carga e quem vai trocar o óleo.

```animacao
taxi-carro-e-frota-aws
```

## As cinco perguntas

**Responda nesta ordem**

```fluxo
Passa de 30 minutos? | se sim, a Lambda comum está fora
Precisa de conexão aberta o tempo todo? | contêiner ou máquina
Precisa de placa de vídeo, disco próprio ou sistema especial? | EC2, ou ECS sobre EC2
O uso é constante ou em rajadas? | rajada puxa para Lambda; constante, para contêiner
Quantos times, e quem cuida? | muitos times e gente de plataforma, EKS
```

Chegando ao fim com duas opções, escolha a que o time **já conhece**. A diferença de preço entre duas opções razoáveis costuma ser menor que o salário de uma semana de aprendizado.

## A árvore

```ramos
Como é o trabalho?
Roda de vez em quando, ou ninguém sabe o volume -> Lambda
API que atende o dia inteiro, em contêiner -> ECS Fargate
Trabalho pesado em lote, que pode ser interrompido -> ECS ou Batch com máquinas Spot
Doze serviços, cinco times, ferramentas do Kubernetes -> EKS
Programa antigo que grava no próprio disco -> EC2, e um plano para tirar o disco de lá
Um site pequeno, de uma pessoa só -> Lightsail
```

## Onde o preço vira

A Lambda cobra por chamada. O contêiner cobra por hora, com ou sem gente. Então existe um volume em que as duas linhas se cruzam. A conta, para uma API que leva 100 ms por chamada com 512 MB:

```py virada.py
LAMBDA_CHAMADA, LAMBDA_GBS = 0.0000002, 0.0000133334  # ARM, São Paulo
API_HTTP = 0.00000159
VCPU, GB, ALB = 0.0557, 0.00612, 0.034 + 0.011        # por hora

def lambda_mes(chamadas, segundos=0.1, gb=0.5):
    return chamadas * (LAMBDA_CHAMADA + API_HTTP + segundos * gb * LAMBDA_GBS)

def fargate_mes(copias, vcpu=0.5, gb=1):
    return 730 * (copias * (vcpu * VCPU + gb * GB) + ALB)

print(f"{'chamadas por mês':>18}{'por segundo':>13}{'Lambda':>10}{'2 cópias no Fargate':>22}")
for n in (100_000, 1_000_000, 10_000_000, 30_000_000, 100_000_000):
    print(f"{n:>18,}{n / 2_628_000:>13.1f}{lambda_mes(n):>10.2f}{fargate_mes(2):>22.2f}".replace(",", "."))
fixo = fargate_mes(2)
print(f"\nempate: {fixo / lambda_mes(1) / 1e6:.0f} milhões de chamadas por mês")
```

```text dólares por mês, preços de janeiro de 2027
  chamadas por mês  por segundo    Lambda   2 cópias no Fargate
           100.000          0.0      0.25                 82.45
         1.000.000          0.4      2.46                 82.45
        10.000.000          3.8     24.57                 82.45
        30.000.000         11.4     73.70                 82.45
       100.000.000         38.1    245.67                 82.45

empate: 34 milhões de chamadas por mês
```

Abaixo do empate, a Lambda ganha, e por muito: com cem mil chamadas ela custa centavos. Acima, o contêiner ganha. Isso supõe que as duas cópias **aguentam** o volume, e o teste de carga é que responde.

O que a conta não mostra: horas de gente. Com o Fargate, alguém escolhe o tamanho, a regra de escala e a imagem base. Com a Lambda, alguém lida com a partida fria e com as conexões do banco.

## Cada um, pelo defeito

| Opção | O que vai incomodar |
|---|---|
| Lambda | primeira chamada lenta; no máximo 30 minutos; o banco se enche de conexões |
| Fargate | paga parado; leva de trinta segundos a minutos para crescer |
| EKS | três atualizações por ano, e muita peça para entender |
| EC2 | sistema operacional para corrigir, disco que enche, máquina que morre |

Escolher é escolher **qual incômodo** você aceita.

## Misturar é normal

A quitanda usa três ao mesmo tempo: a API no Fargate, a geração de relatório da madrugada em Lambda, e o treino de previsão em máquinas Spot. Cada trabalho com o seu formato. O que não compensa é usar três para **o mesmo** formato, porque cada um pede um jeito próprio de publicar e de olhar os registros.

## Quando rever

Anote o motivo da escolha e o que a mudaria: "Lambda, porque são 200 mil chamadas por mês; rever se passar de 20 milhões". Sem essa anotação, a decisão vira costume. O formato está em [registrar a decisão](/conceitos/registrar-a-decisao-adr-na-aws).

> [!atencao] O App Runner saiu da lista
>
> Textos de 2023 indicam o App Runner para começar. Ele não aceita clientes novos desde 2026. Veja [o que mudou](/conceitos/app-runner-o-que-mudou-na-aws) antes de seguir um tutorial antigo.

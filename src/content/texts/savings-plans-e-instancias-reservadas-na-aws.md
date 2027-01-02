> [!definicao]
>
> Um **Savings Plan** é uma promessa: "vou gastar **tantos dólares por hora** em computação durante um ano". Em troca, o preço cai. A **instância reservada** é a versão mais antiga, presa a um tipo de máquina, e ainda é usada em alguns serviços.

> [!analogia] O passe mensal
>
> O ônibus custa R$ 5, e o passe do mês, R$ 180. Quem vai ao trabalho todo dia paga o passe em 36 viagens e lucra no resto. A Jandira comprou um para a sobrinha que vai **às vezes**. Deu prejuízo. O passe não quer saber se você andou: ele já foi cobrado.

```animacao
passe-mensal-aws
```

## Os tipos

| Plano | Cobre | Muda de máquina? | Desconto de até |
|---|---|---|---|
| **Compute** | EC2, Fargate e Lambda, em qualquer região | sim, tudo | 66% |
| **EC2 Instance** | uma família em uma região, como m7g em São Paulo | só o tamanho | 72% |
| **Database** | Aurora, RDS, DynamoDB, ElastiCache e outros | sim, entre eles | 35% |
| **SageMaker AI** | treino e uso de modelos | sim, dentro do SageMaker | 64% |
| **Instância reservada** | RDS, ElastiCache, OpenSearch, Redshift e EC2 | depende | varia |

"Até" é o melhor caso: três anos, pagos de uma vez. O **Database Savings Plan** existe desde o fim de 2025, só com prazo de um ano e sem entrada, e vale para as gerações mais novas de máquina.

## Preços de verdade

Uma `m7g.large` em São Paulo, por hora, nas listas públicas da AWS de janeiro de 2027:

| Como pagar | US$/hora | Desconto |
|---|---|---|
| Sob demanda | 0,1301 | |
| Compute, 1 ano, sem entrada | 0,0884 | 32% |
| EC2 Instance, 1 ano, sem entrada | 0,0806 | 38% |
| Compute, 3 anos, sem entrada | 0,0675 | 48% |
| EC2 Instance, 3 anos, sem entrada | 0,0588 | 55% |
| EC2 Instance, 3 anos, tudo à vista | 0,0512 | 61% |

No Fargate ARM, o Compute de um ano dá 21%. Na Lambda, 10%. Olhe o desconto do **seu** serviço, e não o do anúncio.

## Quanto prometer

Esta é a conta que decide o lucro. O uso da loja muda com a hora: seis máquinas de madrugada, dezesseis no pico. Cada linha simula uma promessa:

```py promessa.py
import math
DEMANDA, PLANO = 0.1301, 0.0806              # m7g.large: sob demanda e EC2 Instance, 1 ano

def maquinas(dia, hora):
    pico = 16 if dia % 7 < 5 else 12
    return round(6 + (pico - 6) * max(0, math.sin((hora - 6) / 18 * math.pi)) ** 2)

uso = [maquinas(d, h) for d in range(28) for h in range(24)]
sem_plano = sum(uso) * DEMANDA
print("promete   usa da promessa   custo em 4 semanas   economia")
for n in (0, 4, 6, 8, 10, 12, 16):
    custo = sum(n * PLANO + max(0, u - n) * DEMANDA for u in uso)
    usado = sum(min(u, n) for u in uso) / (n * len(uso)) if n else 0
    print(f"{n:3} máq.  {100 * usado:12.0f}%   US$ {custo:13.0f}   {100 * (1 - custo / sem_plano):7.1f}%")
```

```text simulação com os preços reais
promete   usa da promessa   custo em 4 semanas   economia
  0 máq.             0%   US$           815       0.0%
  4 máq.           100%   US$           682      16.3%
  6 máq.           100%   US$           615      24.5%
  8 máq.            90%   US$           622      23.7%
 10 máq.            80%   US$           654      19.7%
 12 máq.            72%   US$           707      13.2%
 16 máq.            58%   US$           867      -6.3%
```

- Prometer **seis**, o que nunca desliga, dá o melhor resultado.
- **Oito** quase empata, e um mês fraco já estraga a vantagem.
- Prometer **dezesseis**, o pico, dá **prejuízo** em relação a não ter plano.

A regra por trás: a máquina prometida compensa se for usada em mais de `plano ÷ demanda` das horas. Aqui, 0,0806 ÷ 0,1301 = **62%**. Abaixo disso, pague sob demanda.

## Como ele se aplica

Você não escolhe a máquina. A cada hora, a AWS pega o seu uso e aplica o plano **onde o desconto é maior**, até gastar a promessa. Primeiro os planos EC2 Instance, depois os Compute. O que sobrar de uso vai sob demanda. O que sobrar de **promessa** é perdido: não acumula para a hora seguinte.

Em uma organização, o plano de uma conta cobre as outras, a não ser que você desligue a partilha.

## A ordem certa

**Antes de comprar**

```fluxo
Apagar | o que ninguém usa
Diminuir | o que está grande demais
Trocar | por Graviton, se der
Esperar | um mês com o uso novo
Prometer | 70% do piso, e aumentar a cada três meses
```

Comprar antes de diminuir é assinar um ano do desperdício. Comprar em **fatias** também ajuda: quatro planos pequenos, um por trimestre, vencem em datas diferentes, e você nunca decide tudo de uma vez.

## Acompanhar

| Número | Pergunta | Saudável |
|---|---|---|
| **Utilização** | quanto da promessa foi usada? | perto de 100% |
| **Cobertura** | quanto do uso está no plano? | 60% a 80% |

Cobertura de 100% parece bonito e quase sempre esconde promessa sobrando.

O Cost Explorer recomenda um valor, olhando os últimos 7, 30 ou 60 dias. Ele não sabe que você vai desligar o sistema velho em março.

> [!atencao] Comprou errado?
>
> Um plano não se cancela. Há uma janela curta: compromisso de até US$ 100 por hora pode ser **devolvido em até 7 dias**, e só dentro do mesmo mês do calendário. Comprou no dia 30? Você tem um dia. Compre no começo do mês, confira a utilização em 48 horas e guarde o lembrete.

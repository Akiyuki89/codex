> [!definicao]
>
> [FinOps](/conceitos/finops) é o jeito de **gente** cuidar do dinheiro da nuvem: engenharia, finanças e negócio na mesma conversa. Na nuvem, quem gasta é quem digita o comando. Não há setor de compras no meio. Então a decisão de gasto precisa morar onde o comando é digitado.

> [!analogia] A reunião da mesada
>
> Na casa da Jandira, só ela via a conta de luz, e só ela apagava lâmpada. Um dia, ela colou a conta na geladeira e deu a cada um **o valor do seu quarto**. No domingo, quinze minutos de conversa: quem subiu, por quê, e o que fazemos. Ela nunca mais apagou a luz de ninguém.

```animacao
reuniao-da-mesada-aws
```

## O ciclo

**As três fases da FinOps Foundation**

```fluxo
Informar | cada um vê o seu gasto, com dono e com previsão
Otimizar | cortar desperdício, acertar tamanhos, comprar planos
Operar | virar rotina: alertas, metas, regras na publicação
```

A volta recomeça todo mês. Quem pula a primeira fase compra plano para recurso que ninguém usa.

## Quem decide o quê

| Decisão | Decide | Opina | Fica sabendo |
|---|---|---|---|
| Tamanho da máquina | time dono | plataforma | |
| Desligar o teste à noite | time dono | | plataforma |
| Comprar plano de um ano | grupo de FinOps | finanças, plataforma | todos |
| Etiquetas obrigatórias | plataforma | times | finanças |
| Aumentar o orçamento | dono do produto | time, finanças | |
| Aceitar custo maior por mais segurança | dono do produto | segurança | finanças |

A linha do plano é a única centralizada, e há motivo: o desconto se aplica à organização inteira, e a previsão é melhor quando soma todo mundo. Já o **corte** não se centraliza. Só o time sabe se aquela máquina ociosa é lixo ou é o plano de emergência.

Em empresa pequena, o "grupo de FinOps" é uma pessoa, duas horas por mês.

## Vale o tempo?

Engenheiro também custa. Divida o esforço pela economia:

```py vale.py
HORA = 40                                     # quanto custa uma hora do time, em US$ (troque pelo seu)
ideias = [("desligar o teste à noite", 6, 186), ("endpoint do S3", 2, 279), ("menos log", 8, 405),
          ("migrar tudo para ARM", 120, 210), ("reescrever em outra linguagem", 600, 320), ("apagar discos soltos", 1, 76)]
print(f"{'ideia':31}{'esforço':>9}{'economia':>12}{'  se paga em'}")
for nome, h, eco in sorted(ideias, key=lambda i: i[1] * HORA / i[2]):
    m = h * HORA / eco
    print(f"{nome:31}{h:7} h{eco:8}/mês{f'{m:.1f} meses' if m < 24 else f'{m / 12:.0f} anos':>13}")
```

```text exemplo
ideia                            esforço    economia  se paga em
endpoint do S3                       2 h     279/mês    0.3 meses
apagar discos soltos                 1 h      76/mês    0.5 meses
menos log                            8 h     405/mês    0.8 meses
desligar o teste à noite             6 h     186/mês    1.3 meses
migrar tudo para ARM               120 h     210/mês   22.9 meses
reescrever em outra linguagem      600 h     320/mês       6 anos
```

As três primeiras cabem em dois dias. A última é um projeto de tecnologia fantasiado de economia: se houver outro motivo para fazer, faça por ele.

## A reunião de trinta minutos

**Primeira terça do mês**

```fluxo
5 min Números | total, por time, custo por pedido, previsão
10 min Surpresas | os três maiores aumentos, explicados pelo dono
10 min Cortes | os três maiores desperdícios, com nome e data
5 min Decisões | plano, orçamento, exceção
```

Quem explica é o **dono**, e não quem montou o gráfico. Três itens de cada, e nunca trinta.

## Cinco números para o painel

| Número | Como ler |
|---|---|
| Custo por pedido | o principal; veja [custo por transação](/conceitos/custo-por-transacao-na-aws) |
| Dinheiro com dono | meta de 90% |
| Cobertura e utilização dos planos | 60% a 80% e perto de 100% |
| Erro da previsão | abaixo de 10% é ótimo |
| **Eficiência de custo** | calculada pela AWS |

A última existe desde novembro de 2025, no Cost Optimization Hub. Ela é `1 - economia possível ÷ gasto que dá para otimizar`. Com US$ 10 mil de sugestões em US$ 100 mil de gasto, a eficiência é 90%. Serve para acompanhar a tendência e comparar times de tamanhos diferentes.

## Pôr na rotina

- Um aviso de [anomalia](/conceitos/deteccao-de-anomalias-na-aws) cai no canal do **time dono**.
- A revisão de código mostra a mudança de custo: "esta alteração soma cerca de US$ 90 por mês".
- Todo projeto novo nasce com [estimativa](/conceitos/estimar-antes-de-construir-na-aws), etiqueta e orçamento.
- Ambiente de teste tem data de validade.

## Os três estágios

| | Engatinha | Anda | Corre |
|---|---|---|---|
| Visão | fatura mensal | por time, toda semana | por pedido, todo dia |
| Corte | susto, depois mutirão | mensal | antes de publicar |
| Planos | nenhum | um por ano | fatias trimestrais |

Não há obrigação de correr. Uma conta de US$ 300 por mês está muito bem andando.

> [!atencao] A caça às bruxas
>
> A direção manda "cortar 30% até sexta", e os times desligam a segunda zona, as cópias e o monitoramento. A conta cai. No mês seguinte, uma queda custa dez vezes a economia. Meta de corte sem meta de **disponibilidade** ao lado empurra o risco para debaixo do tapete.

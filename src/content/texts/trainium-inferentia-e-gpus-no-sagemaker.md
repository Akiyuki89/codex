> [!definicao]
>
> Treinar ou rodar modelos grandes pede **placas especiais**, que fazem milhares de contas ao mesmo tempo. Na AWS há dois caminhos: as **GPUs** da NVIDIA, que quase todo programa conhece, e os chips da própria Amazon, o **Trainium** e o **Inferentia**, que podem sair mais baratos, com trabalho de adaptação.

> [!analogia] O caminhão da mudança
>
> Para levar uma geladeira, a pergunta não é "qual o caminhão mais potente?". É "**cabe?**". Se não cabe, nada mais importa. Depois: quantas viagens, quanto custa a hora, e quem sabe dirigir. O caminhão novo da transportadora é barato, mas tem câmbio diferente, e o motorista precisa **aprender**. Parado na porta, qualquer um é caro.

```animacao
caminhao-da-mudanca-aws
```

## Primeira pergunta: cabe?

Cada número do modelo ocupa de meio byte a quatro. A conta de padaria, com 20% de folga para rodar:

```py cabe.py
placas = [("g6, L4", 22), ("g7e, RTX PRO 6000", 96), ("p5en, H200", 141), ("trn3, Trainium3", 144)]
for nome, bilhoes in (("modelo de 8 bilhões", 8), ("modelo de 70 bilhões", 70)):
    for forma, bytes_ in (("16 bits", 2), ("4 bits", .5)):
        gb = bilhoes * bytes_ * 1.2
        quantas = ", ".join(f"{p}: {-(-gb // m):.0f}" for p, m in placas)
        print(f"{nome}, {forma}: {gb:.0f} GB\n   placas -> {quantas}")
```

```text Quantas placas, só para responder
modelo de 8 bilhões, 16 bits: 19 GB
   placas -> g6, L4: 1, g7e, RTX PRO 6000: 1, p5en, H200: 1, trn3, Trainium3: 1
modelo de 8 bilhões, 4 bits: 5 GB
   placas -> g6, L4: 1, g7e, RTX PRO 6000: 1, p5en, H200: 1, trn3, Trainium3: 1
modelo de 70 bilhões, 16 bits: 168 GB
   placas -> g6, L4: 8, g7e, RTX PRO 6000: 2, p5en, H200: 2, trn3, Trainium3: 2
modelo de 70 bilhões, 4 bits: 42 GB
   placas -> g6, L4: 2, g7e, RTX PRO 6000: 1, p5en, H200: 1, trn3, Trainium3: 1
```

Duas lições. Guardar os números em **4 bits** muda de máquina, com alguma perda de qualidade. E conversa comprida ou muita gente ao mesmo tempo pede memória **a mais** que esta conta. Treinar pede ainda mais, várias vezes, porque guarda também os rascunhos do cálculo.

## As famílias

| Família | Placa, e memória de cada uma | Uso comum |
|---|---|---|
| G6, G7, G7e | L4, RTX PRO (22 a 96 GiB) | rodar modelos pequenos e médios, treino leve |
| P5, P5en | H100, H200 (80 a 141 GiB) | treinar e rodar modelos grandes |
| P6 | B200, B300 (179 a 268 GiB) | os maiores |
| Inf2 | Inferentia2 (32 GiB) | rodar, com custo baixo por pedido |
| Trn2, Trn3 | Trainium2, Trainium3 | treinar e rodar modelos grandes |

(Da lista de instâncias do EC2, em janeiro de 2027.) No SageMaker, o nome ganha `ml.` na frente, e a lista de lá é um pouco menor. **Nem toda região tem todas.** Pergunte antes de planejar:

```text Para a sua conta
aws ec2 describe-instance-type-offerings --region sa-east-1 \
  --filters 'Name=instance-type,Values=g6.*,g7*.*,p5*.*,inf2.*,trn*.*' \
  --query 'InstanceTypeOfferings[].InstanceType'
```

## Trainium e Inferentia: o que muda

O programa escrito em PyTorch não roda direto nesses chips. Ele passa por um compilador, o **Neuron SDK**, que prepara o modelo. Com modelos conhecidos, há exemplos prontos. Com camada inventada por você, prepare semanas.

```ramos
Vale adaptar?
Ainda experimentando, mudando o modelo todo dia -> GPU
Modelo conhecido, rodando o mês inteiro -> meça no Inferentia ou no Trainium
Treino grande, com equipe de engenharia -> peça cotação dos dois
Depende de biblioteca que só fala com NVIDIA -> GPU
```

## O preço por hora engana

Três opções para o mesmo treino, com preços e tempos **inventados**, para mostrar a conta:

```py vale.py
opcoes = [("placa média", 4, 30), ("placa grande", 12, 8), ("chip da AWS", 7, 12)]
adaptar = {"chip da AWS": 400}      # trabalho de adaptação, uma vez
for treinos in (1, 20, 50):
    print(f"{treinos} treino(s):", ", ".join(f"{n} {preco * horas * treinos + adaptar.get(n, 0)}" for n, preco, horas in opcoes))
```

O resultado:

```text saída
1 treino(s): placa média 120, placa grande 96, chip da AWS 484
20 treino(s): placa média 2400, placa grande 1920, chip da AWS 2080
50 treino(s): placa média 6000, placa grande 4800, chip da AWS 4600
```

A placa grande vence a média, apesar da hora mais cara. O chip da AWS é o mais barato por treino, mas em vinte treinos ainda **não pagou** a adaptação. Em cinquenta, pagou. Troque os números pelos **seus**, medidos num pedaço do treino, e pela tabela da sua região.

## A placa está trabalhando?

```text Um passo do treino, em milissegundos
lê, depois calcula:           40% da placa
lê o próximo enquanto calcula: 67%
e com leitura duas vezes mais rápida: 100%
```

Placa em 40% é dinheiro no ralo, e trocá-la por uma maior **piora**. Antes de subir de máquina, arrume a leitura dos dados: [Treinar mais rápido na GPU](/conceitos/treinar-mais-rapido-na-gpu).

## Conseguir a máquina

Placa disputada pode faltar. Três saídas: pedir aumento de **cota** com semanas de antecedência (conta nova costuma começar em zero), reservar por alguns dias com *Capacity Blocks* ou com os *training plans* do SageMaker, ou usar [Spot](/conceitos/instancias-spot-na-aws) com retomada.

E antes de tudo isso: você precisa de placa? Muito modelo de tabela treina em minutos num processador comum. E muito modelo de linguagem sai mais barato [por token](/conceitos/custos-por-token-no-bedrock) no Bedrock do que numa máquina que passa a noite parada.

Nenhuma placa foi usada neste artigo. As contas são de Python.

> [!atencao] A máquina de oito placas usando uma
>
> O programa foi feito para **uma** placa. Na máquina de oito, sete ficaram paradas, e a conta veio cheia. Nada avisa: o treino termina do mesmo jeito. Olhe o uso de **cada** placa nos primeiros cinco minutos, e só então deixe rodar a noite.

> [!definicao]
>
> A nuvem não foi inventada em um dia. Ela é a quinta resposta para a mesma pergunta: **como ter computador suficiente sem pagar por computador parado?**

> [!analogia] Da horta ao mercado
>
> O avô da Jandira plantava **tudo o que comia**. A mãe passou a dividir um terreno com vizinhos. A Jandira compra no atacado só o que vai vender amanhã. Ninguém acordou um dia e inventou o atacado: cada geração cansou de **jogar comida fora**.

```animacao
da-horta-ao-atacado-aws
```

## As cinco etapas

**Cada uma resolve a dor da anterior**

```fluxo
Servidor na sala | caro, quente, parado 90% do tempo
Espaço alugado | o prédio é de outro, a máquina é sua
Máquina fatiada | um computador vira dez
Nuvem | a fatia sai por um comando
Sem servidor | você entrega só o código
```

**1. O servidor na sala (até os anos 1990).** A empresa comprava a máquina para o dia de mais movimento do ano. Nos outros 364, ela ficava esperando. Faltou luz no bairro, a empresa parou.

**2. O espaço alugado.** Alguém construiu um prédio com gerador e internet boa e passou a alugar armários. A máquina ainda era sua, com três meses de espera para comprar outra.

**3. A virtualização (anos 2000).** Um programa chamado **hipervisor** fez um computador físico fingir ser vários. Cada um com seu sistema, sem ver os vizinhos. O desperdício caiu.

**4. A nuvem (2006).** A Amazon lançou o S3 em março e o EC2, ainda em teste, em agosto. A novidade não foi a máquina virtual. Foi **pedir por uma API e pagar por hora**.

**5. Sem servidor (2014).** Com a Lambda, a pessoa deixou de escolher máquina. Entrega uma função, e a AWS decide onde ela roda.

## O que mudou no dinheiro

| | Comprar | Alugar |
|---|---|---|
| Quando paga | antes, tudo | depois, pelo uso |
| Quem erra a conta | você, por 3 a 5 anos | ninguém: ajusta amanhã |
| Crescer | meses | minutos |
| Encolher | não dá | dá, e a conta cai |

Por isso startups gostam: começar custa quase nada. E por isso o setor financeiro estranha: a conta muda todo mês, e surgiu uma profissão para cuidar dela, o [FinOps](/conceitos/finops-na-aws).

## As etapas convivem

Nada disso substituiu o anterior de vez. Há bancos com mainframe, fábrica com servidor ao lado da máquina, jogo com servidor físico alugado e loja toda em funções. Cada um tem um motivo, e às vezes o motivo é [bom](/conceitos/quando-a-nuvem-nao-compensa-na-aws).

> [!atencao] "A Amazon vendia as sobras"
>
> A história de que a AWS nasceu para alugar computador parado fora do Natal é repetida em todo lugar, e pessoas que participaram da criação já a negaram. A ideia veio de outro incômodo: cada time da Amazon refazia a mesma infraestrutura. Eles a transformaram em peças com API, e viram que outras empresas também queriam.

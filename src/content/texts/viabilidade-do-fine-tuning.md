> [!definicao]
>
> Um projeto é **viável** quando os dados existem e podem ser usados, o treino cabe na máquina e no orçamento, e o **ganho esperado** paga a manutenção e o risco de piorar outra coisa.

> [!analogia] A reforma da cozinha
>
> Antes de quebrar a parede, você pergunta: tenho a licença do prédio? O dinheiro dá para o piso **e** para o encanamento? Onde vou cozinhar durante a obra? E no fim, a cozinha ficará melhor o bastante? Quem pula essas perguntas descobre as respostas com a parede no chão.

```animacao
reforma-da-cozinha-ml
```

## Volume e direito de uso dos dados

**Volume.** Não há número mágico. Para uma tarefa estreita, comece com algumas centenas de pares bem revisados e desenhe a [curva de aprendizado](/conceitos/curvas-de-aprendizado-e-ablacao): treine com 25%, 50% e 100% e veja se a nota ainda sobe. Se já parou de subir, mais dados iguais não ajudam.

**Direito de uso.** Para cada fonte, responda por escrito:

- [ ] De quem é o texto, e que licença ou contrato permite **treinar** com ele?
- [ ] Há dado pessoal? Com que base legal e para qual finalidade foi coletado?
- [ ] Foi gerado por outro modelo? Os termos dele permitem treinar um terceiro?
- [ ] Se alguém pedir a exclusão, você acha o exemplo e o modelo treinado com ele?

Um “não sei” aqui para o projeto até alguém responder. Veja [privacidade de dados](/conceitos/privacidade-de-dados-em-ml).

## Orçamento de memória e manutenção

A primeira conta é uma multiplicação: **parâmetros × bytes por parâmetro**.

```py
GB = 1e9
def pesos(parametros, bits): return parametros * bits / 8 / GB

for bi in (0.135, 1.7, 7):
    p = bi * 1e9
    treino = pesos(p, 32) * 4                          # pesos + gradientes + 2 estados do Adam
    print(f"{bi:>5} bi | usar em 16 bits: {pesos(p, 16):5.1f} GB | em 4 bits: {pesos(p, 4):4.1f} GB"
          f" | treinar tudo em 32 bits: {treino:6.1f} GB")
```

```text
0.135 bi | usar em 16 bits:   0.3 GB | em 4 bits:  0.1 GB | treinar tudo em 32 bits:    2.2 GB
  1.7 bi | usar em 16 bits:   3.4 GB | em 4 bits:  0.8 GB | treinar tudo em 32 bits:   27.2 GB
    7 bi | usar em 16 bits:  14.0 GB | em 4 bits:  3.5 GB | treinar tudo em 32 bits:  112.0 GB
```

O treino completo guarda, para cada peso, o próprio peso, o gradiente e dois números do otimizador Adam: quatro valores de 4 bytes. E ainda faltam as **ativações**, que dependem do tamanho do lote. As saídas para isso estão em [memória e QLoRA](/conceitos/memoria-e-qlora).

A conta do dinheiro tem uma parte única e uma que volta sempre. Os números abaixo são **inventados**; troque pelos seus:

```py
chamadas_mes = 200_000
custo_prompt_longo = 0.0040      # por chamada, com 20 exemplos no prompt
custo_ajustado = 0.0015          # por chamada, com prompt curto
treino_e_rotulos = 6_000         # uma vez
manutencao_mes = 300             # novo teste, novo treino, alguém de olho

economia = chamadas_mes * (custo_prompt_longo - custo_ajustado) - manutencao_mes
print(f"economia por mês: {economia:.0f} | meses para pagar: {treino_e_rotulos / economia:.0f}")
```

```text
economia por mês: 200 | meses para pagar: 30
```

Trinta meses é tempo demais: até lá, sairão vários modelos base novos, e cada troca pede outro treino. Com esses números, a resposta é **não**. Com dez vezes mais chamadas, a conta muda. Refaça-a.

## Ganho esperado e risco de regressão

Você espera ir de 80% para 85% de acerto. O seu teste consegue enxergar isso? Simule:

```py
import numpy as np

rng = np.random.default_rng(61)
for n in (50, 200, 1000):
    antes = rng.binomial(n, 0.80, 20_000) / n
    depois = rng.binomial(n, 0.85, 20_000) / n
    print(
        f"teste com {n:>4} casos: o modelo melhor perde ou empata em {(depois <= antes).mean():.0%} das vezes"
    )
```

```text
teste com   50 casos: o modelo melhor perde ou empata em 30% das vezes
teste com  200 casos: o modelo melhor perde ou empata em 11% das vezes
teste com 1000 casos: o modelo melhor perde ou empata em 0% das vezes
```

Com 50 casos, o modelo **realmente melhor** nem sempre parece melhor. O mesmo ruído pode fazer um modelo pior parecer bom. Aumente o teste antes de gastar com o treino.

O outro lado é a **regressão**: melhorar na sua tarefa e piorar em outra que já funcionava. Por isso, o teste precisa de duas partes: a **tarefa nova** e uma lista de coisas que **não podem piorar**. Defina o limite antes, por exemplo “nenhuma habilidade antiga cai mais de 2 pontos”.

> [!sim] Escreva a frase de decisão
>
> “Treinamos se a extração passar de 80% para 88% em 500 casos, sem queda maior que 2 pontos no resto, a um custo de até X por mês.” Quem não consegue preenchê-la ainda não está pronto para treinar.

> [!nao] Começar pelo treino porque é interessante
>
> O treino é a parte divertida e a menor do trabalho. Dados, avaliação e manutenção levam a maior parte do tempo.

> [!atencao] Guarde a comparação para o próximo modelo base
>
> Um modelo mais novo, só com prompt, pode alcançar o seu modelo ajustado. Com o teste pronto, você descobre isso em uma tarde, e às vezes a melhor manutenção é aposentar o treino.

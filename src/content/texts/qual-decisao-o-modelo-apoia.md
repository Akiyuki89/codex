> [!definicao]
>
> Um **modelo** é um programa que aprendeu com exemplos a dar um **palpite**. *Machine learning* (aprendizado de máquina) é o jeito de criar esse programa. O palpite só serve para alguma coisa quando alguém **decide** algo com ele.

> [!analogia] O guarda-chuva na porta de casa
>
> A previsão do tempo diz “70% de chance de chuva”. Sozinha, a frase não muda nada. Ela vale porque **você** está na porta, **antes** de sair, e pode **pegar o guarda-chuva**. Se a previsão chega quando você já está na rua, não serve mais. E os erros são diferentes: carregar um guarda-chuva à toa é chato, tomar chuva com o notebook na mochila é caro.

```animacao
guarda-chuva-na-porta-ml
```

## Quem usa a saída

A **saída** é o que o modelo devolve: um número, uma palavra, uma lista. Pergunte quem vai recebê-la.

| Quem recebe | O que precisa |
| --- | --- |
| Uma pessoa do atendimento | Poucos casos por vez, com o motivo ao lado |
| Outro programa | Um número num formato fixo, em poucos milissegundos |
| Uma gerente | Um resumo por semana |

Se ninguém souber responder “quem vai olhar para isto na segunda-feira?”, pare aqui. O projeto ainda não existe.

## O momento da previsão

Todo palpite acontece num **instante**. Tudo o que vem depois dele é futuro, e o modelo não pode olhar.

Imagine que você quer saber, **quando um chamado de suporte chega**, se ele é urgente:

| Informação | Já existe na chegada? |
| --- | --- |
| Texto do chamado | Sim |
| Plano do cliente | Sim |
| Quantas mensagens a conversa teve | **Não**, a conversa nem começou |
| Quanto tempo levou para resolver | **Não** |

As duas últimas vão aparecer no seu banco de dados, porque lá estão chamados **já encerrados**. Usá-las é um dos erros mais comuns da área. Ele tem nome, [vazamento de dados](/conceitos/vazamento-de-dados-em-ml), e um módulo só para ele.

## Ação possível e custo do erro

Escreva a ação em uma frase: “se o palpite for *urgente*, a pessoa atende **agora**”. Depois, liste os quatro finais possíveis:

| | Era urgente | Não era urgente |
| --- | --- | --- |
| **O modelo disse urgente** | Acerto | **Alarme falso** (*falso positivo*) |
| **O modelo disse normal** | **Urgência perdida** (*falso negativo*) | Acerto |

Agora, dê um preço a cada erro. Suponha que um alarme falso gaste 5 reais do tempo de alguém, e que uma urgência perdida custe 200 reais. Os valores são inventados. Os seus virão de uma conversa com quem cuida da operação.

```py
custo_alarme_falso = 5
custo_urgencia_perdida = 200

# modelo A quase não incomoda, mas deixa urgências passarem
custo_a = 4 * custo_alarme_falso + 6 * custo_urgencia_perdida

# modelo B incomoda bastante, e deixa passar só uma
custo_b = 60 * custo_alarme_falso + 1 * custo_urgencia_perdida

print("erros de A:", 4 + 6, "| custo:", custo_a)
print("erros de B:", 60 + 1, "| custo:", custo_b)
```

```text
erros de A: 10 | custo: 1220
erros de B: 61 | custo: 500
```

O modelo B erra **seis vezes mais** e sai mais barato. Contar erros sem olhar o preço de cada um leva à escolha errada.

O código está em Python, a linguagem mais usada na área. Se ela é nova para você, siga lendo: a ideia está no texto, e a trilha ensina o necessário a partir de [tipos e coleções](/conceitos/tipos-e-colecoes-em-python-para-ml).

> [!sim] Escreva a ficha da decisão
>
> Cinco linhas bastam: quem usa, quando a previsão sai, o que já se sabe nesse momento, qual ação ela permite e quanto custa cada tipo de erro.

> [!nao] Comece pelo algoritmo
>
> “Vamos usar uma rede neural” não é um problema. “Atender primeiro os chamados que derrubam o sistema do cliente” é.

> [!atencao] Se a ação é a mesma, não há modelo
>
> Faça o teste: imagine que o palpite é perfeito, 100% certo. O que você faria de diferente amanhã? Se a resposta for “nada”, nem o melhor modelo do mundo ajuda. Essa pergunta custa um minuto e já evitou muitos meses de trabalho.

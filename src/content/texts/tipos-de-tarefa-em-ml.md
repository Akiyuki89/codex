> [!definicao]
>
> Uma **tarefa** é o **tipo de pergunta** que o modelo responde. Descobrir a tarefa certa define que dados juntar, que modelo testar e como medir o acerto.

> [!analogia] O dia da mudança
>
> A casa nova está cheia de caixas. **Quanto** pesa esta aqui? Em **qual** cômodo vai? Quais caixas **se parecem**? Qual abrir **primeiro**? E por que aquela está fazendo barulho de vidro solto? As caixas são as mesmas. O que muda é a pergunta.

```animacao
caixas-da-mudanca-ml
```

## Regressão e classificação

As duas aprendem com exemplos que já trazem a resposta.

- **Regressão** responde **quanto**. A saída é um número: 3,5 horas, 120 reais, 42 pedidos.
- **Classificação** responde **qual**. A saída é uma categoria de uma lista fechada: urgente ou normal; dúvida, defeito ou cobrança.

O mesmo assunto aceita as duas. “Em quantas horas este chamado será resolvido?” é regressão. “Será resolvido hoje, sim ou não?” é classificação.

Na maioria das vezes, o classificador não devolve só o nome. Ele devolve uma **probabilidade**, como “0,82 de ser urgente”. Quem decide a partir de quanto agir é você.

## Agrupamento, ranking e anomalias

**Agrupamento** (*clustering*) junta itens parecidos **sem** saber o nome dos grupos. Você entrega mil clientes e recebe “estes 300 usam o sistema de um jeito, aqueles 700 de outro”. Dar nome e sentido aos grupos é trabalho seu.

**Ranking** devolve uma **ordem**. Pouco importa se a nota do primeiro é 0,9 ou 0,7: importa quem vem antes. É a tarefa de buscas e de filas de prioridade.

**Detecção de anomalias** aponta o que **foge do normal**: a API que responde em 80 milissegundos e, de repente, leva 4 segundos. Ela é útil quando há poucos exemplos do problema, ou nenhum.

```py
esperas = [80, 95, 70, 88, 4000, 91]   # milissegundos

media = sum(esperas) / len(esperas)                  # uma única resposta: quanto?
rotulos = ["lenta" if e > 500 else "ok" for e in esperas]   # qual?
ordem = sorted(esperas, reverse=True)                # em que ordem?

print("quanto:", round(media))
print("qual:  ", rotulos)
print("ordem: ", ordem)
```

```text
quanto: 737
qual:   ['ok', 'ok', 'ok', 'ok', 'lenta', 'ok']
ordem:  [4000, 95, 91, 88, 80, 70]
```

Aqui não há modelo nenhum, só contas. O objetivo é ver a **forma** de cada resposta: um número, uma categoria por item, uma lista ordenada.

## Busca, extração e geração

Estas três apareceram muito nos últimos anos, por causa dos modelos de linguagem.

| Tarefa | Entra | Sai | Cuidado |
| --- | --- | --- | --- |
| **Busca** | Uma pergunta | Documentos que **já existem** | Pode não achar o que existe |
| **Extração** | Um texto solto | Campos: nome, data, valor | O campo pode não estar no texto |
| **Geração** | Um pedido | Texto, imagem ou código **novo** | Pode inventar com muita segurança |

A diferença prática está na conferência. Na busca e na extração, dá para apontar o dedo para a origem. Na geração, a resposta é nova, e conferir dá mais trabalho.

## Como descobrir a sua

```ramos
Como é a resposta que você quer?
Um número: regressão
Um nome de uma lista fechada: classificação
Grupos que ninguém nomeou: agrupamento
Uma ordem: ranking
Um alerta raro: detecção de anomalias
Algo que já está escrito: busca ou extração
Algo que ainda não existe: geração
```

> [!nao] Forçar números onde há categorias
>
> Se você trocar “dúvida, defeito, cobrança” por 1, 2, 3 e pedir uma regressão, o modelo entenderá que cobrança é o **triplo** de dúvida. Ele pode até responder 1,5, que não significa nada.

> [!atencao] Um problema real costuma ser dois
>
> “Quais 20 chamados atender hoje?” parece ranking. Na prática, muita gente treina um **classificador** de urgência e **ordena** pela probabilidade. A tarefa do negócio e a tarefa do modelo podem ser diferentes. Escreva as duas.

> [!definicao]
>
> **Machine Learning** (aprendizado de máquina) é ensinar o computador **com exemplos**. Em vez de escrever a regra “e-mail com a palavra *prêmio* é spam”, você mostra mil e-mails já separados, e o programa descobre o padrão. Este artigo mostra **em que ordem** aprender isso.

> [!analogia] Aprender a nadar
>
> Ninguém aprende a nadar lendo a física da água. Também não se joga alguém no fundo no primeiro dia. Você entra no **raso**, bate perna segurando na borda, engole um pouco de água e volta no dia seguinte. A teoria do braço faz sentido **depois** que você já afundou algumas vezes. Aqui é igual: um experimento pequeno, um tropeço, a explicação.

```animacao
aprender-a-nadar-ml
```

## A ideia, em seis linhas

Você quer descobrir quanto custa uma corrida, sem conhecer a tabela. Só tem recibos antigos:

```py
km = [2, 5, 8, 10]
preco = [11, 20, 29, 35]

por_km = (preco[-1] - preco[0]) / (km[-1] - km[0])  # quanto sobe a cada km
fixo = preco[0] - por_km * km[0]  # o que se paga ao entrar
print(
    f"regra descoberta: {fixo:.0f} + {por_km:.0f} por km | corrida de 7 km: {fixo + por_km * 7:.0f}"
)
```

```text
regra descoberta: 5 + 3 por km | corrida de 7 km: 26
```

Ninguém contou ao programa que a bandeirada era 5. Ele **tirou dos exemplos**. O resto da trilha é o que fazer quando há milhares de exemplos, eles se contradizem e a regra não é uma linha.

## O mapa

| Etapa | O que você passa a saber | Comece em |
| --- | --- | --- |
| 1. Fundamentos e Python | Transformar uma decisão em um experimento | [Que decisão o modelo apoia?](/conceitos/qual-decisao-o-modelo-apoia) |
| 2. Matemática | O que é um vetor, uma ladeira e uma chance | [Vetores e distâncias](/conceitos/vetores-e-distancias) |
| 3. Dados | Montar a tabela sem espiar o futuro | [Grão da observação](/conceitos/grao-da-observacao) |
| 4. Modelos supervisionados | Regressão, árvores e boosting | [Baseline](/conceitos/baseline-em-ml) |
| 5. Avaliação | Saber se funcionou de verdade | [Matriz de confusão](/conceitos/matriz-de-confusao-precisao-e-recall) |
| 6. Padrões, séries e recomendação | Agrupar, prever o amanhã, sugerir | [K-means](/conceitos/k-means-e-misturas-gaussianas) |
| 7. Deep learning | Redes neurais com PyTorch | [Perceptron](/conceitos/perceptron) |
| 8. Linguagem e LLMs | Como um modelo de texto funciona por dentro | [Texto em NLP](/conceitos/texto-e-normalizacao-em-nlp) |
| 9. RAG do zero | Responder com base nos seus documentos | [O que é RAG](/conceitos/o-que-e-rag) |
| 10. RAG avançado | Medir, citar e isolar clientes | [Interpretar a pergunta](/conceitos/interpretar-a-pergunta-no-rag) |
| 11. Adaptação e agentes | Ajustar modelos e dar ferramentas a eles | [Erros de LLM](/conceitos/diagnosticar-erros-de-llm) |
| 12. Produção | Pôr no ar, vigiar e proteger | [MLflow](/conceitos/rastrear-experimentos-com-mlflow) |
| 13. Especializações | Causa, reforço, grafos e pesquisa | [Experimentos A/B](/conceitos/experimentos-ab) |

Cada etapa tem seis módulos. Cada módulo tem três artigos e uma **prática**.

## Escolha o caminho pelo objetivo

**Quero prever alguma coisa** (quem vai sair, quanto vai vender):

```fluxo
Etapa 1 inteira
Probabilidade e estatística, na etapa 2
Etapa 3 inteira e os modelos da etapa 4
Etapa 5, sem pressa
Projeto A
```

**Quero entender redes neurais e LLMs:**

```fluxo
Etapas 1 e 2 inteiras
Vazamento de dados e regressão, nas etapas 3 e 4
Etapa 7, até eficiência
Etapa 8 inteira
Ajuste de modelos, na etapa 11
Projeto B
```

**Quero um assistente que responda com os meus documentos:**

```fluxo
Etapa 1 e a álgebra linear da etapa 2
Busca por palavras e embeddings, na etapa 8
Etapa 9 inteira
Primeiro o conjunto de avaliação, depois o resto da etapa 10
Produção e segurança, na etapa 12
Projetos C e D
```

Os projetos são [A, inatividade](/conceitos/projeto-previsao-de-inatividade), [B, modelo de linguagem](/conceitos/projeto-modelo-de-linguagem-de-laboratorio), [C, copiloto](/conceitos/projeto-copiloto-de-documentacao) e [D, operação](/conceitos/projeto-operacao-na-aws-com-nestjs-e-python).

Já trabalha com backend e SQL? Vá direto ao [laboratório de classificação](/conceitos/laboratorio-de-classificacao), tropece, e use os erros para escolher o que ler primeiro.

## As cinco primeiras sessões

- [ ] **Sessão 1.** Escolha uma tarefa, a ação que ela permite e o [custo de errar](/conceitos/qual-decisao-o-modelo-apoia). [Prepare o ambiente](/conceitos/ambiente-isolado-para-ml) e rode um notebook inteiro.
- [ ] **Sessão 2.** No [laboratório da reta](/conceitos/laboratorio-da-reta-em-numpy), refaça o gradiente à mão. Mude a taxa de aprendizado e veja a perda.
- [ ] **Sessão 3.** Desenhe as janelas no tempo do [classificador](/conceitos/laboratorio-de-classificacao). Explique, em voz alta, por que há duas lacunas de 14 dias.
- [ ] **Sessão 4.** Compare a regra de recência, a logística e o boosting na validação. Escolha a métrica **antes**.
- [ ] **Sessão 5.** Numa [busca](/conceitos/pratica-quatro-buscas), leia as consultas que falharam. Acrescente duas paráfrases e um documento com [acesso revogado](/conceitos/pratica-dois-clientes-e-revogacao). Escreva a hipótese do próximo teste.

## Quando dizer “isso eu sei”

- **Um assunto:** quando você o explica com um exemplo **seu**, sem reler.
- **Uma prática:** quando você a refaz do zero e aponta pelo menos uma **limitação**.

> [!sim] Mude um número antes de seguir
>
> Em todo código da trilha, troque a semente, o tamanho ou a taxa e tente **adivinhar** o que vai acontecer. O susto é onde se aprende.

> [!nao] Espere “terminar a matemática”
>
> A etapa 2 ajuda muito e não é um portão. Volte a ela quando um modelo fizer algo que você não entende.

## Para ler junto

Dois materiais gratuitos e bons: o [Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course), do Google, para o começo, e o livro [An Introduction to Statistical Learning](https://www.statlearning.com/), para as etapas 4 a 6.

> [!atencao] O modelo é a menor parte do trabalho
>
> Quase todo iniciante corre para o algoritmo. Um modelo sofisticado com dados errados perde para um simples com dados certos, e sem uma boa avaliação você nem fica sabendo. Se só puder caprichar em duas etapas, escolha a 3 e a 5.

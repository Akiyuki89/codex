> [!definicao]
>
> As decisões que se repetem em todo projeto, em tabelas. Se um nome parecer estranho, o link leva à explicação simples.

## Antes de qualquer modelo

- [ ] Que [ação](/conceitos/qual-decisao-o-modelo-apoia) muda com a resposta, e quem a toma?
- [ ] O que é [uma linha](/conceitos/grao-da-observacao) da tabela?
- [ ] O que já se sabe no [instante da previsão](/conceitos/janela-de-observacao-e-horizonte)?
- [ ] Quanto custa cada [tipo de erro](/conceitos/limiar-e-custo-do-erro)?
- [ ] Que [regra simples](/conceitos/baseline-em-ml) o modelo precisa vencer?
- [ ] Qual é o critério para [desistir](/conceitos/quando-nao-usar-ml)?

## Que modelo tentar primeiro

| A pergunta | Régua mínima | Primeiro modelo | Se precisar de mais |
| --- | --- | --- | --- |
| **Quanto?** | Mediana ou média | [Regressão linear com Ridge](/conceitos/regularizacao-ridge-e-lasso) | [Boosting](/conceitos/gradient-boosting) |
| **Sim ou não? Qual?** | Classe mais comum e a regra do produto | [Regressão logística](/conceitos/regressao-logistica) | [Boosting](/conceitos/controlar-o-boosting), [Random Forest](/conceitos/random-forest) |
| **Quantos eventos?** | Média do período | [Poisson](/conceitos/alem-da-reta) | Boosting com perda de Poisson |
| **Quanto amanhã?** | O valor da semana passada | [Suavização exponencial](/conceitos/modelos-de-previsao-temporal) | Boosting com defasagens |
| **Quanto tempo até…?** | [Kaplan–Meier](/conceitos/analise-de-sobrevivencia) | Cox | |
| **Que grupos existem?** | Uma divisão por regra | [K-means](/conceitos/k-means-e-misturas-gaussianas) | [HDBSCAN](/conceitos/clusterizacao-hierarquica-e-dbscan) |
| **O que está estranho?** | [Mediana e MAD](/conceitos/anomalias-com-estatistica), por hora | [Isolation Forest](/conceitos/modelos-de-anomalia) | LOF |
| **O que mostrar a ela?** | Mais populares | [Itens parecidos](/conceitos/gerar-candidatos-em-recomendacao) | Fatoração, depois [ranking](/conceitos/learning-to-rank) |
| **De que fala o texto?** | Palavra-chave | [TF-IDF com logística](/conceitos/aplicacoes-de-nlp-classico) | [Encoder pequeno](/conceitos/familias-de-transformers) |
| **O que há na foto?** | Classe mais comum | [Rede pronta, só a saída treinada](/conceitos/cnn-resnet-e-vision-transformer) | Descongelar aos poucos |
| **A ação causou o efeito?** | Comparar com quem não recebeu | [Teste A/B](/conceitos/experimentos-ab) | [Métodos causais](/conceitos/metodos-causais) |

Precisam de colunas **na mesma escala**: regressão com multa, KNN, SVM, K-means, PCA e redes. **Não** precisam: árvores, florestas e boosting.

## Que métrica olhar

| Situação | Métrica | Armadilha |
| --- | --- | --- |
| Alarme falso custa caro | [Precisão](/conceitos/matriz-de-confusao-precisao-e-recall) | Sobe à toa se o modelo quase nunca avisa |
| Perder um caso custa caro | Recall | Avisar sempre dá 100% |
| Equipe atende 20 por dia | Precisão nos [20 primeiros](/conceitos/curvas-roc-e-precisao-recall) | O corte 0,5 não importa aqui |
| Positivos raros | Curva precisão–recall | A ROC parece ótima, com a lista cheia de alarme falso |
| Vai usar a chance em uma conta | Log loss, Brier e [calibração](/conceitos/calibracao-de-probabilidades) | AUC alta não garante chance honesta |
| Erro em reais ou horas | [MAE](/conceitos/metricas-de-regressao) | Esconde poucos erros enormes |
| Erro grande dói muito mais | RMSE | Um valor absurdo domina |
| Comparar produtos de tamanhos diferentes | WAPE ou MASE | MAPE explode perto de zero |
| Lista ordenada | [NDCG@K e Recall@K](/conceitos/metricas-de-busca) | Calcule por pessoa ou consulta, e só depois a média |

## As fórmulas, em palavras

| Nome | Em palavras |
| --- | --- |
| Precisão | Avisos certos ÷ todos os avisos |
| Recall | Avisos certos ÷ todos os casos reais |
| F1 | 2 × precisão × recall ÷ (precisão + recall) |
| Corte pelo custo | Custo do alarme falso ÷ (custo do alarme falso + custo do caso perdido) |
| MAE | Média do tamanho dos erros |
| RMSE | Raiz da média dos erros ao quadrado |
| WAPE | Soma do tamanho dos erros ÷ soma dos valores reais |
| R² | 1 − (erro do modelo ÷ erro de quem chuta a média), com erros ao quadrado |
| Log loss | Média de −log(chance dada ao que aconteceu) |
| Bayes, com chances | Chances de antes × quanto a pista favorece o caso |
| Erro padrão da média | Desvio padrão ÷ raiz da quantidade |
| Cosseno | Produto interno ÷ (tamanho de um × tamanho do outro) |
| Gradiente descendente | Peso novo = peso − taxa × gradiente |
| Atenção | Softmax de (perguntas × rótulos ÷ raiz de d) × conteúdos |

As mesmas contas, conferidas com a biblioteca:

```py
import numpy as np
from sklearn import metrics as m

y, aviso = np.array([1, 1, 1, 0, 0, 0, 0, 0]), np.array([1, 1, 0, 1, 1, 0, 0, 0])
certos = ((aviso == 1) & (y == 1)).sum()
p, r = certos / aviso.sum(), certos / y.sum()
print("à mão: ", p.round(3), r.round(3), (2 * p * r / (p + r)).round(3))
print("pronta:", *[round(f(y, aviso), 3) for f in (m.precision_score, m.recall_score, m.f1_score)])

real, prev = np.array([10, 20, 40, 30.0]), np.array([12, 18, 33, 31.0])
e = np.abs(real - prev)
print("MAE", e.mean(), "| RMSE", np.sqrt((e ** 2).mean()).round(2), "| WAPE", e.sum() / real.sum(),
      "| R²", round(m.r2_score(real, prev), 3))
alarme_falso, perdido = 10, 90
print("corte pelo custo:", alarme_falso / (alarme_falso + perdido))
```

```text
à mão:  0.5 0.667 0.571
pronta: 0.5 0.667 0.571
MAE 3.0 | RMSE 3.81 | WAPE 0.12 | R² 0.884
corte pelo custo: 0.1
```

## Como separar treino e teste

| Os dados | A separação |
| --- | --- |
| Linhas independentes | Sorteio [estratificado](/conceitos/treino-validacao-e-teste) |
| Várias linhas por pessoa | A pessoa **inteira** de um lado só |
| O modelo prevê o futuro | [Por data](/conceitos/validacao-temporal), com um intervalo do tamanho do horizonte |
| Poucos dados | [Validação cruzada](/conceitos/validacao-cruzada), com o preparo dentro de cada dobra |

O treino ensina, a validação escolhe, e o teste dá a nota **uma vez**.

## Sinais de vazamento

- [ ] A nota é boa demais para um problema que gente experiente acha difícil.
- [ ] Uma coluna, sozinha, quase resolve tudo.
- [ ] A nota despenca quando se separa por tempo ou por cliente.
- [ ] Ninguém sabe **quando** uma coluna é preenchida.
- [ ] Médias, escalas ou seleção de colunas foram calculadas com a tabela inteira.
- [ ] Há linhas iguais, ou quase, no treino e no teste.

Marcou um item? Pare e leia [vazamento de dados](/conceitos/vazamento-de-dados-em-ml).

## Diagnóstico rápido

| Sintoma | Provável causa | Tente |
| --- | --- | --- |
| Mal no treino e na validação | [Subajuste](/conceitos/generalizacao-e-overfitting) | Atributos melhores, modelo mais flexível |
| Ótimo no treino, mal na validação | Sobreajuste | Mais dados, mais regularização, menos profundidade |
| Bom na validação, mal no ar | Vazamento, [drift](/conceitos/drift-e-observabilidade-de-modelos) ou [cálculo diferente](/conceitos/consistencia-entre-treino-e-producao) | Compare a mesma linha nos dois lados |
| Nunca avisa nada | Classe rara com corte 0,5 | [Baixe o corte](/conceitos/classes-desbalanceadas) antes de mexer nos dados |
| Chances exageradas | Reamostragem ou peso por classe | [Recalibre](/conceitos/mudanca-de-prevalencia) |
| Muda muito com a semente | Poucos dados | Informe o [intervalo](/conceitos/incerteza-na-comparacao-de-modelos), e não só a média |

## Antes de publicar

- [ ] Vence a regra simples, nos mesmos casos, por uma margem combinada **antes**.
- [ ] Foi medido [por grupo e por fatia](/conceitos/analise-de-erros-em-ml), além da média.
- [ ] Modelo, preparo e corte viajam [no mesmo pacote](/conceitos/registro-de-modelos).
- [ ] Alguém sabe [voltar à versão anterior](/conceitos/implantar-modelos).
- [ ] A ficha diz onde ele **não** deve ser usado.

> [!sim] Escreva a métrica e a margem antes de treinar
>
> Uma linha basta: “troco se a precisão nos 20 primeiros subir 3 pontos em três meses seguidos”. Depois de ver os números, todo mundo acha um motivo.

> [!atencao] O que mais rende, em ordem
>
> Entender a pergunta, arrumar o rótulo, criar bons atributos, avaliar direito, e só então trocar de modelo. A ordem não é uma lei. Quando um projeto empacar, volte ao item anterior desta fila.

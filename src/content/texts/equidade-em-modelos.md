> [!definicao]
>
> **Equidade** em ML é perguntar se os erros do modelo caem de forma **desigual** sobre grupos de pessoas. A conta mostra a diferença. Decidir se ela é aceitável é uma escolha humana, que alguém assina.

> [!analogia] A carteira para destros
>
> A escola comprou carteiras com apoio do lado direito. No teste, 90% dos alunos acharam ótimas. Os outros 10% são **canhotos**, e escrevem torto o ano inteiro. A média está certa e não conta a história. Ninguém quis prejudicar: é que ninguém chamou um canhoto para testar. E faz falta uma caixa na secretaria para dizer “esta carteira não serve para mim”.

```animacao
carteira-para-destros-ml
```

## Representatividade e disparidade de erros

Um modelo decide quais pedidos de ajuda são urgentes. Há dois grupos, com jeitos diferentes de descrever o mesmo problema. O grupo B é 8% dos dados:

```py
import numpy as np
from sklearn.linear_model import LogisticRegression

r = np.random.default_rng(75)

def pedidos(n, parte_b):
    b = r.random(n) < parte_b
    urgente = r.random(n) < 0.3
    x = r.normal(0, 1, (n, 2))
    x[:, 0] += 2.2 * urgente * ~b
    x[:, 1] += 2.2 * urgente * b  # o sinal aparece em lugares diferentes
    return np.c_[x, b, x * b[:, None]], urgente, b

def tabela(m, X, y, b, limiar=0.5):
    p = m.predict_proba(X)[:, 1] >= limiar
    print(f"   acerto geral: {(p == y).mean():.0%}")
    for nome, g in (("A", ~b), ("B", b)):
        print(f"   grupo {nome}: acha {p[g & y].mean():.0%} dos {(g & y).sum()} urgentes")

X, y, b = pedidos(4000, 0.08)
Xt, yt, bt = pedidos(20000, 0.08)
S = slice(0, 2)  # S: sem saber o grupo
m = LogisticRegression().fit(X[:, S], y)
print("treino com 8% do grupo B")
tabela(m, Xt[:, S], yt, bt)
```

```text
treino com 8% do grupo B
   acerto geral: 86%
   grupo A: acha 76% dos 5626 urgentes
   grupo B: acha 18% dos 467 urgentes
```

O acerto geral parece bom. Para o grupo B, o modelo deixa passar a grande maioria dos urgentes. Ele aprendeu o jeito de falar da maioria.

E cuidado com o tamanho do **teste**. Em um teste comum, com 300 pessoas, quantos urgentes do grupo B existem?

```py
achados = []
for _ in range(1000):
    i = r.choice(len(yt), 300, replace=False)
    k = i[bt[i] & yt[i]]
    if len(k):
        achados.append((len(k), (m.predict(Xt[k][:, S])).mean()))
n, t = np.array(achados).T
print(
    f"urgentes do grupo B no teste: {np.median(n):.0f} | a taxa medida varia de {np.percentile(t, 5):.0%} a {np.percentile(t, 95):.0%}"
)
```

```text
urgentes do grupo B no teste: 7 | a taxa medida varia de 0% a 50%
```

Com tão poucos casos, um relatório diria que o modelo acha metade, e outro, que não acha ninguém. Monte de propósito uma amostra maior dos grupos pequenos, e mostre sempre o número de casos ao lado da taxa.

## Impacto por grupo e revisão humana

O que melhora? Duas tentativas: juntar mais dados do grupo B e, além disso, dar ao modelo a chance de tratar os dois sinais:

```py
X2, y2, b2 = pedidos(4000, 0.5)
print("treino com metade de cada grupo")
tabela(LogisticRegression().fit(X2[:, S], y2), Xt[:, S], yt, bt)
print("metade de cada, e o modelo sabe o grupo")
tabela(LogisticRegression().fit(X2, y2), Xt, yt, bt)
```

```text
treino com metade de cada grupo
   acerto geral: 81%
   grupo A: acha 58% dos 5626 urgentes
   grupo B: acha 55% dos 467 urgentes
metade de cada, e o modelo sabe o grupo
   acerto geral: 88%
   grupo A: acha 76% dos 5626 urgentes
   grupo B: acha 74% dos 467 urgentes
```

Equilibrar os dados aproximou os grupos, e cobrou do grupo A: ele perdeu bastante. O modelo não sabe de quem é o pedido e precisa de um meio-termo. Informar o grupo resolveu para os dois. Só que usar essa informação pode ser proibido, arriscado ou ofensivo, conforme o caso. A LGPD tem o princípio da **não discriminação** (art. 6º, IX), que veda o tratamento “para fins discriminatórios ilícitos ou abusivos”. Essa escolha não é só da engenharia.

E tirar a coluna do grupo não resolve sozinho: bairro, escola e horário podem entregar a mesma informação.

Traduza a taxa em **pessoas**. O que acontece com quem o modelo errou?

| Erro | Quem paga | Exemplo |
| --- | --- | --- |
| Não achar um urgente | A pessoa que esperou | Pedido de socorro no fim da fila |
| Marcar um comum como urgente | A equipe, e os outros da fila | Atraso para todos |

Quando os grupos têm proporções diferentes de casos, em geral **não dá** para igualar todas as medidas ao mesmo tempo. Escolha a que corresponde ao dano mais grave e escreva o motivo.

A **revisão humana** funciona quando a pessoa tem tempo, informação e poder de mudar a resposta. Se ela aprova 300 casos por hora, é um carimbo. Meça com que frequência a revisão **discorda** do modelo, por grupo.

## Limites declarados e canal de contestação

Diga para que o modelo serve e, principalmente, para que **não** serve. Uma ficha curta, no formato conhecido como *model card*, que viaja com ele:

```yaml
modelo: urgencia-4
serve_para: ordenar a fila de pedidos de ajuda, com revisão de uma pessoa
nao_serve_para: negar atendimento, avaliar funcionários, textos em outros idiomas
dados: pedidos de 2025, só de quem escreveu pelo site
desempenho: tabela por grupo, com número de casos
limite_conhecido: acha menos urgentes no grupo B; esses pedidos passam por leitura humana
contestacao: botão "minha situação é urgente", com resposta de uma pessoa em até 4 horas
dono: equipe de atendimento
revisar_em: 2026-09-01
```

O último passo é o caminho de volta. O art. 20 da [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) trata disso: “O titular dos dados tem direito a solicitar a revisão de decisões tomadas unicamente com base em tratamento automatizado” que afetem seus interesses. Como aplicar no seu caso é pergunta para o jurídico. A parte da engenharia é ter o necessário para responder:

- A pessoa **sabe** que houve uma decisão automática.
- O registro guarda entrada, score, versão e regra usada naquele dia.
- Alguém com poder de decidir olha o caso, com prazo.
- As contestações voltam para a equipe, contadas por grupo. São os exemplos que faltaram no treino.

> [!sim] Chame quem será afetado antes de lançar
>
> Uma conversa com poucas pessoas do grupo pequeno mostra problemas que mil linhas de métrica não mostram.

> [!nao] Reduzir tudo a “o modelo é justo”
>
> Existem várias medidas, e elas podem discordar. Diga qual você mediu, em quem, e o que ficou de fora.

> [!atencao] Sem saber o grupo, não dá para medir a diferença
>
> Muita empresa não coleta esse dado, e com razão. Uma saída é uma pesquisa à parte, voluntária e protegida, usada só para avaliar. Combine isso antes com quem cuida da privacidade.

> [!definicao]
>
> Há três lugares para mexer: no **prompt** (o que você pede), na **informação** que chega junto (RAG) e nos **pesos** do modelo (treinamento). Comece pelo primeiro que resolve o erro que você **mediu**.

> [!analogia] O novo zelador do prédio
>
> O zelador é experiente e acabou de chegar. Para ele saber como você quer o recado, um **aviso com exemplo** basta. Para saber o telefone do encanador, dê a **pasta de contatos**, que alguém mantém em dia. Para ele aprender a consertar elevador, só um **curso**. Ninguém paga um curso para ensinar um número de telefone.

```animacao
zelador-do-predio-ml
```

## Exemplos no prompt e validação

Mostrar pares de entrada e saída no próprio prompt chama-se *few-shot*. O modelo imita o padrão, sem mudar por dentro. Some a isso um **validador**: um código que confere a resposta e, se ela vier torta, pede outra vez **dizendo o que estava errado**.

```py
import json

def modelo(prompt):                                    # dublê: só acerta depois de ver o erro
    if "Erro anterior" in prompt: return '{"tema": "cobranca", "urgente": true}'
    return '{"tema": "Cobrança", "urgente": "sim"}'

def validar(texto):
    d = json.loads(texto)
    if d.get("tema") not in ("login", "cobranca", "api"): return None, "tema fora da lista"
    if not isinstance(d.get("urgente"), bool): return None, "urgente deve ser true ou false"
    return d, None

prompt = '''Responda em JSON.
"não consigo entrar" -> {"tema": "login", "urgente": false}
"a API caiu, parou tudo" -> {"tema": "api", "urgente": true}
"fui cobrado duas vezes, resolvam hoje" -> '''
for tentativa in (1, 2):
    dados, erro = validar(modelo(prompt))
    print(f"tentativa {tentativa}:", dados or f"recusada ({erro})")
    if dados: break
    prompt += f"\nErro anterior: {erro}. Corrija: "
```

```text
tentativa 1: recusada (tema fora da lista)
tentativa 2: {'tema': 'cobranca', 'urgente': True}
```

Quando basta: o erro é de formato, a tarefa cabe em poucos exemplos e a lista de respostas é fechada. O preço é que os exemplos vão em **toda** chamada e ocupam [tokens](/conceitos/custo-em-tokens).

## Recuperação com fontes atualizáveis

No [RAG](/conceitos/o-que-e-rag), o sistema busca o trecho certo e o coloca no prompt. Os pesos não mudam. A vantagem aparece no dia em que o fato muda:

```py
documentos = {"preco-pro": "O plano Pro custa R$ 79 por mês. (versão de março)"}

def responder(pergunta):                               # dublê: repete o trecho que recebeu
    return documentos["preco-pro"]

print("antes: ", responder("Quanto custa o Pro?"))
documentos["preco-pro"] = "O plano Pro custa R$ 89 por mês. (versão de julho)"
print("depois:", responder("Quanto custa o Pro?"))
```

```text
antes:  O plano Pro custa R$ 79 por mês. (versão de março)
depois: O plano Pro custa R$ 89 por mês. (versão de julho)
```

Uma linha trocada, e todas as respostas mudam. Dá também para **citar a fonte** e **apagar** um documento. Com o fato gravado nos pesos, nada disso é direto: seria preciso treinar de novo, e não há garantia de que o valor antigo sumiu.

## Ajuste supervisionado e pré-treino continuado

Aqui, os pesos mudam. São dois treinos diferentes:

| | Ajuste supervisionado (*SFT*) | Pré-treino continuado |
| --- | --- | --- |
| Exemplo | Pergunta **e** a resposta desejada | Texto corrido da área |
| Ensina | **Como responder** | **A língua** da área |
| Serve para | Formato rígido, estilo, tarefa repetida | Jargão médico, jurídico, um idioma raro |
| Volume típico | Centenas a milhares de pares | Muito texto, de milhões de palavras para cima |

O segundo cabe em um modelo de brinquedo, que só conta qual letra vem depois de qual. Primeiro ele lê frases do dia a dia. Depois, **continua lendo**, agora laudos. A **surpresa** é a perda do modelo: quanto menor, mais natural ele acha o texto.

```py
import numpy as np

letras = "abcdefghijklmnopqrstuvwxyzáãâçéêíóôõú "
geral = "o menino foi ao mercado comprar pão e leite para a avó e voltou para casa cedo " * 5
laudo = "nódulo hipoecoico no lobo direito da tireoide sem calcificações e sem linfonodos " * 5
teste_laudo = "tireoide sem nódulos no lobo direito"
teste_geral = "a avó foi comprar leite no mercado"

contas = np.full((len(letras), len(letras)), 0.1)  # quantas vezes b veio depois de a

def ler(texto):
    for a, b in zip(texto, texto[1:]):
        contas[letras.index(a), letras.index(b)] += 1

def surpresa(texto):
    p = contas / contas.sum(1, keepdims=True)
    return -np.mean(
        [np.log(p[letras.index(a), letras.index(b)]) for a, b in zip(texto, texto[1:])]
    )

for etapa, texto in (("pré-treino", geral), ("continuado", laudo)):
    ler(texto)
    print(
        f"{etapa}: surpresa no laudo {surpresa(teste_laudo):.2f} | no dia a dia {surpresa(teste_geral):.2f}"
    )
```

```text
pré-treino: surpresa no laudo 4.36 | no dia a dia 1.63
continuado: surpresa no laudo 1.74 | no dia a dia 1.78
```

O laudo ficou muito mais natural para o modelo, e o texto do dia a dia ficou **um pouco pior**. Essa troca é o [esquecimento](/conceitos/avaliar-um-fine-tuning), que também aparece em modelos grandes.

## Qual escolher

| O teste mostrou que… | Comece por |
| --- | --- |
| Um exemplo no prompt resolve | Prompt com validação |
| O fato colado no prompt resolve | RAG |
| A conta pronta resolve | [Ferramenta](/conceitos/chamada-de-ferramentas-e-mcp) |
| Exemplos ajudam, e o prompt já não cabe ou custa caro | Ajuste supervisionado |
| O modelo tropeça no vocabulário da área inteira | Pré-treino continuado, depois ajuste |

As opções **se somam**. É comum ajustar o modelo para o formato e usar RAG para os fatos.

> [!sim] Suba um degrau por vez
>
> Meça com o prompt. Se faltar, some o RAG. Só então pense em treinar, com o erro que restou como justificativa.

> [!nao] Treinar para o modelo “saber” a tabela de preços
>
> O preço muda na semana seguinte, e o modelo continua seguro do valor velho. Fato que muda mora em documento ou em banco de dados.

> [!atencao] Treinar também exige prompt bom
>
> Os exemplos do ajuste são escritos por você, com um prompt. Se a instrução é confusa, os exemplos saem confusos, e o modelo aprende a confusão. O trabalho no prompt não se perde quando você decide treinar.

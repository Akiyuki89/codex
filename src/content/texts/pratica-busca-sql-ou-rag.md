> [!definicao]
>
> Nesta prática, você desenha os fluxos de **escrita** e de **leitura** e decide o caminho de **20 perguntas**: busca direta, SQL, RAG ou **informação insuficiente**.

> [!analogia] Os guichês da rodoviária
>
> Quem quer passagem vai a um guichê. Quem perdeu a mala, a outro. Quem quer saber como chegar à praia com criança e cachorro precisa do balcão de informações. E quem pergunta pelo trem que nunca existiu precisa ouvir “aqui não passa trem”. Mandar todo mundo para a mesma fila deixa a fila enorme e a resposta ruim.

```animacao
guiches-da-rodoviaria-ml
```

## O desafio

O sistema é o **Fichário**, um programa fictício para lojas de cartas colecionáveis. Ele tem uma **central de ajuda** (textos) e um **banco de dados** (vendas, estoque, clientes). Desenhe os dois fluxos e classifique as perguntas.

## Os dois fluxos

**Escrita, quando um documento muda**

```fluxo
Texto da central de ajuda
Extrair e limpar
Cortar em trechos
Vetorizar
Gravar com versão e permissão
```

**Leitura, a cada pergunta**

```fluxo
Pergunta e identidade de quem pergunta
Escolher o caminho
Buscar só no que a pessoa pode ler
Montar o contexto
Gerar com citações, ou dizer que não achou
```

O encontro dos dois é o **índice**. A escrita pode levar minutos. A leitura precisa caber em poucos segundos.

## As 20 perguntas

Resolva no papel antes de olhar a segunda coluna. Para cada uma, pergunte: quer **localizar**, **contar** ou **entender**? E a resposta **existe** em algum lugar?

```py caminhos.py
gabarito = [
    ("abrir o manual da impressora", "busca"),
    ("onde está o contrato de tratamento de dados", "busca"),
    ("link da página de status", "busca"),
    ("me mostra a política de reembolso", "busca"),
    ("quantas vendas fizemos ontem", "sql"),
    ("qual o total de reembolsos em novembro", "sql"),
    ("média de preço das cartas raras", "sql"),
    ("quais 10 clientes compraram mais", "sql"),
    ("quantos dias tenho para pedir reembolso", "rag"),
    ("o que muda do plano Sabiá para o Curió", "rag"),
    ("posso trocar uma carta sem o recibo", "rag"),
    ("por que apareceu o erro E-417", "rag"),
    ("como vendo quando a internet cai", "rag"),
    ("o que acontece se eu atrasar o boleto", "rag"),
    ("quem pode dar desconto maior que 5%", "rag"),
    ("como funciona a reserva de cartas", "rag"),
    ("a loja vizinha vende mais que a minha", "insuficiente"),
    ("quanto essa carta vai valer em 2030", "insuficiente"),
    ("vocês vão lançar aplicativo para relógio", "insuficiente"),
    ("qual o telefone pessoal do suporte", "insuficiente"),
]
from collections import Counter
print(len(gabarito), dict(Counter(c for _, c in gabarito)))
```

```text
20 {'busca': 4, 'sql': 4, 'rag': 8, 'insuficiente': 4}
```

## Uma regra simples consegue?

Vamos testar um classificador de palavras. Ele é o **baseline**: o mínimo que uma solução mais cara precisaria vencer.

```py caminhos.py
def caminho(pergunta):
    p = pergunta.lower()
    if any(s in p for s in ("abrir", "onde está", "link", "me mostra")):
        return "busca"
    if any(s in p for s in ("quantas", "quantos", "total", "média", "quais 10")):
        return "sql"
    return "rag"

acertos = 0
for pergunta, certo in gabarito:
    dado = caminho(pergunta)
    acertos += dado == certo
    if dado != certo:
        print(f"disse {dado:<5} era {certo:<13} {pergunta}")
print(f"{acertos} de {len(gabarito)}")
```

```text
disse sql   era rag           quantos dias tenho para pedir reembolso
disse rag   era insuficiente  a loja vizinha vende mais que a minha
disse rag   era insuficiente  quanto essa carta vai valer em 2030
disse rag   era insuficiente  vocês vão lançar aplicativo para relógio
disse rag   era insuficiente  qual o telefone pessoal do suporte
15 de 20
```

## O que concluir

- “**Quantos** dias tenho para pedir reembolso” parece conta e é leitura: o número está escrito num texto. “Qual o **total** de reembolsos” é conta de verdade. A palavra engana, e o que decide é **onde a resposta mora**.
- A regra errou **todas** as insuficientes. Faz sentido: nada na frase diz que a resposta não existe. Isso só aparece **depois** de procurar.
- Oito das 20 perguntas dispensam o modelo de linguagem. Montar RAG para todas seria pagar mais para errar mais.

## Limitação

As perguntas e a regra foram escritas pela mesma pessoa, que já sabia as respostas. O acerto está **inflado**, e 20 casos são poucos. Com perguntas reais, de gente apressada e com erros de digitação, espere menos.

## Vá além

1. Peça a outra pessoa que classifique as mesmas 20 sem ver o gabarito. Onde vocês discordarem, a definição das classes está frouxa.
2. Crie uma classe “precisa dos dois”: “estou no prazo de reembolso da compra de ontem?” usa o banco **e** a política.
3. Troque a regra pelo [roteador com parâmetros permitidos](/conceitos/roteamento-de-consultas-no-rag) e compare os erros.

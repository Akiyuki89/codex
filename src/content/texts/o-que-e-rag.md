> [!definicao]
>
> **RAG** (*Retrieval-Augmented Generation*, geração apoiada em busca) é um jeito de responder perguntas em duas etapas: primeiro o programa **busca** trechos nos seus documentos, depois um modelo de linguagem **escreve** a resposta usando esses trechos.

> [!analogia] A prova com consulta
>
> Na prova sem consulta, você responde com o que lembra, e às vezes inventa para não deixar em branco. Na **prova com consulta**, você abre o caderno, acha a página certa e escreve com as suas palavras. O caderno não responde sozinho, e você não precisa decorar tudo. Só que, se abrir a **página errada**, a resposta sai errada e com letra bonita.

```animacao
prova-com-consulta-ml
```

## Por que não perguntar direto ao modelo

Um modelo de linguagem aprendeu com textos públicos, até certa data. Ele não leu a política de troca da sua loja nem o contrato assinado ontem. Se você perguntar mesmo assim, ele pode [completar com algo plausível e falso](/conceitos/prompts-para-llms).

O RAG entrega a página certa junto com a pergunta. O modelo continua o mesmo: o que muda é o que ele **lê** antes de responder. Trocou a política? Troque o documento. Ninguém precisa treinar nada.

Antes de montar um RAG, porém, veja se a pergunta precisa de um. Há três caminhos.

## Busca direta: “onde está?”

Às vezes a pessoa quer **o documento**, e não um resumo dele. “Cadê o manual da impressora?” se resolve com um link. Vamos usar um acervo de três textos, de um sistema fictício para lojas de cartas:

```py caminhos.py
documentos = {
    "manual-da-impressora": "A impressora aceita etiquetas de 40 por 25 milímetros.",
    "politica-de-troca": "A troca pode ser feita em até 7 dias, com o recibo.",
    "politica-de-reembolso": "O reembolso é pedido em até 30 dias depois da cobrança.",
}

def buscar(pergunta, quantos=1):
    palavras = {p.strip("?.,").lower() for p in pergunta.split() if len(p) > 3}
    def nota(item):
        nome, texto = item
        alvo = (nome.replace("-", " ") + " " + texto).lower()
        return sum(p in alvo for p in palavras)       # quantas palavras aparecem
    ordem = sorted(documentos.items(), key=nota, reverse=True)
    return [nome for nome, _ in ordem[:quantos]]

print(buscar("cadê o manual da impressora?"))
```

```text
['manual-da-impressora']
```

Barato, rápido e sem risco de invenção: o que volta **existe**.

## SQL: “quanto deu?”

Uma agregação é uma conta sobre muitas linhas: soma, média, contagem. Ela pede exatidão, e o banco de dados faz isso melhor que qualquer texto.

```py caminhos.py
import sqlite3

banco = sqlite3.connect(":memory:")
banco.execute("CREATE TABLE vendas (loja TEXT, mes TEXT, valor REAL)")
banco.executemany("INSERT INTO vendas VALUES (?, ?, ?)", [
    ("centro", "2026-10", 120.0), ("centro", "2026-11", 80.5),
    ("centro", "2026-11", 45.0), ("praia", "2026-11", 300.0),
])
total = banco.execute(
    "SELECT SUM(valor) FROM vendas WHERE loja = ? AND mes = ?", ("centro", "2026-11")
).fetchone()[0]
print("novembro, loja centro:", total)
```

```text
novembro, loja centro: 125.5
```

Um RAG buscaria “trechos parecidos com vendas de novembro” e somaria o que viesse. Se faltasse uma linha entre mil, ninguém perceberia.

## RAG: “me explique, juntando as partes”

Sobra a pergunta cuja resposta está **em texto**, às vezes em mais de um lugar, e que a pessoa quer pronta:

```py caminhos.py
pergunta = "Qual a diferença de prazo entre troca e reembolso?"
achados = buscar(pergunta, quantos=2)

pedido = "Responda só com os trechos. Cite o nome entre colchetes.\n"
for nome in achados:
    pedido += f"[{nome}] {documentos[nome]}\n"
pedido += "Pergunta: " + pergunta
print(pedido)
```

```text
Responda só com os trechos. Cite o nome entre colchetes.
[politica-de-troca] A troca pode ser feita em até 7 dias, com o recibo.
[politica-de-reembolso] O reembolso é pedido em até 30 dias depois da cobrança.
Pergunta: Qual a diferença de prazo entre troca e reembolso?
```

Esse texto é o que o modelo recebe. Aqui paramos antes da geração, porque nenhum serviço externo é chamado nesta trilha. O ponto está à vista: com esses dois trechos na mão, qualquer bom leitor responde “7 dias para troca, 30 para reembolso” e **mostra de onde tirou**.

## Como escolher

| A pessoa quer | Caminho | Exemplo |
| --- | --- | --- |
| **Localizar** uma fonte | Busca direta | “Cadê o contrato de 2025?” |
| Uma **conta exata** | SQL | “Quantas vendas em novembro?” |
| Uma **síntese** de textos | RAG | “O que muda do plano básico para o completo?” |
| Algo que não está em lugar nenhum | Dizer que não sabe | “A loja vai abrir filial?” |

> [!sim] Comece pela busca
>
> Monte só a etapa de buscar e olhe os trechos que voltam. Se eles não respondem à pergunta, nenhum modelo vai salvar a resposta.

> [!nao] RAG para tudo
>
> Pôr um modelo de linguagem no meio de “quantos pedidos hoje?” troca uma consulta exata por um palpite mais lento e mais caro.

> [!atencao] RAG não impede invenção
>
> Ele **reduz** a chance e dá um jeito de conferir. O modelo ainda pode ler errado, misturar trechos ou responder sem apoio. Por isso, boa parte destes módulos trata de [citar](/conceitos/citacoes-e-fundamentacao), [recusar](/conceitos/abstencao-no-rag) e [medir](/conceitos/metricas-de-busca).

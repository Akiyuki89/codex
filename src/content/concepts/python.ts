import type { ConceptMap } from "../types";

export const python = {
  "sintaxe-do-python": {
    slug: "sintaxe-do-python",
    title: "Sintaxe do Python",
    domain: "variantes-do-programador",
    track: "python",
    aliases: ["Indentação", "f-string", "def"],
    keywords: ["função", "variável", "print", "for", "if", "começar"],
    summary: "Blocos definidos pela indentação, variáveis sem declaração e funções com `def`.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "programa.py", detail: "O código que você escreve." },
        { title: "Interpretador", detail: "Lê e executa o arquivo." },
        { title: "Resultado", detail: "Aparece no terminal." },
      ],
    },
    visualCaption: "Não há uma etapa separada de compilação para você executar.",
    whatItIs: ["Python é uma linguagem de uso geral, com tipos verificados durante a execução. O recuo das linhas faz parte da sintaxe: ele mostra o que está dentro de um `if`, de um laço ou de uma função."],
    problem: ["Automatizar uma tarefa pequena não deveria exigir muito código de preparação. Em Python, um arquivo de poucas linhas já é um programa completo."],
    howItWorks: [
      "Dois-pontos abrem um bloco, e a indentação o delimita. O padrão são quatro espaços.",
      "`def` cria uma função, e os parâmetros podem ter um valor padrão.",
      "`for item in lista` percorre os itens diretamente.",
      "Uma f-string, como `f\"{nome}\"`, insere valores em um texto.",
    ],
    whenToUse: ["Automação, análise de dados e inteligência artificial.", "Servidores web e scripts de apoio."],
    limitations: ["Cálculos longos em Python puro são mais lentos do que em C++. Bibliotecas como NumPy fazem essa parte em código compilado.", "Erros de tipo só aparecem quando a linha é executada, a menos que você use anotações e um verificador."],
    example: {
      intro: "Aplique o desconto só nos itens a partir de R$ 10.",
      samples: [{ language: "Python", code: `def com_desconto(preco, percentual=10):
    return preco * (1 - percentual / 100)


itens = [("Caderno", 20), ("Caneta", 3)]

for nome, preco in itens:
    if preco >= 10:
        print(f"{nome}: R$ {com_desconto(preco):.2f}")
    else:
        print(f"{nome}: sem desconto")` }],
      result: "Caderno: R$ 18.00\nCaneta: sem desconto",
      explanation: "O laço separa cada par em `nome` e `preco`. O trecho `:.2f` mostra duas casas decimais.",
    },
    commonMistake: {
      title: "Usar uma lista como valor padrão",
      description: "O valor padrão é criado uma única vez, e a lista é compartilhada entre as chamadas. Use `None` e crie a lista dentro da função.",
      sample: { language: "Python", code: `def adicionar(item, lista=None):
    if lista is None:
        lista = []
    lista.append(item)
    return lista` },
    },
    related: ["listas-e-dicionarios", "funcoes", "condicionais"],
  },
  "listas-e-dicionarios": {
    slug: "listas-e-dicionarios",
    title: "Listas e dicionários",
    domain: "variantes-do-programador",
    track: "python",
    aliases: ["Dicionário", "List comprehension", "dict"],
    keywords: ["coleção", "chave", "tupla", "conjunto", "filtrar", "agrupar"],
    summary: "A lista guarda itens em ordem. O dicionário encontra um valor pela chave.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Lista", items: ["`[50, 30, 70]`", "Acesso pela posição"] },
        { title: "Dicionário", items: ["`{\"Ana\": 120}`", "Acesso pela chave"] },
        { title: "Conjunto", items: ["`{\"Ana\", \"Rui\"}`", "Sem repetições"] },
      ],
    },
    visualCaption: "Nas três, os itens podem ser percorridos com for.",
    whatItIs: ["São as coleções mais usadas do Python. Uma compreensão de lista (list comprehension) cria uma lista nova a partir de outra coleção, em uma única expressão."],
    problem: ["Procurar um cliente em uma lista exige percorrê-la. No dicionário, a busca pela chave leva, em média, o mesmo tempo com dez ou com um milhão de itens."],
    howItWorks: [
      "A primeira posição da lista é 0, e -1 indica a última.",
      "`dicionario[chave]` dá erro se a chave não existir. `get` devolve um valor padrão.",
      "`[x * 2 for x in lista if x > 0]` filtra e transforma.",
      "Um dicionário mantém a ordem em que as chaves foram inseridas.",
    ],
    whenToUse: ["Lista: itens em sequência, com repetições permitidas.", "Dicionário: contar, agrupar e localizar por um identificador."],
    limitations: ["Chaves precisam ter um valor imutável, como texto, número ou tupla de valores imutáveis.", "Compreensões com várias condições ficam difíceis de ler. Nesse caso, use um laço comum."],
    example: {
      intro: "Some os pedidos por cliente e separe os maiores.",
      samples: [{ language: "Python", code: `pedidos = [
    {"cliente": "Ana", "total": 50},
    {"cliente": "Rui", "total": 30},
    {"cliente": "Ana", "total": 70},
]

totais = {}
for pedido in pedidos:
    cliente = pedido["cliente"]
    totais[cliente] = totais.get(cliente, 0) + pedido["total"]

grandes = [p["total"] for p in pedidos if p["total"] >= 50]

print(totais)
print(grandes)` }],
      result: "{'Ana': 120, 'Rui': 30}\n[50, 70]",
      explanation: "`get(cliente, 0)` devolve 0 na primeira vez que o cliente aparece, e a soma funciona sem um `if`.",
    },
    commonMistake: {
      title: "Achar que `b = a` copia a lista",
      description: "Os dois nomes passam a indicar a mesma lista, e uma alteração aparece em ambos. Use `a.copy()` para criar outra. Listas internas continuam compartilhadas.",
      sample: { language: "Python", code: `a = [1, 2]
b = a.copy()
b.append(3)
print(a)  # [1, 2]` },
    },
    related: ["sintaxe-do-python", "geradores-em-python", "arrays-e-objetos"],
  },
  "geradores-em-python": {
    slug: "geradores-em-python",
    title: "Geradores em Python",
    domain: "variantes-do-programador",
    track: "python",
    aliases: ["yield", "Generator", "Avaliação preguiçosa"],
    keywords: ["memória", "iterador", "sequência", "sob demanda", "arquivo grande"],
    summary: "Funções que entregam um valor por vez, só quando alguém pede.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Lista", items: ["Todos os valores prontos", "Ocupa memória por todos"] },
        { title: "Gerador", items: ["Um valor por vez", "Guarda só o ponto em que parou"] },
      ],
    },
    visualCaption: "O gerador pode até representar uma sequência sem fim.",
    whatItIs: ["Um gerador é criado por uma função com `yield`. A cada pedido, ela continua de onde parou, entrega o próximo valor e faz uma pausa."],
    problem: ["Carregar um arquivo de vários gigabytes em uma lista pode esgotar a memória. O gerador permite processar uma linha por vez com o mesmo laço `for`."],
    howItWorks: [
      "Chamar a função devolve o gerador, mas ainda não executa o corpo.",
      "O `for` pede o próximo valor, e o código roda até o `yield`.",
      "As variáveis locais ficam guardadas durante a pausa.",
      "Quando a função termina, o laço também termina.",
    ],
    whenToUse: ["Arquivos grandes e resultados divididos em páginas.", "Etapas encadeadas de processamento de dados."],
    limitations: ["Um gerador só pode ser percorrido uma vez.", "Não tem tamanho nem acesso por posição. Se precisar disso, use uma lista."],
    example: {
      intro: "Procure o primeiro número cujo quadrado passa de 5 em uma sequência sem fim.",
      samples: [{ language: "Python", code: `def numeros():
    n = 1
    while True:
        print("gerando", n)
        yield n
        n += 1


for n in numeros():
    if n * n > 5:
        print("achei", n)
        break` }],
      result: "gerando 1\ngerando 2\ngerando 3\nachei 3",
      explanation: "O `while True` não trava o programa: o gerador só avança quando o laço pede, e o `break` encerra os pedidos.",
    },
    commonMistake: {
      title: "Percorrer o mesmo gerador duas vezes",
      description: "Na segunda vez ele já está esgotado e não entrega nada, sem dar erro. Crie outro gerador ou guarde os valores em uma lista.",
      sample: { language: "Python", code: `quadrados = (n * n for n in range(4))
print(sum(quadrados))  # 14
print(sum(quadrados))  # 0` },
    },
    related: ["listas-e-dicionarios", "lacos-de-repeticao", "programacao-funcional"],
  },
} satisfies ConceptMap;

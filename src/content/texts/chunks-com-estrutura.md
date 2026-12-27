> [!definicao]
>
> **Estrutura** é tudo o que está em volta do texto e ajuda a entendê-lo: título do documento, seção, cabeçalho da tabela, nome da função. Um bom corte **leva um pouco disso** para dentro do pedaço.

> [!analogia] O molho de chaves sem etiqueta
>
> Na gaveta há vinte chaves. Uma delas tem um papelzinho: “porta 2”. Porta 2 **de onde**? Da casa, da loja, da praia? Quem escreveu sabia. Bastava ter escrito “**casa da praia, porta 2**”, e qualquer pessoa da família abriria a porta certa.

```animacao
molho-de-chaves-ml
```

## Título e caminho da seção

Veja duas frases de um manual: “O prazo é de 30 dias.” e “O prazo é de 7 dias.” Prazo de quê? Estava no título. Vamos medir o estrago com um modelo de embedding, o `Codificador` de [`vetores.py`](/conceitos/codificar-textos-em-lote):

```py estrutura.py
from vetores import Codificador
codificar = Codificador("e5")

pedacos = [("Reembolso > Prazo", "O prazo é de 30 dias."),
           ("Troca > Prazo", "O prazo é de 7 dias."),
           ("Convites > Prazo", "O prazo é de 2 dias.")]
pergunta = codificar(["quantos dias tenho para pedir meu dinheiro de volta?"], pergunta=True)[0]

soltos = codificar([t for _, t in pedacos]) @ pergunta
com_caminho = codificar([f"{c}\n{t}" for c, t in pedacos]) @ pergunta
for (c, _), a, b in zip(pedacos, soltos, com_caminho):
    print(f"{c:<18} solto {a:.3f}   com caminho {b:.3f}")
```

```text
Reembolso > Prazo  solto 0.837   com caminho 0.854
Troca > Prazo      solto 0.842   com caminho 0.842
Convites > Prazo   solto 0.836   com caminho 0.852
```

Soltos, os três são quase iguais, e quem ganha é a **troca**, a resposta errada. Com o caminho na frente, o reembolso assume a ponta. A folga continua pequena: o caminho ajuda, e não faz milagre. O preço foi meia dúzia de tokens por pedaço.

O caminho entra no texto **vetorizado**. No texto mostrado como citação, exiba o original.

## Trecho filho e documento pai

Pedaço pequeno é bom de **achar**: fala de uma coisa só. Pedaço grande é bom de **ler**: traz a exceção que estava na linha de baixo. Dá para ter os dois. Busca-se o **filho** e entrega-se o **pai**.

```py estrutura.py
pais = {
    "troca": "A troca vale por 7 dias. O recibo é obrigatório. "
             "Cartas autografadas não têm troca.",
    "frete": "O frete sai pelo peso. Acima de 100 reais, a loja paga. "
             "Entregas na serra levam um dia a mais.",
}
filhos = [(pai, f.strip(" .") + ".") for pai, t in pais.items() for f in t.split(". ")]
v = codificar([f for _, f in filhos])
q = codificar(["até quando posso trocar uma carta?"], pergunta=True)[0]
pai, filho = filhos[int((v @ q).argmax())]
print("achou pelo filho:", filho)
print("entregou o pai:")
for frase in pais[pai].split(". "): print("   ", frase)
```

```text
achou pelo filho: Cartas autografadas não têm troca.
entregou o pai:
    A troca vale por 7 dias
    O recibo é obrigatório
    Cartas autografadas não têm troca.
```

Repare: o filho achado **nem é** o que traz o prazo. A busca acertou o assunto e errou a frase. Como o pai veio inteiro, a resposta “7 dias” está lá, junto com a exceção da carta autografada. A versão completa está em [RAG hierárquico](/conceitos/rag-hierarquico).

## Tabelas com cabeçalho

Uma tabela de 300 linhas não cabe num pedaço. Ao cortá-la, **repita o cabeçalho** em cada parte. Sem ele, “Curió | 3 | 10” é um enigma.

```py estrutura.py
tabela = """| Plano | Lojas | Usuários |
| Sabiá | 1 | 2 |
| Curió | 3 | 10 |
| Harpia | sem limite | sem limite |"""

def cortar_tabela(texto, titulo, linhas=2):
    cab, *corpo = texto.splitlines()
    return [f"{titulo}\n{cab}\n" + "\n".join(corpo[i:i + linhas])
            for i in range(0, len(corpo), linhas)]

for parte in cortar_tabela(tabela, "Planos e limites"): print(parte, end="\n---\n")
```

```text
Planos e limites
| Plano | Lojas | Usuários |
| Sabiá | 1 | 2 |
| Curió | 3 | 10 |
---
Planos e limites
| Plano | Lojas | Usuários |
| Harpia | sem limite | sem limite |
---
```

## Funções completas

Código cortado no meio não roda nem se explica. O módulo `ast`, do próprio Python, sabe onde cada função começa e acaba:

```py estrutura.py
import ast
fonte = '''TAXA = 0.03

def comissao(valor):
    """Comissão do vendedor sobre a venda."""
    if valor <= 0:
        return 0
    return round(valor * TAXA, 2)

class Caixa:
    def fechar(self, contado, esperado):
        """Compara o dinheiro contado com o esperado."""
        return contado - esperado
'''
def funcoes(no, dono=""):
    for f in getattr(no, "body", []):
        if isinstance(f, ast.FunctionDef):
            yield dono + f.name, f.lineno, f.end_lineno, ast.get_docstring(f)
        elif isinstance(f, ast.ClassDef): yield from funcoes(f, f.name + ".")

for nome, a, b, doc in funcoes(ast.parse(fonte)):
    print(f"{nome} (linhas {a}-{b}): {doc}")
```

```text
comissao (linhas 3-7): Comissão do vendedor sobre a venda.
Caixa.fechar (linhas 10-12): Compara o dinheiro contado com o esperado.
```

`Caixa.fechar` carrega o nome da classe, que faz o papel do título da seção. Para outras linguagens, existem leitores de sintaxe como o Tree-sitter.

> [!nao] Prefixo que engole o texto
>
> Um caminho com seis níveis na frente de uma frase curta domina o vetor. Todos os pedaços do capítulo ficam parecidos. Dois ou três níveis bastam.

> [!atencao] O pai também tem limite
>
> Se cinco filhos do mesmo pai forem achados, entregue o pai **uma vez**. E, se o pai tiver dez páginas, a estratégia virou “mandar o documento inteiro”. Defina um tamanho máximo para ele.

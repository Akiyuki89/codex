> [!definicao]
>
> O **Amazon Textract** lê imagens e PDFs. Além do texto solto, entende a **forma** da página: que "Total" e "84,90" são um par, e que aqueles números formam uma tabela. Você manda o arquivo e recebe um JSON.

> [!analogia] A moça da secretaria
>
> A secretaria recebe fichas preenchidas à caneta. Uma estagiária copiaria **letra por letra**, na ordem em que aparecem. A moça antiga olha a ficha e já sabe: aqui é o nome, ali a turma, e este borrão ela **circula a lápis** para perguntar. O valor dela está no lápis: saber o que não leu direito.

```animacao
moca-da-secretaria-aws
```

## O que pedir

| Pedido | Devolve | Português? |
|---|---|---|
| Texto (`DetectDocumentText`) | linhas e palavras | sim |
| Tabelas | linhas, colunas e células | sim |
| Formulário | pares de nome e valor | sim |
| Layout | título, parágrafo, rodapé | sim |
| Assinatura | onde há uma | sim |
| Perguntas (*Queries*) | "qual o total?" | **só inglês** |
| Nota e recibo (`AnalyzeExpense`) | total, data, fornecedor | **só inglês** |
| Letra de mão | o texto | **só inglês** |

A segunda metade da tabela frustra muito projeto brasileiro. Teste com **os seus** documentos antes de prometer.

O *Textract Insights*, mais novo, usa IA generativa para devolver os campos que você definir. Lê português, mas em janeiro de 2027 só existe em duas regiões dos Estados Unidos.

## O JSON é um quebra-cabeça

A resposta é uma lista de **blocos** que se citam pelo número. Este trecho foi montado à mão, no formato da documentação, com uma nota de compra:

```json resposta.json
{"Blocks": [
  {"Id": "k1", "BlockType": "KEY_VALUE_SET", "EntityTypes": ["KEY"], "Confidence": 97.1,
   "Relationships": [{"Type": "VALUE", "Ids": ["v1"]}, {"Type": "CHILD", "Ids": ["p1"]}]},
  {"Id": "v1", "BlockType": "KEY_VALUE_SET", "EntityTypes": ["VALUE"], "Confidence": 97.1,
   "Relationships": [{"Type": "CHILD", "Ids": ["p2"]}]},
  {"Id": "k2", "BlockType": "KEY_VALUE_SET", "EntityTypes": ["KEY"], "Confidence": 61.4,
   "Relationships": [{"Type": "VALUE", "Ids": ["v2"]}, {"Type": "CHILD", "Ids": ["p3"]}]},
  {"Id": "v2", "BlockType": "KEY_VALUE_SET", "EntityTypes": ["VALUE"], "Confidence": 61.4,
   "Relationships": [{"Type": "CHILD", "Ids": ["p4"]}]},
  {"Id": "p1", "BlockType": "WORD", "Text": "TOTAL:", "Confidence": 99.2},
  {"Id": "p2", "BlockType": "WORD", "Text": "84,90", "Confidence": 98.8},
  {"Id": "p3", "BlockType": "WORD", "Text": "CNPJ:", "Confidence": 99.0},
  {"Id": "p4", "BlockType": "WORD", "Text": "11.222.333/0001-87", "Confidence": 58.3}
]}
```

```py ler.py
import json
blocos = {b["Id"]: b for b in json.load(open("resposta.json"))["Blocks"]}

def ligados(b, tipo):
    return [blocos[i] for r in b.get("Relationships", []) if r["Type"] == tipo for i in r["Ids"]]
def texto(b): return " ".join(p["Text"] for p in ligados(b, "CHILD"))

def campos():
    for b in blocos.values():
        if "KEY" in b.get("EntityTypes", []):
            valor = ligados(b, "VALUE")[0]
            certeza = min([b["Confidence"]] + [p["Confidence"] for p in ligados(valor, "CHILD")])
            yield texto(b).rstrip(":"), texto(valor), certeza

if __name__ == "__main__":
    for nome, valor, certeza in campos(): print(f"{nome:6} {valor:20} {certeza:.0f}%")
```

O resultado:

```text saída
TOTAL  84,90                97%
CNPJ   11.222.333/0001-87   58%
```

## Confiança não é prova

O 58% pede atenção. Mas mesmo 99% só diz que a **letra** foi lida bem. Uma segunda conferência vem do próprio documento. O CNPJ tem dígitos que se calculam:

```py conferir.py
from ler import campos
def cnpj_valido(t):
    n = [int(c) for c in t if c.isdigit()]
    if len(n) != 14: return False
    for tam in (12, 13):
        pesos = list(range(tam - 7, 1, -1)) + list(range(9, 1, -1))
        resto = sum(a * b for a, b in zip(n, pesos)) % 11
        if n[tam] != (0 if resto < 2 else 11 - resto): return False
    return True

for nome, valor, certeza in campos():
    duvidas = []
    if certeza < 90: duvidas.append("leitura fraca")
    if nome == "CNPJ" and not cnpj_valido(valor): duvidas.append("dígito não confere")
    print(f"{nome:6} {'-> pessoa: ' + ', '.join(duvidas) if duvidas else 'segue sozinho'}")
print("o mesmo número terminado em 1:", cnpj_valido("11.222.333/0001-81"))
```

O resultado:

```text saída
TOTAL  segue sozinho
CNPJ   -> pessoa: leitura fraca, dígito não confere
o mesmo número terminado em 1: True
```

O número certo terminava em 81. Regras como esta valem ouro: a soma dos itens fecha com o total? A data existe? O fornecedor está no cadastro?

## Rápido ou em lote

**PDF com várias páginas**

```fluxo
Guarda | o arquivo vai para o S3
Pede | StartDocumentAnalysis devolve um número de trabalho
Espera | o aviso de pronto chega pelo SNS
Busca | GetDocumentAnalysis, página por página com NextToken
```

O pedido imediato aceita **uma página** e até 10 MB. Mais que isso, pelo caminho acima. Imagem boa começa em 150 pontos por polegada, com a página de pé. Não reduza a foto "para ficar leve": a letra precisa de 15 pixels de altura.

## Região e dado pessoal

Sem Textract em São Paulo, o documento viaja para outra região, com CPF e endereço. Isso precisa estar no seu registro de tratamento de dados. Muitos serviços de IA da AWS também podem **guardar o conteúdo** para melhorar o produto, a menos que a empresa recuse pela política de *opt-out* do Organizations. Veja [Segurança de IA](/conceitos/seguranca-e-governanca-de-ia-na-aws).

## E um modelo que enxerga?

Modelos do Bedrock leem imagem e aceitam português. Dão o campo que você pedir, sem montar blocos. Em troca, não dizem **onde** na página estava nem dão confiança por palavra, e podem inventar um número plausível. Para formulário repetido e auditável, Textract. Para papel variado, modelo com [saída estruturada](/conceitos/ferramentas-streaming-e-saida-estruturada-no-bedrock) **e** as mesmas conferências. O preço é por página e muda com o tipo de pedido: veja a página do serviço.

> [!atencao] O sistema que confiava em 95%
>
> "Acima de 95% entra direto", e ninguém media. Com 2.000 notas por mês e dez campos cada, 1% de erro são 200 valores errados no caixa. Sorteie cinquenta documentos por mês, confira **à mão** e compare. É o único jeito de saber o que os 95% valem nos seus papéis.

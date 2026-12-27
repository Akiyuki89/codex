> [!definicao]
>
> **Migrar** de modelo de embedding é refazer **todos** os vetores com o modelo novo e só então passar a usá-los. Não existe conversão de um para o outro.

> [!analogia] A rua que trocou a numeração
>
> A prefeitura renumerou a rua. O 120 antigo virou 45. Se você usa o endereço **velho** com as placas **novas**, bate na casa errada, e a porta abre do mesmo jeito. Por um tempo, a cidade deixa **as duas placas** em cada casa. Quando todas as cartas chegam certo pela nova, a velha sai da parede.

```animacao
rua-renumerada-ml
```

## Espaços incompatíveis

Os nossos dois modelos têm 384 dimensões. A multiplicação entre eles **funciona**. Veja o que ela devolve:

```py migrar.py
import numpy as np
from vetores import Codificador

e5, minilm = Codificador("e5"), Codificador("minilm")

textos = [
    "O reembolso pode ser pedido em até 30 dias.",
    "A loja abre às nove da manhã.",
    "A impressora aceita etiquetas pequenas.",
    "O frete é calculado pelo peso.",
    "A senha é trocada em Minha conta.",
]
perguntas = [
    "em quantos dias peço meu dinheiro de volta?",
    "que horas vocês abrem?",
    "que etiqueta serve na impressora?",
    "como calculam a entrega?",
    "como mudo minha senha?",
]

def acertos(q, d):
    return int(sum((q @ d.T).argmax(axis=1) == np.arange(len(q))))

print("e5 com e5:        ", acertos(e5(perguntas, pergunta=True), e5(textos)), "de 5")
print("minilm com minilm:", acertos(minilm(perguntas, pergunta=True), minilm(textos)), "de 5")
print("e5 com minilm:    ", acertos(e5(perguntas, pergunta=True), minilm(textos)), "de 5")
```

```text
e5 com e5:         5 de 5
minilm com minilm: 5 de 5
e5 com minilm:     1 de 5
```

Nenhum erro, nenhum aviso, e respostas ao acaso. Com dimensões diferentes você teria sorte: o programa pararia. Por isso, grave o **nome e a revisão do modelo** junto do índice e confira na hora da consulta.

## Reindexação em paralelo

O índice novo nasce ao lado do antigo. O usuário não percebe nada até a troca:

**A troca, passo a passo**

```fluxo
Criar o índice novo, vazio
Gravar cada documento novo nos dois
Refazer os documentos antigos no índice novo
Conferir a contagem e a qualidade
Mover o ponteiro
Guardar o antigo por alguns dias
```

O segundo passo é o que mais se esquece. Sem ele, o que mudou **durante** a reindexação fica só no índice velho.

```py migrar.py
class Indices:
    def __init__(self):
        self.versoes, self.ativa = {}, None

    def criar(self, versao, modelo):
        self.versoes[versao] = (modelo, {})

    def gravar(self, id_, texto):  # escreve em todas as versões vivas
        for modelo, dados in self.versoes.values():
            dados[id_] = modelo([texto])[0]

    def buscar(self, pergunta, k=3, versao=None):
        modelo, dados = self.versoes[versao or self.ativa]
        ids = list(dados)
        notas = np.array(list(dados.values())) @ modelo([pergunta], pergunta=True)[0]
        return [ids[i] for i in np.argsort(-notas)[:k]]

ind = Indices()
ind.criar("v1-minilm", minilm)
ind.ativa = "v1-minilm"
for i, t in enumerate(textos):
    ind.gravar(f"d{i}", t)

ind.criar("v2-e5", e5)  # nasce vazio
ind.gravar("d5", "O Pix vale por 10 minutos.")  # chegou no meio: vai para as duas
for i, t in enumerate(textos):
    ind.versoes["v2-e5"][1][f"d{i}"] = e5([t])[0]
print({v: len(d) for v, (_, d) in ind.versoes.items()}, "| ativa:", ind.ativa)
```

```text
{'v1-minilm': 6, 'v2-e5': 6} | ativa: v1-minilm
```

## Comparar rankings

Antes de mover o ponteiro, faça as mesmas perguntas aos dois. Veja o **acerto** e também o quanto as listas **mudam**:

```py migrar.py
for i, p in enumerate(perguntas):
    a, b = ind.buscar(p, versao="v1-minilm"), ind.buscar(p, versao="v2-e5")
    print(f"{p:<44} em comum {len(set(a) & set(b))}/3 | 1º: {a[0]} -> {b[0]} | certo: d{i}")
```

```text
em quantos dias peço meu dinheiro de volta?  em comum 3/3 | 1º: d0 -> d5 | certo: d0
que horas vocês abrem?                       em comum 3/3 | 1º: d1 -> d1 | certo: d1
que etiqueta serve na impressora?            em comum 2/3 | 1º: d2 -> d2 | certo: d2
como calculam a entrega?                     em comum 3/3 | 1º: d3 -> d3 | certo: d3
como mudo minha senha?                       em comum 2/3 | 1º: d4 -> d4 | certo: d4
```

Olhe a primeira linha. O modelo novo pôs a validade do **Pix** na frente do reembolso: “vale por 10 minutos” parece resposta para “em quantos dias”. O modelo antigo acertava. Um modelo melhor na média ainda **piora** em algumas perguntas, e é por isso que se compara antes de trocar.

Com centenas de perguntas, a lista escolhe **o que uma pessoa vai olhar**: comece pelas que mudaram de primeiro lugar.

## Mover o ponteiro, e voltar

```py migrar.py
anterior, ind.ativa = ind.ativa, "v2-e5"
print("agora:", ind.ativa, ind.buscar("validade do pix", k=1))
ind.ativa = anterior                                       # algo deu errado? uma linha
print("voltou:", ind.ativa, ind.buscar("validade do pix", k=1))
```

```text
agora: v2-e5 ['d5']
voltou: v1-minilm ['d5']
```

O documento `d5`, que chegou durante a migração, aparece **nas duas versões**. É a escrita dupla fazendo o seu papel. Num banco, o ponteiro pode ser uma linha de configuração, uma *view* ou o nome da tabela.

> [!nao] Atualizar os vetores no lugar
>
> Um `UPDATE` que troca vetor por vetor deixa, por horas, um índice com metade em cada espaço. A busca nesse período mistura os dois.

> [!atencao] Os limites não migram junto
>
> Se você recusava respostas com nota abaixo de 0,5, esse número era **daquele** modelo. No novo, tudo pode ficar acima de 0,8. Recalcule cada corte junto com a troca.

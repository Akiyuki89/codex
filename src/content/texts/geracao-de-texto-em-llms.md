> [!definicao]
>
> **Gerar texto** é repetir um passo: o modelo dá uma **chance** para cada token possível, uma **regra** escolhe um, ele entra no fim do texto, e tudo recomeça. A regra de escolha se chama **decodificação**.

> [!analogia] A história em roda
>
> As crianças contam uma história, **uma palavra cada uma**. Se todas dizem a mais óbvia, sai “era uma vez um menino que era um menino que era”… Se cada uma diz **qualquer** coisa, vira “era geladeira sapato”. A graça está no meio: opções que **fazem sentido**, com um pouco de surpresa. E alguém precisa dizer “**fim**”.

```animacao
historia-em-roda-ml
```

## Greedy, beam search e amostragem

Para enxergar as regras, troque o modelo por uma tabela de chances:

```py gerar.py
import torch

chances = {
    "o": {"cliente": 0.5, "boleto": 0.4, "gato": 0.1},
    "cliente": {"pagou": 0.35, "ligou": 0.33, "sumiu": 0.32},
    "boleto": {"venceu": 0.9, "sumiu": 0.1},
    "gato": {"sumiu": 1.0},
    "pagou": {"<fim>": 1.0},
    "ligou": {"<fim>": 1.0},
    "sumiu": {"<fim>": 1.0},
    "venceu": {"<fim>": 1.0},
}

def greedy(p="o"):
    frase, nota = [p], 1.0
    while p != "<fim>":
        p, c = max(chances[p].items(), key=lambda x: x[1])
        frase.append(p)
        nota *= c
    return " ".join(frase), nota

def beam(largura, p="o"):
    vivos = [([p], 1.0)]
    while any(f[-1] != "<fim>" for f, _ in vivos):
        novos = [
            (f + [q], n * c)
            for f, n in vivos
            if f[-1] != "<fim>"
            for q, c in chances[f[-1]].items()
        ]
        vivos = sorted(novos + [v for v in vivos if v[0][-1] == "<fim>"], key=lambda x: -x[1])[
            :largura
        ]
    return " ".join(vivos[0][0]), vivos[0][1]

for nome, (f, n) in [("greedy", greedy()), ("beam de 2", beam(2))]:
    print(f"{nome:<10} {f:<25} chance da frase {n:.3f}")
```

```text
greedy     o cliente pagou <fim>     chance da frase 0.175
beam de 2  o boleto venceu <fim>     chance da frase 0.360
```

O **greedy** (guloso) pegou “cliente”, a melhor palavra **do momento**, e caiu em um caminho dividido. O **beam search** (busca em feixe) segurou “boleto” por mais um passo e achou uma frase mais provável no total.

Então o feixe é sempre melhor? Para tradução e transcrição, em que há uma resposta certa, ajuda. Para conversa, a frase mais provável costuma ser **sem graça** e repetitiva. Ali se usa **amostragem**: sortear conforme as chances.

## Temperatura, top-k e top-p

A **temperatura** divide as notas antes da softmax. Abaixo de 1, o favorito fica mais forte. Acima de 1, os azarões ganham chance:

```py gerar.py
palavras = ["pagou", "ligou", "voltou", "sumiu", "dançou", "geladeira"]
logits = torch.tensor([4.0, 3.5, 3.0, 2.0, 0.5, -1.0])

for t in (0.2, 1.0, 2.0):
    p = (logits / t).softmax(0)
    print(f"temperatura {t}: " + "  ".join(f"{w} {c:.0%}" for w, c in zip(palavras, p)))
```

```text
temperatura 0.2: pagou 92%  ligou 8%  voltou 1%  sumiu 0%  dançou 0%  geladeira 0%
temperatura 1.0: pagou 47%  ligou 28%  voltou 17%  sumiu 6%  dançou 1%  geladeira 0%
temperatura 2.0: pagou 33%  ligou 26%  voltou 20%  sumiu 12%  dançou 6%  geladeira 3%
```

Com 2,0, até “geladeira” aparece de vez em quando. Em um texto de 500 palavras, uma opção de 2% aparece umas dez vezes. Por isso cortamos a cauda:

- **Top-k**: só os k mais prováveis entram no sorteio.
- **Top-p** (*nucleus*): entram os mais prováveis até somarem p. A quantidade **se adapta**: poucas opções quando o modelo tem certeza, muitas quando tem dúvida.

```py gerar.py
def filtrar(logits, k=None, p=None):
    ordem = logits.argsort(descending=True)
    fora = torch.zeros(len(logits), dtype=torch.bool)
    if k:
        fora[ordem[k:]] = True
    if p:
        c = logits[ordem].softmax(0)
        fora[ordem[c.cumsum(0) - c >= p]] = True          # tira quem começa depois de p já somado
    return logits.masked_fill(fora, float("-inf"))

vale = lambda l: [w for w, x in zip(palavras, l) if x > float("-inf")]
certeza = torch.tensor([9.0, 3.5, 3.0, 2.0, 0.5, -1.0])
print("dúvida:  top-k 3", vale(filtrar(logits, k=3)), "| top-p 0,9", vale(filtrar(logits, p=0.9)))
print("certeza: top-k 3", vale(filtrar(certeza, k=3)), "| top-p 0,9", vale(filtrar(certeza, p=0.9)))
```

```text
dúvida:  top-k 3 ['pagou', 'ligou', 'voltou'] | top-p 0,9 ['pagou', 'ligou', 'voltou']
certeza: top-k 3 ['pagou', 'ligou', 'voltou'] | top-p 0,9 ['pagou']
```

Para **extrair dados** e classificar, temperatura baixa. Para **ideias**, um pouco mais alta com top-p. Mexa em **um** botão por vez.

## Limites, parada e repetição

A geração termina por um destes motivos:

1. O modelo produziu o token de **fim**.
2. Apareceu uma **sequência de parada** que você definiu, como `\n\n`.
3. Bateu no **limite de tokens**. A resposta foi **cortada**.

O terceiro caso não é um fim de verdade. As APIs informam o motivo da parada: confira antes de usar o texto. Um JSON cortado é o exemplo clássico.

E a repetição? Quando uma palavra aumenta a chance da seguinte, que aumenta a da primeira, o greedy entra em **laço**. A **penalidade** abaixa a nota do que já saiu:

```py gerar.py
nomes = ["muito", "bom", "e", "barato", "<fim>"]
notas = torch.tensor(
    [
        [0.0, 4.0, 0, 0, 0],
        [0, 0, 4.0, 1, 2],
        [4.0, 0, 0, 3, 0],
        [0, 0, 1, 0, 3.0],
        [0, 0, 0, 0, 9.0],
    ]
)

def escrever(penalidade, limite=12):
    s = [0]
    while len(s) < limite and s[-1] != 4:
        l = notas[s[-1]].clone()
        for i in set(s):
            l[i] -= penalidade * s.count(i)
        s.append(l.argmax().item())
    return " ".join(nomes[i] for i in s) + ("" if s[-1] == 4 else "  [bateu no limite]")

print(escrever(0.0))
print(escrever(1.5))
```

```text
muito bom e muito bom e muito bom e muito bom e  [bateu no limite]
muito bom e barato <fim>
```

Penalidade alta também estraga: o modelo passa a evitar “de” e “que”, ou troca o nome do cliente por um sinônimo para não repeti-lo.

> [!nao] Temperatura zero não é garantia de resposta idêntica
>
> Ela tira o sorteio. A soma em paralelo na placa, o tamanho do lote e uma troca de versão do modelo ainda podem mudar a saída. E previsível não quer dizer **certo**: o erro só passa a ser sempre o mesmo.

> [!atencao] Cada token custa uma passada inteira
>
> Para escrever 500 tokens, o modelo roda 500 vezes. O [KV cache](/conceitos/batching-e-kv-cache) guarda as contas do que já foi lido para não refazê-las. Mesmo assim, a **saída** é a parte lenta: peça respostas curtas quando elas bastam.

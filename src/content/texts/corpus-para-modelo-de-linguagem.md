> [!definicao]
>
> O **corpus** é a coleção de textos que ensina um modelo de linguagem. O modelo aprende **a língua, os assuntos e os defeitos** que estão ali. Preparar o corpus é decidir o que entra, o que sai e o que fica guardado para o teste.

> [!analogia] O sebo de livros
>
> Você herda dez caixas e quer abrir um sebo. Primeiro: estes livros **são seus** para vender? Depois, tira os mofados, percebe que há **quarenta cópias** do mesmo manual e guarda uma. Arruma as estantes: se só houver culinária, ninguém acha romance. E o livro que você vai usar no **clube de adivinhação**? Esse fica no cofre, fora da vitrine.

```animacao
sebo-de-livros-ml
```

## Origem, permissão, limpeza e deduplicação

Cada documento precisa de uma **ficha**: de onde veio, com que licença, em que data, com ou sem dados pessoais. Sem ficha, não entra. Texto público na internet pode ter direitos autorais ou regras de uso, e a mensagem de um cliente foi escrita para o suporte, e não para o treino.

```py corpus.py
import re, hashlib, unicodedata

docs = [
    {
        "id": 1,
        "licenca": "própria",
        "texto": "Como  trocar o óleo do motor. Aqueça o carro por cinco minutos e abra o bujão.",
    },
    {
        "id": 2,
        "licenca": "própria",
        "texto": "COMO TROCAR O ÓLEO DO MOTOR. Aqueça o carro por cinco minutos e abra o bujão.",
    },
    {
        "id": 3,
        "licenca": "própria",
        "texto": "Como trocar o óleo do motor. Aqueça o carro por dez minutos e abra o bujão com cuidado.",
    },
    {
        "id": 4,
        "licenca": "desconhecida",
        "texto": "Capítulo inteiro de um livro à venda, copiado de um site.",
    },
    {
        "id": 5,
        "licenca": "própria",
        "texto": "Início | Contato | Aceitar cookies | Menu | Voltar ao topo",
    },
    {
        "id": 6,
        "licenca": "CC BY 4.0",
        "texto": "O freio a disco usa pastilhas que apertam o rotor. Fale com joao@exemplo.com para saber mais.",
    },
]

def limpar(t):
    t = unicodedata.normalize("NFC", t)
    t = re.sub(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", "[email]", t)  # dado pessoal sai
    return re.sub(r"\s+", " ", t).strip()

def util(t):
    return t.count("|") / max(1, len(t.split())) < 0.2  # menu de site tem muita barra

fica, vistos = [], set()
for d in docs:
    t = limpar(d["texto"])
    marca = hashlib.sha256(re.sub(r"\W+", " ", t.casefold()).encode()).hexdigest()
    motivo = (
        "sem licença"
        if d["licenca"] == "desconhecida"
        else "menu de site" if not util(t) else "cópia exata" if marca in vistos else None
    )
    print(d["id"], "->", motivo or "fica")
    if motivo is None:
        vistos.add(marca)
        fica.append({**d, "texto": t})
```

```text
1 -> fica
2 -> cópia exata
3 -> fica
4 -> sem licença
5 -> menu de site
6 -> fica
```

O 3 passou: ele é **quase** igual ao 1. Para pegar esses, compare **pedaços** de três palavras. A semelhança de Jaccard é a parte em comum dividida pelo total:

```py corpus.py
def pedacos(t, n=3):
    p = re.findall(r"\w+", t.casefold())
    return {tuple(p[i : i + n]) for i in range(len(p) - n + 1)}

def jaccard(a, b):
    a, b = pedacos(a), pedacos(b)
    return len(a & b) / len(a | b)

unicos = []
for d in fica:
    parecido = max(
        ((jaccard(d["texto"], u["texto"]), u["id"]) for u in unicos), default=(0, None)
    )
    print(
        f"documento {d['id']}: semelhança máxima {parecido[0]:.2f}",
        "-> sai" if parecido[0] > 0.5 else "-> fica",
    )
    if parecido[0] <= 0.5:
        unicos.append(d)
```

```text
documento 1: semelhança máxima 0.00 -> fica
documento 3: semelhança máxima 0.58 -> sai
documento 6: semelhança máxima 0.00 -> fica
```

Repetição faz o modelo **decorar** em vez de aprender. Comparar todos com todos fica caro com milhões de textos: ali se usa **MinHash**, um resumo que acha candidatos parecidos sem comparar cada par.

## Dividir por documento, antes das janelas

O modelo treina com **janelas** de tamanho fixo. A ordem das operações decide se o teste vale:

```py
import random

textos = [f"doc{d} " + " ".join(f"p{d}_{i}" for i in range(60)) for d in range(20)]
janelas = lambda t: [
    tuple(t.split()[i : i + 16]) for i in range(0, len(t.split()) - 15, 4)
]  # uma a cada 4 palavras

random.seed(47)
todas = [j for t in textos for j in janelas(t)]
random.shuffle(todas)
errado = todas[:200], todas[200:]
ordem = random.sample(textos, 20)
certo = [j for t in ordem[:16] for j in janelas(t)], [j for t in ordem[16:] for j in janelas(t)]
for nome, (treino, teste) in [("janelas sorteadas", errado), ("por documento", certo)]:
    vistas = {p for j in treino for p in j}
    print(
        f"{nome:<18} palavras do teste já vistas no treino: {sum(p in vistas for j in teste for p in j) / sum(map(len, teste)):.0%}"
    )
```

```text
janelas sorteadas  palavras do teste já vistas no treino: 92%
por documento      palavras do teste já vistas no treino: 0%
```

Com janelas sorteadas, o teste é quase todo repetido. Se os documentos têm **autor** ou **cliente**, separe por eles. Se o modelo vai ler textos futuros, separe também por **data**.

## Mistura de domínios e contaminação

**Domínio** é o tipo de texto: suporte, jurídico, código, conversa. Contar arquivos engana:

```py
dominios = {
    "chat": (9000, 60),
    "manual": (300, 8000),
    "código": (700, 3000),
}  # (arquivos, letras por arquivo)
letras = {k: n * t for k, (n, t) in dominios.items()}
for k, (n, _) in dominios.items():
    print(
        f"{k:<7} {n / 10000:4.0%} dos arquivos | {letras[k] / sum(letras.values()):4.0%} do texto"
    )
```

```text
chat     90% dos arquivos |  11% do texto
manual    3% dos arquivos |  48% do texto
código    7% dos arquivos |  42% do texto
```

Por arquivos, seria um corpus de chat. Pelo texto, o chat quase não aparece. Para equilibrar, **sorteie o domínio** antes de sortear o texto, com pesos que você escolhe e anota.

**Contaminação** é o teste estar dentro do treino, copiado de outro lugar. Procure sequências longas em comum:

```py
treino = "o manual diz que a corrente deve ser trocada a cada vinte mil quilômetros em uso normal na cidade"
teste = {
    "limpo": "verifique a folga da corrente uma vez por mês e lubrifique quando estiver seca",
    "contaminado": "pergunta 7 a corrente deve ser trocada a cada vinte mil quilômetros verdadeiro ou falso",
}
for nome, t in teste.items():
    comum = pedacos(t, 8) & pedacos(treino, 8)
    print(f"{nome:<12} trechos de 8 palavras em comum: {len(comum)}")
```

```text
limpo        trechos de 8 palavras em comum: 0
contaminado  trechos de 8 palavras em comum: 3
```

Por isso, desconfie de modelo grande que vai muito bem em uma prova **famosa**: as perguntas podem estar na internet que ele leu. A prova que vale é a sua, feita com dados que nunca foram publicados.

> [!sim] Guarde o teste antes de olhar o resto
>
> Separe os documentos do teste no primeiro dia, em outra pasta, e rode a busca de contaminação toda vez que o corpus crescer.

> [!atencao] Limpar demais também estraga
>
> Um filtro que tira “texto com muitos símbolos” apaga código e tabelas. Um que exige “português correto” apaga o jeito de falar dos seus clientes. Leia uma amostra do que foi **jogado fora**, e não só do que ficou.

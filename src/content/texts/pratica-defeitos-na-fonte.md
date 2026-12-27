> [!definicao]
>
> Nesta prática, você **estraga** uma tabela boa de propósito, um defeito por vez, e verifica **qual teste percebe cada um**. O resultado é uma tabela com os pontos cegos à mostra.

> [!analogia] O simulado de incêndio
>
> Ninguém descobre se o alarme funciona esperando pegar fogo. Marca-se um dia, solta-se fumaça na cozinha, e alguém anota: tocou na cozinha, **não tocou** no terceiro andar. O simulado é um sucesso **porque** achou o andar surdo.

```animacao
simulado-de-incendio-ml
```

## O desafio

Introduza duplicatas, valores impossíveis e uma coluna ausente na fonte. Demonstre qual teste identifica cada defeito.

## 1. A fonte boa

```py defeitos.py
import numpy as np, pandas as pd

rng = np.random.default_rng(15)
n = 2000
fonte = pd.DataFrame({
    "id": np.arange(n),
    "conta": rng.choice(["acme", "beta", "zeta"], n),
    "canal": rng.choice(["chat", "email"], n),
    "horas": rng.lognormal(1.5, 0.6, n).round(2),
})
print(fonte["horas"].describe()[["min", "50%", "max"]].round(1).to_dict())
```

```text
{'min': 0.8, '50%': 4.4, 'max': 73.0}
```

## 2. Os defeitos

Cada função recebe a tabela boa e devolve uma cópia estragada:

```py defeitos.py
def duplicar(d):  # a carga rodou duas vezes em parte
    return pd.concat([d, d.head(100)], ignore_index=True)

def impossivel(d):  # tempo negativo
    d = d.copy()
    d.loc[:9, "horas"] = -1.0
    return d

def sem_coluna(d):  # a fonte renomeou um campo
    return d.rename(columns={"canal": "channel"})

def orfa(d):  # conta que não está no cadastro
    d = d.copy()
    d.loc[:4, "conta"] = "omega"
    return d

def trocou_unidade(d):  # passou a mandar minutos em vez de horas
    return d.assign(horas=d["horas"] * 60)

defeitos = {
    "nenhum": lambda d: d,
    "duplicatas": duplicar,
    "valor impossível": impossivel,
    "coluna ausente": sem_coluna,
    "conta órfã": orfa,
    "unidade trocada": trocou_unidade,
}
```

Os três primeiros são do enunciado. Os dois últimos entram porque acontecem muito.

## 3. Os testes

Cada teste devolve uma lista de problemas. Vazia quer dizer que passou:

```py defeitos.py
CADASTRO = {"acme", "beta", "zeta"}
MEDIANA_NORMAL = fonte["horas"].median()       # guardada de um período bom

def t_colunas(d):
    faltam = {"id", "conta", "canal", "horas"} - set(d.columns)
    return [f"falta a coluna {c}" for c in sorted(faltam)]

def t_unicidade(d):
    k = d["id"].duplicated().sum()
    return [f"{k} ids repetidos"] if k else []

def t_faixa(d):
    k = (~d["horas"].between(0, 24 * 90)).sum()
    return [f"{k} valores fora de 0 a 2160 h"] if k else []

def t_referencia(d):
    fora = set(d["conta"]) - CADASTRO
    return [f"contas sem cadastro: {sorted(fora)}"] if fora else []

def t_historico(d):
    razao = d["horas"].median() / MEDIANA_NORMAL
    return [f"mediana {razao:.0f}x a normal"] if not 0.5 < razao < 2 else []

testes = {"colunas": t_colunas, "único": t_unicidade, "faixa": t_faixa,
          "cadastro": t_referencia, "histórico": t_historico}
```

## 4. A tabela de quem pegou o quê

```py defeitos.py
achados, tabela = [], {}
for nome, estragar in defeitos.items():
    d, linha = estragar(fonte), {}
    for t, testar in testes.items():
        problemas = testar(d)
        linha[t] = "PEGOU" if problemas else "."
        achados += [(nome, t, p) for p in problemas]
    tabela[nome] = linha
print(pd.DataFrame(tabela).T.to_string())
```

```text
                 colunas  único  faixa cadastro histórico
nenhum                 .      .      .        .         .
duplicatas             .  PEGOU      .        .         .
valor impossível       .      .  PEGOU        .         .
coluna ausente     PEGOU      .      .        .         .
conta órfã             .      .      .    PEGOU         .
unidade trocada        .      .  PEGOU        .     PEGOU
```

```py defeitos.py
for nome, t, p in achados:
    print(f"{nome}: o teste “{t}” disse “{p}”")
```

```text
duplicatas: o teste “único” disse “100 ids repetidos”
valor impossível: o teste “faixa” disse “10 valores fora de 0 a 2160 h”
coluna ausente: o teste “colunas” disse “falta a coluna canal”
conta órfã: o teste “cadastro” disse “contas sem cadastro: ['omega']”
unidade trocada: o teste “faixa” disse “3 valores fora de 0 a 2160 h”
unidade trocada: o teste “histórico” disse “mediana 60x a normal”
```

## 5. A coluna ausente deve parar tudo

Repare que o teste de colunas roda **primeiro**. Se faltasse `horas`, o teste de faixa nem teria o que olhar e quebraria com um erro confuso:

```py defeitos.py
def conferir(d):
    if problemas := t_colunas(d):
        raise SystemExit("PARADO: " + "; ".join(problemas))
    return [p for t in testes.values() for p in t(d)]

sem_horas = fonte.drop(columns="horas")
try:
    t_faixa(sem_horas)
except KeyError as e:
    print("sem a ordem certa: KeyError", e)
try:
    conferir(sem_horas)
except SystemExit as e:
    print("com a ordem certa:", e)
```

```text
sem a ordem certa: KeyError 'horas'
com a ordem certa: PARADO: falta a coluna horas
```

## O que concluir

- Cada um dos três defeitos do enunciado foi pego por **um** teste só. Tirar qualquer um deles abre um buraco.
- A linha “nenhum” é importante: com dados bons, ninguém apitou.
- A **unidade trocada** é a mais traiçoeira. As 2.000 linhas estavam erradas, e o teste de faixa reclamou de **3**. Com uma quarentena por linha, você separaria essas 3 e aceitaria as outras 1.997. Só a comparação com o **histórico** disse o tamanho do problema.

## Limitação

Os defeitos foram escolhidos por quem escreveu os testes, e por isso combinam tão bem. A vida traz outros. O limite de 2 vezes a mediana é um chute: apertado demais apita em toda segunda-feira, e largo demais deixa passar uma mudança de 80%. Um defeito pequeno, em 1% das linhas e com valores plausíveis, passaria por todos estes testes.

## Vá além

1. Invente um defeito que **nenhum** dos testes pega. Depois, escreva o teste.
2. Refaça os quatro primeiros testes como um contrato do [Pandera](/conceitos/contratos-de-dados-com-pandera).
3. Diminua o defeito aos poucos (100 duplicatas, 10, 1) e veja em que tamanho cada teste deixa de perceber.

> [!atencao] Todo incidente vira um defeito da lista
>
> Quando um dado ruim passar em produção, escreva primeiro a função que **imita** o estrago, veja os testes falharem em pegar e só então crie o teste novo. A lista cresce com a experiência da equipe, e o mesmo erro não engana duas vezes.

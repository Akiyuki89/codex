> [!definicao]
>
> **Consistência** é o atributo ter o **mesmo valor** no treino e na hora de prever, para o mesmo caso no mesmo instante. Quando não tem, chama-se ***training-serving skew***, e o modelo erra sem dar nenhum erro.

> [!analogia] A mesma xícara medidora
>
> A receita do bolo foi criada em casa, com a xícara **azul**. No restaurante, usam a **branca**, que é um pouco maior. A receita é a mesma, os ingredientes são os mesmos, e o bolo **sola**. Ninguém vê o defeito, porque nas duas cozinhas está escrito “2 xícaras”.

```animacao
mesma-xicara-ml
```

## Versão e origem de cada atributo

Um atributo tem uma ficha, como um produto:

| Campo | Exemplo |
| --- | --- |
| Nome | `usos_7d` |
| Definição | Quantidade de logins de pessoas nas 168 horas antes do corte |
| Origem | Tabela `eventos`, tipo `login` |
| Versão | 2: passou a ignorar logins de robôs |
| Dono | Equipe de dados |
| Valor padrão | 0, se a conta existe e não usou |

A **versão** importa porque mudar a definição muda o significado. O modelo treinado com a versão 1 e alimentado com a 2 recebe outra coisa com o mesmo nome. Nunca altere: **crie outra**. A antiga vive enquanto houver modelo que a usa.

## Paridade entre lote e tempo real

O caso clássico. Quem treina calcula em **lote**, com SQL ou pandas, sobre meses de histórico. Quem serve calcula em **tempo real**, em outra linguagem, a cada pedido. Duas pessoas leram “usos nos últimos 7 dias”:

```py
import pandas as pd

eventos = pd.DataFrame(
    {
        "conta": ["acme"] * 4,
        "quando": pd.to_datetime(
            ["2026-03-08 09:00", "2026-03-08 21:00", "2026-03-12 10:00", "2026-03-15 08:00"]
        ),
        "robo": [False, False, True, False],
    }
)

def lote(eventos, corte):  # quem treinou entendeu "dias de calendário"
    dia = eventos["quando"].dt.normalize()
    return int(
        ((dia >= corte.normalize() - pd.Timedelta(days=7)) & (dia < corte.normalize())).sum()
    )

def tempo_real(eventos, corte):  # quem serviu entendeu "168 horas", sem robôs
    q = eventos["quando"]
    return int(((q >= corte - pd.Timedelta(days=7)) & (q < corte) & ~eventos["robo"]).sum())

corte = pd.Timestamp("2026-03-15 12:00")
print("lote:", lote(eventos, corte), "| tempo real:", tempo_real(eventos, corte))
```

```text
lote: 3 | tempo real: 2
```

Três diferenças numa definição de uma linha: a borda do dia, o dia de hoje e os robôs. Nenhuma das duas está “errada”.

A saída mais segura é **uma função só**, usada pelos dois lados, que recebe os eventos e o **instante**:

```py atributos.py
import pandas as pd

VERSAO = "usos_7d@2"

def usos_7d(eventos, instante):
    """Logins humanos em [instante - 168 h, instante)."""
    q = eventos["quando"]
    na_janela = (q >= instante - pd.Timedelta(hours=168)) & (q < instante)
    return int((na_janela & ~eventos["robo"]).sum())

# treino: vários instantes do passado          produção: o instante de agora
print([usos_7d(eventos, pd.Timestamp(t)) for t in ("2026-03-10", "2026-03-15 12:00")])
```

```text
[2, 2]
```

Quando não dá para usar a mesma função, porque o volume é outro ou a linguagem é outra, **compare os dois**. Em produção, grave cada pedido com o instante e os atributos usados. À noite, recalcule em lote e meça:

```py
gravado = pd.DataFrame(
    {"pedido": [1, 2, 3, 4], "usos_7d": [3, 0, 5, 2]}
)  # o que o serviço usou
recalculado = pd.DataFrame({"pedido": [1, 2, 3, 4], "usos_7d": [3, 0, 4, 2]})  # a conta em lote
j = gravado.merge(recalculado, on="pedido", suffixes=("_ar", "_lote"), validate="one_to_one")
diferentes = j[j["usos_7d_ar"] != j["usos_7d_lote"]]
print(f"diferentes: {len(diferentes)} de {len(j)} ({len(diferentes) / len(j):.0%})")
print(diferentes.to_string(index=False))
```

```text
diferentes: 1 de 4 (25%)
 pedido  usos_7d_ar  usos_7d_lote
      3           5             4
```

Uma [feature store](/conceitos/feature-store) é um sistema que guarda definição, histórico e valor atual num lugar só, para os dois lados lerem dele. Antes de adotar uma, veja se a função compartilhada não basta.

## Testes de disponibilidade no instante da decisão

Um atributo pode estar certo e **não ter chegado**. O teste pega cada exemplo do treino e pergunta: todo evento usado **já tinha chegado** naquele instante?

```py
ev = pd.DataFrame({"id": [1, 2, 3],
                   "ocorreu": pd.to_datetime(["2026-03-10", "2026-03-13", "2026-03-14"]),
                   "chegou":  pd.to_datetime(["2026-03-10", "2026-03-13", "2026-03-17"])})
decisao = pd.Timestamp("2026-03-15")

def do_futuro(ev, decisao, so_ocorrencia):
    usados = ev[ev["ocorreu"] < decisao]
    if not so_ocorrencia:
        usados = usados[usados["chegou"] < decisao]
    return usados.loc[usados["chegou"] >= decisao, "id"].tolist()

print("filtrando só pela ocorrência, vazam:", do_futuro(ev, decisao, True))
print("filtrando também pela chegada:      ", do_futuro(ev, decisao, False))
```

```text
filtrando só pela ocorrência, vazam: [3]
filtrando também pela chegada:       []
```

Um segundo teste: **apague o futuro** e recalcule. Se o atributo do dia 15 muda quando você remove tudo o que chegou depois do dia 15, ele estava olhando para a frente.

| Diferença | Sintoma |
| --- | --- |
| Definição | Erro constante, desde o primeiro dia |
| Dado atrasado | Pior nos casos recentes |
| Valor padrão | Zero de um lado, vazio do outro |
| Fuso | Erros perto da meia-noite |

> [!sim] Rode em sombra antes de ligar
>
> Deixe o modelo novo receber os pedidos reais **sem** agir. Em alguns dias, você terá atributos de produção para comparar com os do treino.

> [!nao] Culpar o modelo primeiro
>
> Nota ruim no ar e boa no teste? Antes de treinar de novo, compare **os atributos** de cem pedidos. É mais rápido e, muitas vezes, é a causa.

> [!atencao] Grave o que o modelo viu
>
> Salvar o pedido não basta, porque o banco muda depois. Guarde o **vetor de atributos** usado, a versão deles e a do modelo. Sem isso, a pergunta “por que ele decidiu assim naquele dia?” fica sem resposta.

> [!definicao]
>
> **Governança de modelos** é o conjunto de regras sobre **origem**, **aprovação** e **histórico**: de onde veio cada peça, quem autorizou a publicação, com que provas, e como desfazer.

> [!analogia] O passaporte
>
> Para cruzar a fronteira, não basta você dizer quem é. O passaporte mostra **onde** foi emitido, tem **carimbos** de quem conferiu e em que dia, e uma validade. Se algo dá errado, dá para saber por qual fronteira a pessoa passou. Um modelo sem passaporte até viaja, só que ninguém consegue explicar como chegou.

```animacao
passaporte-do-modelo-ml
```

## Origem e licença dos pesos

“Aberto para baixar” é diferente de “livre para usar”. Antes de adotar pesos prontos, anote:

| Pergunta | Por quê |
| --- | --- |
| Quem publicou, e em qual endereço? | Há cópias alteradas com nome parecido |
| Qual **revisão** exata? | O dono pode trocar os arquivos |
| Qual a licença, e ela permite uso comercial? | Algumas proíbem, ou limitam por tamanho da empresa |
| Exige aviso, crédito ou repasse da mesma licença? | A obrigação segue para o seu produto |
| Com que dados foi treinado? | Pode haver restrição herdada |

A licença mora em cada peça: pesos, código, dados e tokenizer podem ter licenças **diferentes**. Um inventário simples, conferido por código, evita surpresas. A regra da empresa abaixo é só um exemplo:

```py
pecas = [
    {
        "nome": "SmolLM2-135M-Instruct",
        "revisao": "12fd25f77366",
        "licenca": "apache-2.0",
        "papel": "base",
    },
    {"nome": "adaptador-tickets", "revisao": "v3", "licenca": "interna", "papel": "adaptador"},
    {"nome": "corpus-do-blog", "revisao": None, "licenca": "cc-by-nc-4.0", "papel": "dados"},
]
PERMITIDAS = {
    "apache-2.0",
    "mit",
    "interna",
}  # decidido com o jurídico, e não pelo time de dados
for p in pecas:
    faltas = [
        f
        for f, ok in (
            ("licença a revisar: " + p["licenca"], p["licenca"] in PERMITIDAS),
            ("sem revisão fixa", p["revisao"]),
        )
        if not ok
    ]
    print(f"{p['nome']:<22} {'ok' if not faltas else 'BLOQUEIA: ' + '; '.join(faltas)}")
```

```text
SmolLM2-135M-Instruct  ok
adaptador-tickets      ok
corpus-do-blog         BLOQUEIA: licença a revisar: cc-by-nc-4.0; sem revisão fixa
```

O `nc` quer dizer *non-commercial*. Se o produto é pago, essa peça precisa sair ou ser negociada. Na dúvida sobre licença, quem responde é um advogado.

## Critérios de aprovação e responsáveis

Aprovar por sensação funciona até o primeiro desentendimento. Escreva os critérios **antes** de ver os números, e deixe o código conferir o que é de conferir:

```py
CRITERIOS = {  # escritos antes do treino
    "ganho sobre a versão atual": lambda n, a: n["ap"] - a["ap"] >= 0.01,
    "nenhum grupo piora mais de 2 pontos": lambda n, a: all(
        n["grupos"][g] >= a["grupos"][g] - 0.02 for g in a["grupos"]
    ),
    "p95 até 80 ms": lambda n, a: n["p95_ms"] <= 80,
    "ficha preenchida": lambda n, a: bool(n["ficha"]),
}
atual = dict(ap=0.58, grupos={"pequenas": 0.55, "grandes": 0.63}, p95_ms=35, ficha=True)
novo = dict(ap=0.61, grupos={"pequenas": 0.62, "grandes": 0.57}, p95_ms=41, ficha=True)
for nome, regra in CRITERIOS.items():
    print("passa" if regra(novo, atual) else "FALHA", "|", nome)
```

```text
passa | ganho sobre a versão atual
FALHA | nenhum grupo piora mais de 2 pontos
passa | p95 até 80 ms
passa | ficha preenchida
```

A média subiu três pontos, e as empresas **grandes** perderam seis. Sem o segundo critério, isso seria descoberto por uma reclamação.

O código barra, e a **pessoa** aprova. Três papéis bastam para uma equipe pequena:

- **Quem treina** propõe e escreve a ficha.
- **Quem usa** confirma que o ganho importa para o trabalho dele.
- **Quem opera** confirma que dá para monitorar e voltar atrás.

Quem treinou não aprova sozinho o próprio modelo.

## Histórico das versões e rollback

**Rollback** é voltar para a versão anterior. No MLflow, a produção não procura “a versão 7”: ela procura um **apelido** (*alias*). Publicar é mover o apelido, e voltar é movê-lo de novo:

```py
import json, logging, mlflow, numpy as np
from datetime import datetime
from sklearn.dummy import DummyClassifier

for nome in ("mlflow", "alembic"):
    logging.getLogger(nome).setLevel(logging.ERROR)
mlflow.set_tracking_uri("sqlite:///mlflow.db")
mlflow.set_experiment("inatividade")
for resposta in (0, 1):  # dois modelos de brinquedo: um diz 0, outro diz 1
    with mlflow.start_run():
        m = DummyClassifier(strategy="constant", constant=resposta).fit([[0], [0]], [0, 1])
        mlflow.sklearn.log_model(
            m,
            name="modelo",
            registered_model_name="inatividade",
            pip_requirements=["scikit-learn"],
            input_example=np.zeros((1, 1)),
        )

cliente, historico = mlflow.MlflowClient(), []

def publicar(versao, por, motivo):
    try:
        antes = str(cliente.get_model_version_by_alias("inatividade", "producao").version)
    except mlflow.exceptions.MlflowException:
        antes = None
    cliente.set_registered_model_alias("inatividade", "producao", versao)
    historico.append({"de": antes, "para": versao, "por": por, "motivo": motivo})

prever = lambda: mlflow.pyfunc.load_model("models:/inatividade@producao").predict(
    np.zeros((1, 1))
)[
    0
]  # sem citar a versão

publicar("1", "Ana", "primeira versão")
print("em uso, responde:", prever())
publicar("2", "Ana", "ganho de 3 pontos na validação")
print("em uso, responde:", prever())
publicar("1", "Beto", "queda em empresas grandes")
print("em uso, responde:", prever())
for h in historico:
    print(h)
```

```text
Successfully registered model 'inatividade'.
Created version '1' of model 'inatividade'.
Registered model 'inatividade' already exists. Creating a new version of this model...
Created version '2' of model 'inatividade'.
em uso, responde: 0
em uso, responde: 1
em uso, responde: 0
{'de': None, 'para': '1', 'por': 'Ana', 'motivo': 'primeira versão'}
{'de': '1', 'para': '2', 'por': 'Ana', 'motivo': 'ganho de 3 pontos na validação'}
{'de': '2', 'para': '1', 'por': 'Beto', 'motivo': 'queda em empresas grandes'}
```

A última linha do histórico vale tanto quanto a primeira. Quem chegar no ano que vem saberá que a versão 2 foi tentada, e **por que** saiu.

Atenção: mudar o apelido não troca o modelo que já está na memória do serviço. Ele precisa recarregar, ou ser reiniciado. O caminho completo está em [implantar modelos](/conceitos/implantar-modelos).

> [!sim] Ensaie a volta
>
> Faça um rollback de verdade, num dia calmo, com o relógio na mão. O número que importa é quanto tempo leva, e quem sabe fazer às três da manhã.

> [!nao] Apagar a versão antiga para economizar
>
> Ela é o seu plano B. Guarde ao menos as duas últimas que funcionaram, com tudo de que precisam para rodar.

> [!atencao] Nem tudo volta com o modelo
>
> Se a versão nova exigiu uma coluna a mais no banco, ou outro índice de busca, voltar só o modelo quebra tudo. Anote, em cada versão, com quais dados, prompt e esquema ela funciona.

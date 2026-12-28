> [!definicao]
>
> **Implantar** é levar uma versão nova até quem usa. Com modelos, o perigo é diferente: ele pode responder rápido, sem nenhum erro no registro, e estar **errado**.

> [!analogia] A nova linha de ônibus
>
> Antes de trocar a rota, a empresa manda um ônibus **vazio** pelo caminho novo, atrás do antigo, e cronometra. Depois, **alguns** passageiros usam a linha nova. Se der certo, abre para todos. Os ônibus antigos ficam uns dias na garagem, abastecidos. E voltar atrás é voltar **tudo**: a rota, a placa e o horário. Placa velha em rota nova deixa gente no ponto errado.

```animacao
nova-linha-de-onibus-ml
```

## Docker, registro de imagens e configuração

A **imagem** Docker leva o código, o Python e as bibliotecas nas versões certas. O [Dockerfile para Python](/conceitos/dockerfile-para-python) explica cada linha. Este é um ponto de partida, e **não foi construído** aqui:

```dockerfile
FROM python:3.14-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir --require-hashes -r requirements.txt
COPY servico.py .
RUN useradd --system modelo
USER modelo
EXPOSE 8000
CMD ["uvicorn", "servico:app", "--host", "0.0.0.0", "--port", "8000"]
```

A imagem vai para um **registro de imagens** e é chamada pelo **digest**, a impressão digital do conteúdo. Uma etiqueta como `latest` pode apontar para outra coisa amanhã.

E o modelo, vai dentro da imagem?

| | Dentro da imagem | Buscado ao ligar |
| --- | --- | --- |
| Começa a atender | Mais rápido | Depois de baixar |
| Trocar o modelo | Nova imagem | Muda a configuração |
| Combina com | Modelos pequenos | Modelos grandes, ou trocados com frequência |

Nos dois casos, confira o hash antes de carregar. E o que muda entre teste e produção fica na **configuração**, fora do código: endereço, limiar, prazo e versão. Senhas vão em um cofre de segredos.

## Shadow, canário e blue-green

- **Shadow** (sombra): cada pedido vai também ao modelo novo, e a resposta dele é só **guardada**. Mostra erros, tempo e diferenças, sem risco para quem usa. Não mostra a reação das pessoas.
- **Canário**: uma fração pequena recebe o novo. Se os números seguram, a fração cresce.
- **Blue-green**: dois ambientes completos. A chave vira de uma vez, e volta de uma vez.

O canário deve ser **fixo por pessoa**. Quem sorteia a cada pedido mostra duas respostas diferentes à mesma conta:

```py
import hashlib, numpy as np

def fatia(conta, teste="canario-2"):
    return int(hashlib.sha256(f"{teste}:{conta}".encode()).hexdigest(), 16) % 100

def versao(conta, porcento):
    return "novo" if fatia(conta) < porcento else "atual"

contas = [f"conta-{i}" for i in range(5000)]
for p in (5, 25, 100):
    print(
        f"canário em {p:>3}%: {sum(versao(c, p) == 'novo' for c in contas) / 50:.1f}% das contas"
    )
print(
    "quem estava nos 5% continua nos 25%:",
    all(versao(c, 25) == "novo" for c in contas if versao(c, 5) == "novo"),
)

r = np.random.default_rng(71)
atual = r.beta(2, 5, 5000)  # shadow: os dois scores, lado a lado
novo = np.clip(atual + r.normal(0, 0.03, 5000) + 0.08 * (np.arange(5000) % 10 == 0), 0, 1)
troca = (atual >= 0.5) != (novo >= 0.5)
print(
    f"shadow: decisões diferentes em {troca.mean():.1%} | nas contas do grupo especial: {troca[::10].mean():.1%}"
)
```

```text
canário em   5%: 5.4% das contas
canário em  25%: 25.3% das contas
canário em 100%: 100.0% das contas
quem estava nos 5% continua nos 25%: True
shadow: decisões diferentes em 2.9% | nas contas do grupo especial: 10.4%
```

O shadow mostrou que a diferença não está espalhada: um grupo em cada dez contas mudou mais que os outros. Esse é o grupo para olhar antes de abrir a porta.

Defina **antes** o que faz o canário parar: erros, p95, taxa de decisões e uma métrica do negócio. E lembre que 5% de poucas pessoas é pouca gente: talvez o canário só pegue desastres. Os detalhes de infraestrutura estão em [estratégias de deploy](/conceitos/estrategias-de-deploy) e [canary no Kubernetes](/conceitos/canary-no-kubernetes).

## Reversão de modelo, prompt, índice e schema

Voltar só o modelo pode **piorar**. O prompt novo foi escrito para o modelo novo. O índice de busca foi criado com um modelo de embedding, e a pergunta precisa usar o mesmo. A saída segura é tratar o conjunto como uma coisa só, um **manifesto**:

```py
versoes = {
    "r41": {
        "modelo": "clf-7",
        "prompt": "p-12",
        "embedding": "emb-a",
        "indice": "docs-a-0310",
        "schema": 3,
    },
    "r42": {
        "modelo": "clf-8",
        "prompt": "p-13",
        "embedding": "emb-b",
        "indice": "docs-b-0402",
        "schema": 4,
    },
}
indices = {
    "docs-a-0310": {"embedding": "emb-a", "no_ar": True},
    "docs-b-0402": {"embedding": "emb-b", "no_ar": True},
}
banco_aceita = {3, 4}  # o banco entende os dois formatos

def conferir(m):
    i, e = indices[m["indice"]], []
    if not i["no_ar"]:
        e.append("o índice foi apagado")
    if i["embedding"] != m["embedding"]:
        e.append("a pergunta e o índice usam embeddings diferentes")
    if m["schema"] not in banco_aceita:
        e.append("o banco não aceita mais esse schema")
    return e or ["pode ir"]

print("voltar para r41:           ", conferir(versoes["r41"]))
print("voltar só o embedding:     ", conferir({**versoes["r42"], "embedding": "emb-a"}))
indices["docs-a-0310"]["no_ar"] = False
banco_aceita = {4}
print("r41 depois de “limpar tudo”:", conferir(versoes["r41"]))
```

```text
voltar para r41:            ['pode ir']
voltar só o embedding:      ['a pergunta e o índice usam embeddings diferentes']
r41 depois de “limpar tudo”: ['o índice foi apagado', 'o banco não aceita mais esse schema']
```

A última linha é a armadilha: alguém economizou espaço e apagou o caminho de volta. Regras simples:

- Guarde a versão anterior **inteira** e no ar até a nova provar que ficou.
- Mude o banco em duas etapas: primeiro aceite o formato novo **e** o velho. Só depois remova o velho.
- Ensaie a volta. Um botão nunca apertado é um palpite.
- Reverter não desfaz o que já foi enviado. Anote quais respostas saíram da versão ruim.

> [!sim] Deixe a volta mais fácil que a ida
>
> De madrugada, quem está de plantão precisa de um comando, e não de uma reunião.

> [!nao] Trocar modelo, prompt e índice em três deploys soltos
>
> Entre um e outro, o serviço roda uma combinação que ninguém testou.

> [!atencao] O shadow dobra a conta
>
> Cada pedido passa por dois modelos. Mande uma amostra se o custo pesar, e nunca deixe o modelo em sombra **executar** ações: ele só calcula. Dois modelos mandando o mesmo e-mail é um incidente.

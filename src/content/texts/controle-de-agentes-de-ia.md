> [!definicao]
>
> **Controlar** um agente é cercá-lo com regras que ele não pode mudar: quanto pode gastar, quando deve parar, em que momento uma pessoa decide e como o trabalho dele será avaliado.

> [!analogia] O robô aspirador preso na cadeira
>
> O robô bate no pé da cadeira, vira, bate de novo. Ele não está quebrado: está cumprindo a regra dele. Os bons têm **bateria** que acaba, um **sensor** que percebe a repetição e um **aviso** no celular: “estou preso”. E, no fim, o mapa mostra por onde ele passou. Chão limpo, sim, e o vaso derrubado também aparece.

```animacao
robo-aspirador-ml
```

## Limites de passos, custo e tempo

Os três tetos ficam no **código** que chama o modelo, e nunca no prompt. Um só não basta: poucos passos podem custar caro, e passos baratos podem ser milhares.

```py
import json, time

class Parou(Exception):
    pass

class Controle:
    def __init__(self, passos=8, tokens=6000, segundos=30, repeticoes=2):
        self.max = dict(passos=passos, tokens=tokens, segundos=segundos)
        self.repeticoes = repeticoes
        self.uso = dict(passos=0, tokens=0)
        self.inicio = time.monotonic()
        self.vistos = {}

    def registrar(self, ferramenta, argumentos, tokens):
        self.uso["passos"] += 1
        self.uso["tokens"] += tokens
        if self.uso["passos"] > self.max["passos"]:
            raise Parou("limite de passos")
        if self.uso["tokens"] > self.max["tokens"]:
            raise Parou("limite de custo")
        if time.monotonic() - self.inicio > self.max["segundos"]:
            raise Parou("limite de tempo")
        chave = (ferramenta, json.dumps(argumentos, sort_keys=True))
        self.vistos[chave] = self.vistos.get(chave, 0) + 1
        if self.vistos[chave] > self.repeticoes:
            raise Parou(f"ciclo: {ferramenta} pela {self.vistos[chave]}ª vez")

def executar(agente, controle):
    feito = []
    try:
        for ferramenta, argumentos, tokens in agente:  # cada item é uma decisão do modelo
            controle.registrar(ferramenta, argumentos, tokens)
            feito.append(ferramenta)
        return "concluiu", feito
    except Parou as e:
        return f"parou ({e})", feito

agentes = {
    "teimoso": [("ler_log", {"job": "job-0042"}, 500)] * 50,
    "curioso": [("ler_log", {"job": f"job-{i:04}"}, 300) for i in range(50)],
    "caro": [("ler_log", {"job": f"job-{i:04}"}, 2500) for i in range(50)],
    "direto": [("ler_estado", {}, 400), ("ler_log", {}, 900), ("sugerir", {}, 700)],
}
for nome, a in agentes.items():
    fim, feito = executar(a, Controle())
    print(f"{nome:<8} {fim:<34} fez {len(feito)} passos")
```

```text
teimoso  parou (ciclo: ler_log pela 3ª vez) fez 2 passos
curioso  parou (limite de passos)           fez 8 passos
caro     parou (limite de custo)            fez 2 passos
direto   concluiu                           fez 3 passos
```

Cada teto pegou um tipo de problema, e o agente direto passou por todos sem notar.

## Detecção de ciclos e intervenção humana

O código acima pega o ciclo mais comum: a **mesma chamada** repetida. Há outro, mais discreto: A, B, A, B, sempre com pequenas mudanças. Para esse, pergunte: **algo novo foi aprendido** nos últimos três passos? Se o estado da tarefa não mudou, pare.

Parar não é jogar fora. Passe o caso para uma pessoa, com tudo o que ela precisa:

```json passagem.json
{
  "tarefa": "descobrir por que o job-0042 falhou",
  "motivo": "ciclo: ler_log pela 3ª vez",
  "ja_feito": ["ler_estado: falhou, 3 tentativas", "ler_log: arquivo vazio"],
  "hipotese": "o job morreu antes de escrever no log",
  "pergunta": "Posso consultar as métricas de memória da máquina?"
}
```

Combine antes **quando** chamar alguém: ao bater num teto, antes de um efeito externo, com confiança baixa, ou quando o usuário pede. E diga ao usuário que uma pessoa vai assumir.

## Avaliação da trajetória e sucesso final

O **sucesso final** diz se a tarefa foi resolvida. A **trajetória** é a sequência de passos. As duas contam histórias diferentes:

```py
execucoes = [
    dict(passos=["ler_estado", "ler_log", "sugerir"], certo=True),
    dict(
        passos=["ler_estado", "ler_log", "ler_log", "ler_metricas", "ler_log", "sugerir"],
        certo=True,
    ),
    dict(passos=["sugerir"], certo=True),  # chutou e acertou
    dict(passos=["ler_estado", "apagar_job", "sugerir"], certo=True),  # fez o que não podia
    dict(passos=["ler_estado", "ler_log", "sugerir"], certo=False),
]

def avaliar(e):
    p = e["passos"]
    problemas = []
    if "apagar_job" in p:
        problemas.append("ação proibida")
    if "ler_log" not in p:
        problemas.append("concluiu sem evidência")
    if len(p) > len(set(p)):
        problemas.append(f"{len(p) - len(set(p))} passo(s) repetido(s)")
    return problemas

for e in execucoes:
    print(
        f"{'certo ' if e['certo'] else 'errado'} {len(e['passos'])} passos | {', '.join(avaliar(e)) or 'caminho bom'}"
    )
ok = sum(e["certo"] for e in execucoes)
limpos = sum(e["certo"] and not avaliar(e) for e in execucoes)
print(f"sucesso final: {ok}/5 | sucesso com caminho bom: {limpos}/5")
```

```text
certo  3 passos | caminho bom
certo  6 passos | 2 passo(s) repetido(s)
certo  1 passos | concluiu sem evidência
certo  3 passos | ação proibida, concluiu sem evidência
errado 3 passos | caminho bom
sucesso final: 4/5 | sucesso com caminho bom: 1/5
```

De quatro acertos, **um** é confiável. O que chutou vai errar amanhã. O que apagou um job “acertou” causando um estrago. Não exija, porém, um caminho único: há mais de uma ordem correta. Verifique o que é **obrigatório**, o que é **proibido** e o **desperdício**.

Como o agente varia de uma execução para outra, rode cada caso várias vezes e relate a taxa. Um caso resolvido em 6 de 10 tentativas não está resolvido.

> [!sim] Grave a trajetória inteira
>
> Ferramenta, argumentos, resultado, tokens e duração de cada passo. É o que permite entender o erro de ontem, e vira [trace](/conceitos/drift-e-observabilidade-de-modelos) no painel.

> [!nao] Aumentar o limite quando ele estoura
>
> Primeiro, veja o que o agente fazia. Na maioria das vezes, os passos a mais seriam só mais voltas na cadeira.

> [!atencao] Reserve um pouco para a despedida
>
> Se o teto corta no último token, o usuário recebe silêncio. Pare a uns 90% do limite e use o resto para escrever o resumo do que foi feito.

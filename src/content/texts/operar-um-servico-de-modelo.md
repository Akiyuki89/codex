> [!definicao]
>
> **Operar** um serviço de modelo é cuidar dos momentos difíceis: quando ele **liga**, quando chega **gente demais**, quando o modelo **falha** e quando ele **desliga**.

> [!analogia] A piscina do clube
>
> De manhã, o portão só abre depois de encher, tratar a água e o salva-vidas testar. A piscina tem **lotação**: na placa, 40 pessoas. A de número 41 ouve “volte em dez minutos”, o que é melhor que entrar e ninguém conseguir nadar. Chuva? Há o salão de jogos, o **plano B**. Na hora de fechar, o apito toca: ninguém mais entra, e quem está dentro sai com calma.

```animacao
piscina-do-clube-ml
```

## Readiness, aquecimento e encerramento

São duas perguntas diferentes:

- **Vivo?** (*liveness*) O processo responde? Se não, reinicie.
- **Pronto?** (*readiness*) Já pode receber pedidos? Se não, **não mande** pedidos, e não reinicie.

Um serviço de modelo pode estar vivo e longe de pronto: carregar os pesos leva de segundos a minutos. E a **primeira** previsão costuma ser lenta, porque ainda há coisas sendo preparadas. O **aquecimento** faz uma previsão de mentira antes de abrir as portas.

O serviço abaixo junta as ideias do artigo. O modelo é uma pausa de 100 ms, para os números serem previsíveis:

```py servico.py
import asyncio, time
from contextlib import asynccontextmanager
from fastapi import FastAPI, Header, Request, Response

VAGAS, ESPERA = 2, 4  # atendendo ao mesmo tempo, e na fila

def modelo(x):
    time.sleep(0.1)
    return x * 2  # faz o papel da previsão

@asynccontextmanager
async def ciclo(app):
    time.sleep(1.0)  # carregar os pesos
    modelo(0)  # aquecimento
    app.state.vagas, app.state.dentro, app.state.vencidos = asyncio.Semaphore(VAGAS), 0, 0
    yield
    print("desligando: pedidos em andamento já terminaram", flush=True)

app = FastAPI(lifespan=ciclo)

@app.get("/pronto")
def pronto():
    return {"pronto": True}  # só responde depois do lifespan

@app.get("/prever")
async def prever(
    x: int, request: Request, resposta: Response, x_prazo_ms: int = Header(default=1000)
):
    s, chegou = request.app.state, time.monotonic()
    if s.dentro >= VAGAS + ESPERA:  # cheio: recusa JÁ
        resposta.status_code = 503
        resposta.headers["retry-after"] = "1"
        return {"erro": "lotado"}
    s.dentro += 1
    try:
        async with s.vagas:
            if (
                time.monotonic() - chegou
            ) * 1000 + 100 > x_prazo_ms:  # não dá mais tempo: nem começa
                s.vencidos += 1
                resposta.status_code = 504
                return {"erro": "prazo vencido na fila"}
            return {"y": await asyncio.to_thread(modelo, x)}
    finally:
        s.dentro -= 1
```

Ligue e desligue com um pedido no meio:

```py
import signal, subprocess, sys, time, threading
import httpx

URL = "http://127.0.0.1:8713"

def ligar():
    p = subprocess.Popen(
        [
            sys.executable,
            "-m",
            "uvicorn",
            "servico:app",
            "--port",
            "8713",
            "--log-level",
            "error",
            "--timeout-graceful-shutdown",
            "5",
        ],
        stdout=subprocess.PIPE,
        text=True,
    )
    tentativas = 0
    while True:
        try:
            httpx.get(URL + "/pronto")
            return p, tentativas
        except httpx.ConnectError:
            tentativas += 1
            time.sleep(0.1)

p, tentativas = ligar()
print("recusou conexões antes de ficar pronto:", tentativas > 5)
resposta = []
t = threading.Thread(target=lambda: resposta.append(httpx.get(URL + "/prever?x=21").json()))
t.start()
time.sleep(0.05)
p.send_signal(signal.SIGTERM)
t.join()
print("pedido que estava no meio:", resposta[0])
print(p.communicate()[0].strip())
```

```text
recusou conexões antes de ficar pronto: True
pedido que estava no meio: {'y': 42}
desligando: pedidos em andamento já terminaram
```

O **encerramento gracioso** tem uma ordem: parar de receber, terminar o que começou, sair. O `SIGTERM` é o aviso que o Docker e o [Kubernetes](/conceitos/deploy-sem-queda-no-kubernetes) mandam. Quem o ignora é morto no meio da resposta.

## Deadline, backpressure e limite de concorrência

O modelo atende 2 por vez, a 100 ms cada: **20 por segundo**, e nem um a mais. O que acontece quando chegam 12 juntos?

```py
import asyncio
from collections import Counter

async def rajada(n, prazo_ms):
    async with httpx.AsyncClient(timeout=5) as c:

        async def um(i):
            t = time.monotonic()
            r = await c.get(f"{URL}/prever?x={i}", headers={"x-prazo-ms": str(prazo_ms)})
            return r.status_code, time.monotonic() - t

        return await asyncio.gather(*(um(i) for i in range(n)))

p, _ = ligar()
for prazo in (1000, 250):
    r = asyncio.run(rajada(12, prazo))
    print(f"prazo {prazo} ms:", dict(sorted(Counter(s for s, _ in r).items())))
    print("   recusas em menos de 100 ms:", all(t < 0.1 for s, t in r if s == 503))
p.terminate()
p.wait()
```

```text
prazo 1000 ms: {200: 6, 503: 6}
   recusas em menos de 100 ms: True
prazo 250 ms: {200: 4, 503: 6, 504: 2}
   recusas em menos de 100 ms: True
```

Duas vagas mais quatro na fila: seis entram, e seis ouvem “lotado” **na hora** (503). Isso é [contrapressão](/conceitos/backpressure) (*backpressure*): avisar quem manda que é para ir mais devagar. Sem limite, os doze ficariam na fila, todos lentos, e os próximos também.

O **deadline**, ou prazo, viaja junto do pedido. Com 250 ms, os últimos da fila já não chegariam a tempo. O serviço nem começa, e a vaga fica para quem ainda pode ser atendido.

## Fallback determinístico e idempotência

O **fallback** é a resposta de reserva. **Determinístico** quer dizer: uma regra fixa, sem sorteio e sem depender de outro serviço que também pode cair. E a **idempotência** cuida de quem repete o pedido depois de um *timeout*:

```py
respostas = {}  # de verdade: Redis ou banco, com validade

def atender(chave, dias, modelo_no_ar=True):
    if chave in respostas:
        return {**respostas[chave], "repetido": True}
    if modelo_no_ar:
        r = {"avisar": dias * 0.07 >= 0.5, "origem": "modelo inatividade-1"}
    else:
        r = {"avisar": dias >= 10, "origem": "regra: 10 dias ou mais"}
    respostas[chave] = r
    return r

print(atender("pedido-1", 8))
print(atender("pedido-2", 8, modelo_no_ar=False))
print(atender("pedido-1", 8, modelo_no_ar=False))
```

```text
{'avisar': True, 'origem': 'modelo inatividade-1'}
{'avisar': False, 'origem': 'regra: 10 dias ou mais'}
{'avisar': True, 'origem': 'modelo inatividade-1', 'repetido': True}
```

O terceiro pedido repetiu o primeiro, com o modelo já fora do ar, e recebeu **a mesma resposta**. Sem a chave, a mesma conta teria “avisar” e “não avisar” no mesmo minuto. E guarde por pouco tempo as respostas de reserva: quando o modelo voltar, elas devem dar lugar às dele.

Nem todo caso aceita reserva. Se uma decisão errada custa caro, a resposta certa é “não sei agora”, encaminhada a uma pessoa.

> [!sim] Meça quanto tempo o plano B ficou ligado
>
> Um fallback silencioso pode virar o modelo de fato por semanas, sem ninguém notar. Conte as respostas por `origem`.

> [!nao] Pôr o modelo na pergunta “vivo?”
>
> Se a previsão demora sob carga, o orquestrador acha que travou, reinicia, e a carga vai para os outros, que também “travam”.

> [!atencao] O limite certo sai do teste
>
> Mais concorrência só ajuda até o processador lotar. Dali em diante, cada pedido novo atrasa todos. A [prática de capacidade](/conceitos/pratica-achar-o-limite-do-servico) mostra como achar esse ponto.

> [!definicao]
>
> Neste projeto, você coloca o [projeto A](/conceitos/projeto-previsao-de-inatividade) ou o [C](/conceitos/projeto-copiloto-de-documentacao) numa **produção simulada** e o **quebra de propósito**: mensagens repetidas, atrasos, modelo fora do ar e uma versão ruim. Junta a etapa 12 às trilhas de [NestJS](/tecnologias/nestjs), [Docker](/tecnologias/docker) e [AWS](/tecnologias/aws).

> [!analogia] O ensaio geral do teatro
>
> Na véspera da estreia, a diretora apaga a luz no meio da cena. Depois, manda um ator “perder a voz”. O substituto entra? Alguém acha a lanterna? A plateia ainda não existe, e errar é **de graça**. Quem só ensaia quando tudo dá certo descobre os buracos na estreia.

```animacao
ensaio-geral-do-teatro-ml
```

## O que entregar

- [ ] Diagrama e responsabilidades de cada peça
- [ ] Objetivo de serviço (SLO) e orçamento, escritos **antes**
- [ ] Relatório dos quatro defeitos injetados
- [ ] Um *trace* completo, do pedido ao banco
- [ ] Canário com volta atrás ensaiada
- [ ] Custo por volume e a lista do que pode sair

**O que foi executado aqui:** a simulação em Python, com relógio de mentira. **O que não foi:** o Docker Compose, o NestJS e tudo da AWS. Essas partes seguem a documentação oficial e estão marcadas. A ponte real entre NestJS e Python roda em [NestJS na frente, Python atrás](/conceitos/topologia-nestjs-e-python).

## 1. As peças

```text
navegador → API NestJS → inferência Python        (resposta na hora, com prazo e plano B)
                 │
                 └→ fila → worker Python → PostgreSQL      (o que pode esperar)
                      └→ fila de mensagens com problema (DLQ)
```

| Peça | No computador | Na AWS | Só ela faz |
| --- | --- | --- | --- |
| API NestJS | contêiner | ECS, atrás de um balanceador | Identidade, limite, plano B |
| Inferência | contêiner | ECS, só na rede interna | O modelo |
| Worker | contêiner | ECS, sem endereço | Trabalho demorado |
| Fila | contêiner ou tabela | [SQS](/conceitos/dead-letter-queue) com DLQ | Guardar o que espera |
| Banco | contêiner | [RDS PostgreSQL](/conceitos/rds-e-aurora-postgresql) | Resultado, com chave única |
| Modelos e documentos | pasta | [S3](/conceitos/amazon-s3) | Arquivos com versão |

O começo do Compose, **não executado** (faltam os Dockerfiles, que estão na trilha de [Docker](/conceitos/dockerfile-para-python)):

```yaml compose.yaml
services:
  api:                                   # NestJS
    build: ./api
    ports: ["127.0.0.1:3000:3000"]
    environment: { MODELO_URL: "http://inferencia:8000", DATABASE_URL: "postgres://app:local@banco/app" }
    depends_on: { banco: { condition: service_healthy } }
  inferencia:                            # FastAPI: sem "ports", só a rede interna alcança
    build: ./inferencia
  worker:
    build: ./inferencia
    command: ["python", "worker.py"]
    depends_on: { banco: { condition: service_healthy } }
  banco:
    image: pgvector/pgvector:1.0.0-pg18-trixie
    environment: { POSTGRES_USER: app, POSTGRES_PASSWORD: local, POSTGRES_DB: app }
    healthcheck: { test: ["CMD-SHELL", "pg_isready -U app"], interval: 5s, retries: 10 }
```

Para o projeto C, confira **antes** se o RDS tem a extensão `vector` na versão de que você precisa. A documentação manda rodar `SHOW rds.extensions;` no banco ou consultar a tabela da sua versão do PostgreSQL.

## 2. O combinado, antes do teste

| Item | Combinado |
| --- | --- |
| SLO da resposta na hora | 99,5% dos pedidos com **alguma** resposta, do modelo ou da regra |
| SLO da fila | 95% dos trabalhos prontos em até 60 s |
| Efeito repetido | **Zero** avisos em dobro |
| Recuperação | Fila em dia até 5 min depois que o modelo volta |
| Orçamento | Definido por mês, com alerta em 80% |

## 3. A fila e o worker

A fila imita as duas regras do SQS: a mensagem lida fica **invisível** por um tempo, e depois de muitas leituras vai para a **DLQ**. A entrega é *pelo menos uma vez*, ou seja, pode repetir.

```py ensaio.py
import heapq, random, sqlite3

class Fila:
    def __init__(self, invisivel=30, max_leituras=5):
        self.f, self.n, self.dlq, self.inv, self.max = [], 0, [], invisivel, max_leituras

    def enviar(self, corpo, quando):
        self.n += 1
        heapq.heappush(self.f, (quando, self.n, {"corpo": corpo, "leituras": 0}))

    def receber(self, agora):
        while self.f and self.f[0][0] <= agora:
            _, i, m = heapq.heappop(self.f)
            m["leituras"] += 1
            if m["leituras"] > self.max:
                self.dlq.append(m["corpo"])
                continue
            heapq.heappush(self.f, (agora + self.inv, i, m))
            return i, m["corpo"]  # some por um tempo

    def apagar(self, i):
        self.f = [x for x in self.f if x[1] != i]
        heapq.heapify(self.f)

def modelo(corpo, agora, queda):
    if queda[0] <= agora < queda[1]:
        raise ConnectionError("modelo fora do ar")
    return 1 / (1 + 2.718 ** -(0.3 * corpo["dias"] - 3))  # corpo estragado dá KeyError

def ensaiar(idempotente=True, max_leituras=5, queda=(200, 290)):
    r = random.Random(104)
    fila = Fila(max_leituras=max_leituras)
    banco = sqlite3.connect(":memory:")
    banco.execute("create table resultado (job text primary key, score real, pronto real)")
    criado, avisos = {}, []
    for j in range(1000):
        t = r.uniform(0, 600)
        criado[f"j{j}"] = t
        corpo = (
            {"job": f"j{j}", "dias": r.randint(0, 20)}
            if r.random() > 0.004
            else {"job": f"j{j}"}
        )  # 0,4% estragadas
        fila.enviar(corpo, t + (r.uniform(20, 50) if r.random() < 0.05 else 0))  # 5% atrasam
        if r.random() < 0.05:
            fila.enviar(corpo, t + r.uniform(0, 5))  # 5% repetem
    agora = 0.0
    while fila.f and agora < 3000:
        if not (lida := fila.receber(agora)):
            agora += 0.1
            continue
        i, c = lida
        agora += 0.3  # tempo de trabalho
        try:
            score = modelo(c, agora, queda)
        except (ConnectionError, KeyError):
            continue  # não apaga: volta depois
        nova = banco.execute(
            "insert or ignore into resultado values (?,?,?)", (c["job"], score, agora)
        ).rowcount
        if nova or not idempotente:
            avisos.append(c["job"])  # o efeito: um e-mail
        fila.apagar(i)
    espera = sorted(
        (p - criado[j], j, p) for j, p in banco.execute("select job, pronto from resultado")
    )
    atraso = round(
        max((p for e, _, p in espera if e > 60), default=queda[1]) - queda[1]
    )  # último atrasado
    return (
        f"prontos {len(espera)} | na DLQ {len({c['job'] for c in fila.dlq})} | avisos em dobro {len(avisos) - len(set(avisos))}"
        f" | em 60 s {sum(e <= 60 for e, *_ in espera) / 1000:.1%} | em dia após {atraso} s"
    )

print("sem queda:      ", ensaiar(queda=(0, 0)))
print("queda de 90 s:  ", ensaiar())
```

```text
sem queda:       prontos 997 | na DLQ 3 | avisos em dobro 0 | em 60 s 99.7% | em dia após 0 s
queda de 90 s:   prontos 997 | na DLQ 3 | avisos em dobro 0 | em 60 s 88.6% | em dia após 80 s
```

## 4. Os defeitos, um de cada vez

```py ensaio.py
print("sem chave única:", ensaiar(idempotente=False))
print("só 2 leituras:  ", ensaiar(max_leituras=2))
```

```text
sem chave única: prontos 997 | na DLQ 3 | avisos em dobro 44 | em 60 s 88.6% | em dia após 80 s
só 2 leituras:   prontos 907 | na DLQ 93 | avisos em dobro 0 | em 60 s 90.4% | em dia após 38 s
```

- **Mensagem estragada:** três trabalhos vieram sem o campo `dias`. Falharam em todas as tentativas e pararam na DLQ, sem travar os outros.
- **Repetição:** sem a chave única, 44 pessoas receberam o aviso duas vezes. Com ela, nenhuma.
- **Queda do modelo:** nada se perdeu. A fila ficou em dia 80 segundos depois da volta. Mas só 88,6% saíram em 60 s, abaixo dos 95% combinados.
- **Desistir cedo demais:** com só 2 leituras, 90 trabalhos **bons** foram para a DLQ por causa da queda. O número “em 60 s” até **subiu**, porque quem desiste não ocupa o worker. Olhe sempre a DLQ junto.

A conta a guardar: *tempo invisível × número de leituras* precisa ser **maior** que a queda que você quer aguentar. Aqui, 30 s × 5 = 150 s.

No PostgreSQL, a proteção é `INSERT … ON CONFLICT DO NOTHING`, na **mesma transação** que registra o efeito a enviar. É a ideia do [outbox](/conceitos/outbox-e-inbox-no-postgresql).

E o pedido que não pode esperar? Ele ganha **prazo** e **plano B**. Depois de algumas falhas seguidas, a API para de insistir por um tempo, com um [disjuntor](/conceitos/circuit-breaker):

```py planob.py
def atender(pedidos, queda, com_disjuntor):
    falhas, aberto_ate, origem, espera = 0, -1, {"modelo": 0, "regra": 0}, []
    for t, dias in pedidos:
        if com_disjuntor and t < aberto_ate:
            origem["regra"] += 1
            espera.append(0.001)
            continue
        try:
            modelo({"dias": dias}, t, queda)
            falhas = 0
            origem["modelo"] += 1
            espera.append(0.02)
        except ConnectionError:
            falhas += 1
            origem["regra"] += 1
            espera.append(0.3)  # esperou o prazo inteiro
            if falhas >= 5:
                aberto_ate = t + 10  # 10 s sem insistir
    lentos = sum(e >= 0.3 for e in espera)
    return origem, f"{lentos} pedidos esperaram o prazo inteiro"

r = random.Random(1)
pedidos = sorted((r.uniform(0, 600), r.randint(0, 20)) for _ in range(5000))
for d in (False, True):
    print("com disjuntor:" if d else "sem disjuntor:", *atender(pedidos, (200, 290), d))
```

```text
sem disjuntor: {'modelo': 4232, 'regra': 768} 768 pedidos esperaram o prazo inteiro
com disjuntor: {'modelo': 4222, 'regra': 778} 13 pedidos esperaram o prazo inteiro
```

Todos os pedidos tiveram resposta. A coluna `regra` precisa aparecer no painel: sem ela, 90 segundos de modelo fora do ar passariam por normalidade.

## 5. Um pedido, do começo ao fim

Um *trace* junta os passos de um pedido por um número comum, o `trace_id`, que viaja no cabeçalho HTTP e **dentro da mensagem** da fila. Em produção, use o [OpenTelemetry](/conceitos/drift-e-observabilidade-de-modelos). A estrutura é esta:

```py trace.py
import uuid

trilha, relogio = [], [0.0]

class Passo:
    def __init__(self, nome, trace, pai=None, **dados):
        self.nome, self.trace, self.pai, self.dados, self.id = (
            nome,
            trace,
            pai,
            dados,
            len(trilha),
        )
        trilha.append(self)

    def __enter__(self):
        self.ini = relogio[0]
        return self

    def __exit__(self, *_):
        self.fim = relogio[0]

def passar(ms):
    relogio[0] += ms

tid = uuid.UUID(int=random.Random(7).getrandbits(128)).hex
with Passo("POST /recalcular", tid, tenant="acme") as api:
    passar(3)
    with Passo("fila: enviar", tid, api):
        passar(8)
mensagem = {"job": "j7", "dias": 14, "trace": tid, "pai": api.id}  # o contexto vai junto
passar(420)
with Passo("worker: processar", mensagem["trace"], trilha[mensagem["pai"]], leitura=1) as w:
    with Passo("modelo: prever", tid, w, versao="inatividade-1"):
        passar(18)
    with Passo("banco: gravar", tid, w):
        passar(5)
print("trace", tid[:12])
for p in trilha:
    nivel = 0
    q = p
    while q.pai:
        nivel += 1
        q = q.pai
    print(
        f"{'  ' * nivel}{p.nome:<{24 - 2 * nivel}}{p.ini:>6.0f} ms  +{p.fim - p.ini:<4.0f}{p.dados or ''}"
    )
```

```text
trace 6513270e269e
POST /recalcular             0 ms  +11  {'tenant': 'acme'}
  fila: enviar               3 ms  +8   
  worker: processar        431 ms  +23  {'leitura': 1}
    modelo: prever         431 ms  +18  {'versao': 'inatividade-1'}
    banco: gravar          449 ms  +5
```

O trabalho levou 34 ms de computador, e o cliente esperou perto de meio segundo. O tempo estava **parado na fila**, e só o trace mostra isso.

## 6. Canário e volta atrás

A versão 2 está **degradada**: responde rápido e sem erro, com notas altas demais. O balanceador ficaria satisfeito. Por isso, o canário compara também o **comportamento**:

```py canario.py
def v1(dias):
    return 1 / (1 + 2.718 ** -(0.3 * dias - 3))

def v2(dias):
    return 1 / (1 + 2.718 ** -(0.3 * dias - 1))  # defeito: um número trocado

def canario(nova, fatia=0.10, minimo=300, limite=0.05):
    r = random.Random(105)
    viu, avisou = {"v1": 0, "nova": 0}, {"v1": 0, "nova": 0}
    for n in range(1, 20_001):
        dias = r.randint(0, 20)
        quem = "nova" if r.random() < fatia else "v1"
        viu[quem] += 1
        avisou[quem] += (nova if quem == "nova" else v1)(dias) >= 0.5
        if viu["nova"] >= minimo:
            a, b = avisou["v1"] / viu["v1"], avisou["nova"] / viu["nova"]
            folga = (
                3 * (a * (1 - a) / viu["v1"] + b * (1 - b) / viu["nova"]) ** 0.5
            )  # vaivém esperado
            if abs(b - a) > limite + folga:
                return f"VOLTOU no pedido {n}: avisa {b:.0%} contra {a:.0%}. {viu['nova']} pedidos afetados"
    return f"promovida: avisa {b:.0%} contra {a:.0%}, em {viu['nova']} pedidos"

print("versão degradada:", canario(v2))
print("versão boa:      ", canario(lambda d: v1(d + 0.1)))
```

```text
versão degradada: VOLTOU no pedido 2830: avisa 82% contra 52%. 300 pedidos afetados
versão boa:       promovida: avisa 53% contra 52%, em 2000 pedidos
```

No ECS, o canário é nativo (**não executado aqui**): você define a **porcentagem**, o **tempo de observação** e **alarmes do CloudWatch** que disparam a volta atrás. Os alarmes comuns olham erro e demora. Este defeito passaria por eles. Publique o “quanto avisa” como métrica própria e ponha o alarme nela.

**Ensaie a volta** antes de precisar: publique uma versão ruim de propósito, cronometre e escreva o tempo no relatório.

## 7. Quanto custa, e o que pode sair

Os preços abaixo são **inventados**, para mostrar o formato da conta. Troque pelos da calculadora da AWS, na sua região:

```py custo.py
FIXO = {
    "balanceador": 100,
    "API (2 tarefas)": 180,
    "inferência (2 tarefas)": 360,
    "worker": 90,
    "banco": 300,
}  # R$ por mês
VARIAVEL = 0.08  # R$ por mil previsões
enxuto = {"API + modelo (1 tarefa)": 180, "banco": 300}
print(f"{'previsões por mês':>18}{'completo':>12}{'por mil':>10}{'enxuto':>10}{'por mil':>10}")
for n in (10_000, 1_000_000, 50_000_000):
    a, b = (sum(f.values()) + VARIAVEL * n / 1000 for f in (FIXO, enxuto))
    linha = f"{n:>18_}{a:>12_.0f}{a / n * 1000:>10.2f}{b:>10_.0f}{b / n * 1000:>10.2f}"
    print(linha.replace("_", " ") + ("   (não aguenta)" if n > 10_000_000 else ""))
```

```text
 previsões por mês    completo   por mil    enxuto   por mil
            10 000       1 031    103.08       481     48.08
         1 000 000       1 110      1.11       560      0.56
        50 000 000       5 030      0.10     4 480      0.09   (não aguenta)
```

| Peça | Dá para tirar na escala pequena? |
| --- | --- |
| Worker e fila | Sim: uma tarefa agendada por noite calcula tudo |
| Inferência separada | Depende: junte até o modelo pesar ou mudar em outro ritmo |
| Segunda tarefa | Sim, se alguns minutos fora do ar forem aceitáveis |
| Banco gerenciado, chave única, plano B | **Não**. São baratos e evitam os piores estragos |

## O que concluir

- A arquitetura cumpriu o combinado nos avisos e na resposta com plano B. Na fila, uma queda de 90 segundos em dez minutos de teste derrubou o SLO. Ou se aceita isso por escrito, ou se paga por uma segunda inferência.
- A chave única custa uma linha e eliminou os avisos em dobro.
- O canário achou um defeito que nenhuma métrica de erro mostraria.
- Com 10 mil previsões por mês, quase todo o custo é **fixo**. A versão enxuta basta.

## O que falta para a versão completa

- [ ] Subir o Compose de verdade e repetir os quatro defeitos nele, derrubando contêineres
- [ ] Escrever a infraestrutura como código, com permissão mínima para cada serviço ([IAM](/conceitos/iam-na-aws))
- [ ] Segredos fora do código, cópia do banco **testada** e alerta de orçamento
- [ ] Alarme quando a DLQ tiver **uma** mensagem
- [ ] Medir com carga real e comparar com o SLO por um mês

> [!atencao] A DLQ precisa guardar por mais tempo que a fila
>
> Na fila padrão do SQS, a idade da mensagem conta desde o **primeiro** envio, e não desde que ela chegou à DLQ. Se as duas guardam por 4 dias e a mensagem passou 3 tentando, sobra **um** dia para alguém ver. A documentação recomenda um prazo maior na DLQ.

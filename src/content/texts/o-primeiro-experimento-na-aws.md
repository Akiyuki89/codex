> [!definicao]
>
> O **primeiro experimento** deve ser pequeno e quase certo de dar certo: desligar **uma** máquina de um grupo de três e conferir que nenhum cliente percebe. O valor está em montar o ritual: hipótese, freio, medida e anotação.

> [!analogia] Um remo só
>
> Antes de descer o rio, a professora leva a turma para o **lago raso**, com colete, perto da margem. Ela tira **um remo** do barco e pergunta: "e agora?". Quem nunca tentou descobre que o barco gira. Se alguém se assusta, ela **levanta a mão**, e todos param. No rio, com correnteza, ninguém vai estar perguntando.

```animacao
um-remo-so-aws
```

## A ficha, antes de tudo

| Item | Este experimento |
|---|---|
| Estado normal | menos de 0,5% de erros no balanceador |
| Hipótese | perder 1 de 3 servidores não passa de 0,5% de erros |
| Falha | encerrar uma instância |
| Alcance | um servidor, no ambiente de teste |
| Freio | alarme `quitanda-erros-5xx` |
| Quem olha | duas pessoas, no painel |
| Quando | terça, 10h |

## Primeiro no computador

Três servidores, um balanceador pequeno e um cliente que não para. No meio do caminho, um servidor morre:

```py remo.py
import itertools, threading, time, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

class Site(BaseHTTPRequestHandler):
    def do_GET(self): self.send_response(200); self.end_headers()
    def log_message(self, *_): pass

def liga():
    s = ThreadingHTTPServer(("localhost", 0), Site); s.daemon_threads = True
    threading.Thread(target=s.serve_forever, args=(.01,), daemon=True).start(); return s

def chama(s, limite=.2):
    try: urllib.request.urlopen(f"http://localhost:{s.server_port}/", timeout=limite); return True
    except OSError: return False

def experimento(intervalo, tentar_outro):
    frota = [liga() for _ in range(3)]; bons = list(frota); fim = threading.Event()
    def checagem():                                  # o health check do balanceador
        while not fim.wait(intervalo):
            bons[:] = [s for s in frota if chama(s)]
    threading.Thread(target=checagem, daemon=True).start()
    roda, erros, total = itertools.count(), 0, 600
    for n in range(total):
        if n == 100: frota[1].shutdown(); frota[1].server_close()      # a falha
        vez = next(roda); ok = chama(bons[vez % len(bons)])
        if not ok and tentar_outro: ok = chama(bons[(vez + 1) % len(bons)])
        erros += not ok; time.sleep(.004)
    fim.set(); [s.server_close() for s in frota if s is not frota[1]]
    return 100 * erros / total

print(f"checa a cada 1 s,   sem nova tentativa: {experimento(1, False):4.1f}% de erros")
print(f"checa a cada 0,1 s, sem nova tentativa: {experimento(.1, False):4.1f}% de erros")
print(f"checa a cada 1 s,   tenta em outro:     {experimento(1, True):4.1f}% de erros")
```

```text medido no computador; os números variam um pouco a cada vez
checa a cada 1 s,   sem nova tentativa:  6.3% de erros
checa a cada 0,1 s, sem nova tentativa:  0.3% de erros
checa a cada 1 s,   tenta em outro:      0.0% de erros
```

Entre a morte do servidor e a checagem seguinte, um terço dos pedidos bate em uma porta fechada. Duas coisas resolvem: checar mais vezes e **tentar de novo em outro servidor**. Na AWS, é o mesmo desenho, com tempos maiores.

## O mesmo no AWS FIS

```json experimento.json
{
  "description": "Uma instancia do site some. Os erros devem ficar abaixo de 0,5%",
  "roleArn": "arn:aws:iam::123456789012:role/quitanda-fis",
  "targets": {
    "umServidor": {
      "resourceType": "aws:ec2:instance",
      "resourceTags": { "ambiente": "teste", "grupo": "quitanda-site" },
      "filters": [{ "path": "State.Name", "values": ["running"] }],
      "selectionMode": "COUNT(1)"
    }
  },
  "actions": {
    "encerrar": {
      "actionId": "aws:ec2:terminate-instances",
      "targets": { "Instances": "umServidor" }
    }
  },
  "stopConditions": [
    {
      "source": "aws:cloudwatch:alarm",
      "value": "arn:aws:cloudwatch:sa-east-1:123456789012:alarm:quitanda-erros-5xx"
    }
  ],
  "tags": { "dono": "plataforma" }
}
```

```bash
aws fis create-experiment-template --cli-input-json file://experimento.json --output text \
  --query 'experimentTemplate.[description, targets.umServidor.selectionMode, stopConditions[0].source]'
```

```text saída
Uma instancia do site some. Os erros devem ficar abaixo de 0,5%	COUNT(1)	aws:cloudwatch:alarm
```

O emulador aceita o modelo e não desliga nada. Na sua conta, quem começa é `aws fis start-experiment --experiment-template-id EXT...`.

Antes disso, rode com o modo de conferência: `--experiment-options actionsMode=skip-all`. Ele mostra **quais** máquinas seriam atingidas, sem tocar nelas.

## As três cercas

1. **Alvo**: etiqueta mais `COUNT(1)`. Sem o `COUNT`, `ALL` encerra todas as que tiverem a etiqueta.
2. **Permissão**: o papel do FIS só encerra instâncias com `ambiente=teste`. Um erro no alvo bate nessa cerca.

```json trecho da política do papel quitanda-fis
{
  "Effect": "Allow",
  "Action": "ec2:TerminateInstances",
  "Resource": "arn:aws:ec2:sa-east-1:123456789012:instance/*",
  "Condition": { "StringEquals": { "aws:ResourceTag/ambiente": "teste" } }
}
```

3. **Parada**: se o alarme tocar, o FIS interrompe. Ele para de causar **mais** estrago; não ressuscita a máquina já encerrada. Existe também uma alavanca geral, a *safety lever*, que barra todos os experimentos da conta.

## Depois

Escreva cinco linhas, no mesmo dia: o que esperávamos, o que houve, quanto tempo, o que surpreendeu, o que vamos mudar. Se a hipótese se confirmou, aumente **uma** coisa na próxima vez: duas máquinas, ou uma zona, ou produção.

| Vez | Falha | Onde |
|---|---|---|
| 1 | uma máquina | teste |
| 2 | uma máquina | produção, terça às 10h |
| 3 | dependência lenta | teste |
| 4 | banco troca de máquina | teste, depois produção |
| 5 | uma zona sem energia, no cenário pronto | teste |

> [!atencao] O alarme que nunca tocou
>
> A condição de parada aponta para um alarme com a métrica errada, sempre verde. O experimento derruba o site por dez minutos com o freio desligado. Antes do experimento, **teste o freio**: comece um experimento inofensivo, force o alarme com `aws cloudwatch set-alarm-state` e veja se o FIS para.

> [!definicao]
>
> **Engenharia do caos** é provocar uma falha pequena e controlada para ver se o sistema se comporta como você **acha** que ele se comporta. Na AWS, a ferramenta é o **AWS Fault Injection Service** (FIS), que desliga máquinas, atrasa a rede e derruba zonas a seu pedido.

> [!analogia] O boneco do teste de batida
>
> A fábrica joga um carro novo contra a parede, com um **boneco** dentro. Ninguém chama isso de maldade. Os engenheiros anotam antes: "o cinto vai segurar, e a porta vai abrir". Então batem, a uma velocidade escolhida, em uma pista fechada. Se a porta emperrou, descobriram em um galpão. A outra forma de descobrir é na estrada.

```animacao
boneco-do-teste-de-batida-aws
```

## O método, em quatro passos

**Um experimento**

```fluxo
Estado normal | um número que diz "está tudo bem": 99,5% dos pedidos em menos de 300 ms
Hipótese | "se uma máquina morrer, o número não muda"
Falha | desligar uma máquina, só uma
Comparar | mudou? descobriu uma fraqueza. Não mudou? ganhou confiança
```

O primeiro passo é o mais pulado. Sem um número de antes, o resultado vira opinião.

## Um experimento de verdade, pequeno

A tela da loja pede duas coisas: o **pedido**, que é essencial, e as **recomendações**, que são enfeite. A equipe acredita que "se as recomendações caírem, a loja segue". Vamos conferir, deixando as recomendações lentas:

```py caos.py
import threading, time, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

LENTO = {"recomendacoes": 0.02}
class Servico(BaseHTTPRequestHandler):
    def do_GET(self):
        time.sleep(LENTO.get(self.path[1:], 0.02))
        self.send_response(200); self.end_headers()
    def log_message(self, *_): pass

s = ThreadingHTTPServer(("localhost", 0), Servico)
threading.Thread(target=s.serve_forever, daemon=True).start()
def chama(nome, limite): return urllib.request.urlopen(f"http://localhost:{s.server_port}/{nome}", timeout=limite).read()

def tela(limite):
    inicio = time.time()
    chama("pedido", 2)
    try: chama("recomendacoes", limite)
    except OSError: pass                       # sem enfeite, e a tela segue
    return time.time() - inicio

def mede(nome, limite):
    tempos = [tela(limite) for _ in range(20)]
    bons = sum(t < 0.3 for t in tempos)
    print(f"{nome:42} {100 * bons / 20:4.0f}% em menos de 300 ms")

mede("normal", 30)
LENTO["recomendacoes"] = 0.5                   # a falha injetada
mede("recomendações lentas, espera de 30 s", 30)
mede("recomendações lentas, espera de 0,1 s", 0.1)
```

```text medido no computador
normal                                      100% em menos de 300 ms
recomendações lentas, espera de 30 s          0% em menos de 300 ms
recomendações lentas, espera de 0,1 s       100% em menos de 300 ms
```

A hipótese estava **errada**. O serviço não caiu: ficou lento, e a loja inteira ficou lenta junto. O conserto foi uma linha, o tempo limite. Descobrir custou um minuto.

É o padrão desses experimentos: serviço que **morre** quase todo sistema aguenta; serviço que **demora** derruba muita gente.

## O que o FIS sabe quebrar

| Falha | Ação | Pergunta que responde |
|---|---|---|
| Máquina some | `aws:ec2:terminate-instances` | o grupo repõe sem ninguém notar? |
| Contêiner some | `aws:ecs:stop-task` | os pedidos em andamento se perdem? |
| Rede lenta | documentos do SSM e ações do ECS e do EKS | os tempos limite estão certos? |
| Sub-rede sem comunicação | `aws:network:disrupt-connectivity` | o sistema anda com duas zonas? |
| Banco troca de máquina | `aws:rds:failover-db-cluster` | as conexões se refazem? |
| Função com atraso | `aws:lambda:invocation-add-delay` | quem chama sabe lidar? |
| Spot interrompida | `aws:ec2:send-spot-instance-interruptions` | o trabalho é salvo em dois minutos? |
| Sem máquina para comprar | `aws:ec2:asg-insufficient-instance-capacity-error` | o plano depende de criar servidores? |

Há também **cenários prontos**. O mais completo simula a falta de energia em uma zona inteira por 30 minutos, seguida da volta.

## Quanto custa

US$ 0,10 por minuto de cada ação. Duas ações de 20 minutos ao mesmo tempo e uma de 10 dão 50 minutos-ação: **US$ 5**. Some o que o experimento consumir, como servidores novos.

## Quando ainda não fazer

```ramos
O sistema está pronto para isso?
Não há painel que mostre se o cliente está bem -> ainda não: faça o painel
Você já sabe que aquela falha derruba tudo -> ainda não: conserte primeiro
Há duas ou mais cópias, alarme e alguém olhando -> sim, no ambiente de teste
Passou no teste várias vezes -> sim, em produção, com pouca gente e em horário calmo
```

O conceito geral, fora da AWS, está em [chaos engineering](/conceitos/chaos-engineering).

> [!atencao] Caos sem avisar ninguém
>
> Um engenheiro empolgado desliga uma zona na quarta-feira, e três equipes passam a tarde investigando. Todo experimento tem dono, hora, aviso e botão de parar. A parte da surpresa só vem muito depois, e combinada com a chefia. A confiança do time acaba antes do servidor.

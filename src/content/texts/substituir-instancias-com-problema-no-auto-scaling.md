> [!definicao]
>
> O Auto Scaling group confere a **saúde** de cada servidor o tempo todo. Quando um é dado como doente, ele é encerrado e outro nasce no lugar, feito pelo mesmo [launch template](/conceitos/launch-template-no-auto-scaling). Ninguém conserta: **troca-se**.

> [!analogia] A lâmpada da câmara fria
>
> O zelador passa e olha a **tomada**: tem energia, está tudo certo. Só que a lâmpada queimou, e dentro está escuro. Ele precisaria olhar a **luz**, e não a tomada. Quando a luz falha, ninguém abre a lâmpada para consertar o filamento: gira, tira e põe outra da caixa.

```animacao
lampada-da-camara-aws
```

## Duas perguntas diferentes

| Tipo de checagem | Pergunta | Pega | Não pega |
|---|---|---|---|
| **EC2** (padrão) | a máquina está ligada e o computador por baixo está bem? | defeito de hardware, máquina parada | programa travado, disco cheio, erro 500 em tudo |
| **ELB** | o balanceador recebe resposta boa em `/saude`? | tudo o que impede o site de responder | o que a sua página `/saude` não confere |
| **EBS** | o disco responde? | volume travado | o resto |
| **Aplicação** | o próprio EC2 recebe resposta HTTP do programa? | programa travado, mesmo sem balanceador | o que a resposta não confere |

Veja a diferença com três servidores de mentira, um deles com defeito no programa:

```py checar.py
import threading, urllib.request, urllib.error
from http.server import BaseHTTPRequestHandler, HTTPServer

def servidor(codigo):
    class Site(BaseHTTPRequestHandler):
        def do_GET(self):
            self.send_response(codigo); self.end_headers()
        def log_message(self, *_): pass
    s = HTTPServer(("localhost", 0), Site)
    t = threading.Thread(target=s.serve_forever, daemon=True); t.start()
    return s, t

def responde(porta):
    try: return urllib.request.urlopen(f"http://localhost:{porta}/saude", timeout=1).status
    except urllib.error.HTTPError as e: return e.code

frota = {"site-a": servidor(200), "site-b": servidor(500), "site-c": servidor(200)}
print("servidor  ligado?  /saude  tipo EC2  tipo ELB")
for nome, (s, t) in frota.items():
    codigo = responde(s.server_port)
    print(f"{nome:8}  {'sim' if t.is_alive() else 'não':7}  {codigo:6}  "
          f"{'fica' if t.is_alive() else 'troca':8}  {'fica' if codigo == 200 else 'TROCA'}")
```

```text três servidores de verdade, no computador
servidor  ligado?  /saude  tipo EC2  tipo ELB
site-a    sim         200  fica      fica
site-b    sim         500  fica      TROCA
site-c    sim         200  fica      fica
```

O `site-b` está ligado e devolve erro para todo mundo. Com a checagem padrão, ele fica assim para sempre.

## Ligar a checagem certa

```bash
aws autoscaling update-auto-scaling-group --auto-scaling-group-name quitanda-site \
  --health-check-type ELB --health-check-grace-period 120
```

O **período de carência** (*grace period*) é o tempo que um servidor recém-nascido tem para ficar pronto antes de ser julgado. Se o programa leva 90 segundos para subir e a carência é de 30, o grupo mata cada servidor novo antes de ele atender alguém. E cria outro. E mata.

```ramos
O servidor novo morre antes de atender?
A carência é menor que o tempo de subir -> aumente a carência
O programa sobe e a página de saúde falha -> olhe o log dele; o template pode estar errado
Só os de uma zona morrem -> olhe a sub-rede, as rotas e o grupo de segurança dela
```

## Ver a troca acontecer

```bash trocar.sh
lista() { aws autoscaling describe-auto-scaling-groups --auto-scaling-group-names quitanda-site \
  --query 'AutoScalingGroups[0].Instances[].[InstanceId, HealthStatus]' --output text | sort; }

echo "antes:"; lista > antes.txt; cat antes.txt
UM=$(head -1 antes.txt | cut -f1)
aws ec2 terminate-instances --instance-ids "$UM" >/dev/null      # alguém apagou por engano
echo "depois:"; lista > depois.txt; cat depois.txt
echo "saiu:  $(comm -23 antes.txt depois.txt | cut -f1)"
echo "entrou: $(comm -13 antes.txt depois.txt | cut -f1)"
```

```text saída
antes:
i-6236e4cb96e18fe39	Healthy
i-7c45306a5fbe3e071	Healthy
i-8fc28088910f200e5	Healthy
depois:
i-7c45306a5fbe3e071	Healthy
i-8fc28088910f200e5	Healthy
i-ad709412c23ec97a6	Healthy
saiu:  i-6236e4cb96e18fe39
entrou: i-ad709412c23ec97a6
```

O emulador troca na hora. Na AWS, some o tempo de perceber, o de encerrar e o de ligar: conte em minutos, e não em segundos. Nesse intervalo quem segura o site são os outros servidores, e por isso o mínimo nunca deve ser 1.

## Guardar a prova antes de trocar

Trocar rápido é ótimo para o cliente e péssimo para quem quer saber o motivo: o log morre com a máquina. Duas saídas:

- mande os logs para o [CloudWatch](/conceitos/logs-e-logs-insights-no-cloudwatch) enquanto o servidor vive;
- use um **lifecycle hook**, um gancho que segura o servidor no estado "encerrando" por um tempo (uma hora, por padrão), para um programa seu copiar o que interessa.

Para tirar um servidor da roda sem encerrá-lo, existe o **standby**: ele sai do balanceador, você investiga com calma e devolve depois.

> [!atencao] O banco caiu e o grupo matou todo mundo
>
> A página `/saude` consultava o banco. O banco engasgou por 40 segundos, todos os servidores responderam "doente", e o grupo trocou a frota inteira no pior momento. A página que o balanceador lê deve responder sobre **aquele servidor**, e não sobre o que ele usa. A história completa está em [dados e tráfego em duas regiões](/conceitos/duas-regioes-na-aws-dados-e-trafego-nas-duas-regioes).

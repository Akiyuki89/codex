> [!definicao]
>
> Uma **task** do [ECS](/conceitos/cluster-task-definition-e-service-no-ecs) é o seu contêiner rodando. Quando ela cai, o serviço sobe outra no lugar. Se a causa continua, a nova também cai, e o resultado é uma roda de tasks que nascem e morrem sem ninguém ser atendido.

> [!analogia] O carro que liga e apaga
>
> O motor pega e morre. O mecânico não troca o carro: ele **escuta**. Nem deu partida? É bateria ou chave. Pegou e morreu em três segundos? Falta combustível. Andou uma hora e parou? Esquentou. **Quando** ele morre conta metade da história, e a luz do painel conta o resto.

```animacao
carro-que-apaga-aws
```

## Os três lugares

```bash exemplo para a sua conta
# 1. o que o SERVIÇO diz
aws ecs describe-services --cluster quitanda --services api \
  --query 'services[0].events[:5].message' --output text

# 2. por que a TASK parou
T=$(aws ecs list-tasks --cluster quitanda --desired-status STOPPED --query 'taskArns[0]' --output text)
aws ecs describe-tasks --cluster quitanda --tasks "$T" \
  --query 'tasks[0].[stopCode, stoppedReason, containers[0].exitCode, containers[0].reason]'

# 3. o que o PROGRAMA disse antes de morrer
aws logs tail /ecs/quitanda-api --since 15m
```

Corra: a garantia é de que uma task parada fique na lista por uma hora. Depois, ela pode sumir.

## Nem começou

O `stoppedReason` traz o nome do problema, e o terceiro lugar está vazio, porque o programa não chegou a rodar.

| Mensagem | Causa | Conserto |
|---|---|---|
| `CannotPullContainerError` | imagem ou etiqueta não existe, ou sem rede até o registro | confira o nome; dê saída por NAT ou endpoints do ECR e do S3 |
| `ResourceInitializationError: unable to pull secrets…` | o papel de **execução** não lê o segredo, ou não há rota até ele | permissão no papel certo, e rota |
| `exec format error` | imagem de um processador, máquina de outro | construa com `--platform linux/arm64`, ou mude a task |
| `CannotStartContainerError` | comando de início não existe na imagem | confira `command` e `entryPoint` |

O terceiro caso ficou comum: o notebook é ARM, a task é x86, e a imagem só funciona em um deles.

## Começou e morreu: o código de saída

Todo programa devolve um número ao terminar. Estes três foram gerados agora, em um Linux comum:

```py api.py
import os
print("iniciando")
banco = os.environ["BANCO_URL"]
```

```bash saidas.sh
python3 api.py 2>&1 | tail -1;  echo "variável faltando:       código ${PIPESTATUS[0]}"
bash -c 'kill -9 $$' 2>/dev/null; echo "morto à força:           código $?"
bash -c 'kill -15 $$' 2>/dev/null; echo "pediram para sair:       código $?"
bash -c 'nao-existe' 2>/dev/null; echo "comando não encontrado:  código $?"
```

```text saída
KeyError: 'BANCO_URL'
variável faltando:       código 1
morto à força:           código 137
pediram para sair:       código 143
comando não encontrado:  código 127
```

Acima de 128, subtraia: 137 − 128 = **9**, o sinal de morte imediata; 143 − 128 = **15**, o pedido educado.

```ramos
Qual é o código?
0 -> o programa terminou sozinho; faltou um servidor que fique rodando
1, ou outro número pequeno -> erro do seu programa; leia a última linha do registro
127 -> o comando de início não existe na imagem
137 com OutOfMemoryError -> passou da memória da task; aumente ou ache o vazamento
137 sem isso -> não obedeceu ao pedido de sair em 30 segundos
143 -> saiu quando pediram; procure quem pediu: teste de saúde ou publicação
```

## Está de pé e é morto assim mesmo

O programa não tem erro nenhum nos registros, e a task cai a cada dois minutos com `Task failed ELB health checks`. Uma causa campeã é o servidor escutar em **127.0.0.1**, que quer dizer "só eu mesmo":

```py escuta.py
import http.server, threading, urllib.request

def testa(onde):
    s = http.server.ThreadingHTTPServer((onde, 0), http.server.SimpleHTTPRequestHandler)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    for quem in ("127.0.0.1", "127.0.0.2"):             # 127.0.0.2 faz o papel de "outro endereço"
        try:
            urllib.request.urlopen(f"http://{quem}:{s.server_port}/", timeout=2)
            r = "atende"
        except OSError as e:
            r = f"recusa ({e.reason.strerror})"
        print(f"escutando em {onde:10} chamado por {quem}: {r}")

http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
testa("127.0.0.1")
testa("0.0.0.0")
```

O resultado:

```text saída
escutando em 127.0.0.1  chamado por 127.0.0.1: atende
escutando em 127.0.0.1  chamado por 127.0.0.2: recusa (Connection refused)
escutando em 0.0.0.0    chamado por 127.0.0.1: atende
escutando em 0.0.0.0    chamado por 127.0.0.2: atende
```

O teste de saúde vem **de fora** do contêiner. Use `0.0.0.0`. No computador de quem desenvolve, tudo funciona, porque lá a chamada parte da própria máquina.

Outras duas causas: a porta do código é diferente da porta da task, e o programa leva 40 segundos para ficar pronto enquanto o teste desiste antes. Para a segunda, dê um prazo no serviço:

```hcl no Terraform
resource "aws_ecs_service" "api" {
  # ...
  health_check_grace_period_seconds = 90

  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }
}
```

O **disjuntor** é o que tira você da roda. Depois de algumas tasks que não ficam de pé, ele desiste da versão nova e volta para a anterior. Sem ele, a roda gira a noite inteira, e cada volta baixa a imagem de novo.

## O programa que não sabe sair

Na troca de versão, o ECS manda o sinal 15 e espera 30 segundos. Depois, mata. Dois programas recebem o mesmo pedido:

```py teimoso.py
import signal, time
signal.signal(signal.SIGTERM, signal.SIG_IGN)
time.sleep(30)
```

```py educado.py
import signal, sys, time
def sair(*_):
    print("terminando o pedido em andamento e saindo", flush=True)
    sys.exit(0)
signal.signal(signal.SIGTERM, sair)
time.sleep(30)
```

```bash troca.sh
for p in teimoso educado; do
  python3 $p.py & pid=$!; sleep 0.5
  kill -15 $pid
  for i in 1 2 3 4; do kill -0 $pid 2>/dev/null && sleep 0.5; done      # espera 2 s; o ECS espera 30
  kill -9 $pid 2>/dev/null
  wait $pid 2>/dev/null; echo "$p: código $?"
done
```

```text saída
teimoso: código 137
terminando o pedido em andamento e saindo
educado: código 0
```

Há uma pegadinha: se o `Dockerfile` usa `CMD npm start`, quem recebe o sinal é o `npm` ou o shell, e o seu código pode não ficar sabendo. Escreva `CMD ["node", "server.js"]`.

## Entrar para olhar

Se ela vive o bastante, use o [ECS Exec](/conceitos/entrar-no-conteiner-com-ecs-exec). Se morre antes, troque o comando por `sleep 3600` em uma task avulsa, entre e rode o programa à mão. Os testes deste artigo rodaram fora do ECS: os códigos de saída são do Linux e valem nos dois.

> [!atencao] O registro que nunca chegou
>
> A task morre, e não há uma linha de registro. Antes de culpar o programa, confira o grupo de logs: se ele não existe e o papel de execução não pode criar, a task **não sobe**. Em Python, a saída fica presa na memória e se perde na queda: defina `PYTHONUNBUFFERED=1`.

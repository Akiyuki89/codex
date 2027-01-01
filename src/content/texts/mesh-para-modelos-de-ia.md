> [!definicao]
>
> Um **modelo de linguagem** atrás de um endereço HTTP é um serviço como outro qualquer para o mesh. O que muda é o **jeito do tráfego**: pedidos demorados, respostas que saem aos pedacinhos e um custo que depende do tamanho do texto, medido em **tokens** (pedaços de palavra).

> [!analogia] Táxi não é ônibus
>
> No ônibus, toda viagem custa o mesmo, e contar **passageiros** basta. No táxi, uma corrida dá duas quadras e a outra atravessa o estado. Contar corridas não diz nada: o que conta é o **taxímetro**. Quem organiza um ponto de táxi com regra de ônibus erra a fila, o prazo e a conta.

```animacao
taxi-nao-e-onibus-istio
```

## O que é diferente

| | API comum | Modelo de linguagem |
| --- | --- | --- |
| Duração | Milissegundos | Segundos a minutos |
| Resposta | De uma vez | Aos poucos, um pedaço por vez |
| Custo de um pedido | Parecido entre todos | Varia centenas de vezes |
| Quem é o recurso raro | CPU | A placa de vídeo, com fila própria |
| Repetir quando falha | Quase de graça | Paga e espera de novo |

## Veja o tempo crescer

Para treinar sem placa de vídeo, um modelo **de mentira**: responde no mesmo formato dos verdadeiros e demora de acordo com o tamanho pedido.

```py modelo.py
# um modelo de mentira, com a mesma API dos de verdade
import json, os, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

POD, FILA, CACHE = os.environ.get("POD", "modelo"), os.environ.get("FILA", "0"), os.environ.get("CACHE", "0.1")

class Modelo(BaseHTTPRequestHandler):
    def responder(self, corpo, tipo="application/json", codigo=200):
        dados = (corpo if isinstance(corpo, str) else json.dumps(corpo)).encode()
        self.send_response(codigo)
        self.send_header("content-type", tipo)
        self.send_header("content-length", str(len(dados)))
        self.end_headers()
        self.wfile.write(dados)

    def do_GET(self):
        if self.path == "/metrics":
            self.responder(f'# TYPE vllm:num_requests_waiting gauge\n'
                           f'vllm:num_requests_waiting{{model_name="falante"}} {FILA}\n'
                           f'# TYPE vllm:num_requests_running gauge\n'
                           f'vllm:num_requests_running{{model_name="falante"}} 1\n'
                           f'# TYPE vllm:kv_cache_usage_perc gauge\n'
                           f'vllm:kv_cache_usage_perc{{model_name="falante"}} {CACHE}\n', "text/plain")
        else:
            self.responder({"data": [{"id": "falante"}]})

    def ler(self):                    # com tamanho declarado, ou em pedaços (chunked), como alguns proxies mandam
        if "content-length" in self.headers: return self.rfile.read(int(self.headers["content-length"]))
        partes = []
        while (n := int(self.rfile.readline().split(b";")[0], 16)) > 0:
            partes.append(self.rfile.read(n)); self.rfile.readline()
        self.rfile.readline()
        return b"".join(partes)

    def do_POST(self):
        pedido = json.loads(self.ler())
        texto = json.dumps(pedido.get("messages") or pedido.get("prompt", ""), ensure_ascii=False)
        entrada, saida = max(1, len(texto) // 4), min(pedido.get("max_tokens", 12), 500)
        time.sleep(saida * 0.02)      # 50 tokens por segundo: resposta longa demora mais
        self.responder({"id": "r-1", "object": "chat.completion", "model": pedido["model"], "pod": POD,
                        "choices": [{"index": 0, "finish_reason": "stop",
                                     "message": {"role": "assistant", "content": "Resposta de mentira."}, "text": "Resposta de mentira."}],
                        "usage": {"prompt_tokens": entrada, "completion_tokens": saida, "total_tokens": entrada + saida}})

    def log_message(self, *a): pass
    protocol_version = "HTTP/1.1"

ThreadingHTTPServer(("", 8000), Modelo).serve_forever()
```

O manifesto roda duas cópias, `modelo-a` e `modelo-b`, atrás do Service `modelo`. Peça uma resposta curta e uma longa:

```bash pergunta.sh
tokens=$1; shift
kubectl exec deploy/site -- curl -s -o /dev/null "$@" \
  -w "$tokens tokens: %{http_code} em %{time_total}s\n" http://modelo/v1/chat/completions \
  -d '{"model":"falante","max_tokens":'$tokens',"messages":[{"role":"user","content":"Oi"}]}'
```

```bash
bash pergunta.sh 10
bash pergunta.sh 200
```

```text saída
10 tokens: 200 em 0.210339s
200 tokens: 200 em 4.003560s
```

O mesmo endereço, o mesmo código, e um tempo vinte vezes maior. Um limite de "10 pedidos por minuto" trata os dois como iguais.

## O prazo que servia deixa de servir

Muita empresa tem um prazo padrão de poucos segundos para todo serviço. Aplique aqui e veja:

```yaml prazo.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: modelo }
spec:
  parentRefs: [{ group: "", kind: Service, name: modelo }]
  rules:
    - matches: [{ headers: [{ name: x-resposta, value: longa }] }]
      timeouts: { request: 120s }
      backendRefs: [{ name: modelo, port: 80 }]
    - timeouts: { request: 2s }
      backendRefs: [{ name: modelo, port: 80 }]
```

```bash
kubectl apply -f prazo.yaml
bash pergunta.sh 200
bash pergunta.sh 200 -H 'x-resposta: longa'
```

```text saída
httproute.gateway.networking.k8s.io/modelo created
200 tokens: 504 em 2.005393s
200 tokens: 200 em 4.007135s
```

O `504` ainda tem um custo escondido: o modelo pode seguir trabalhando em uma resposta que ninguém mais espera.

## O que o Istio já faz por você

- **Cifra e identidade** entre o aplicativo e o modelo, sem mudar código;
- **quem pode chamar**, com [AuthorizationPolicy](/conceitos/controlar-o-acesso-aos-modelos-no-mesh);
- **rota por cabeçalho e por peso**: 5% das perguntas para o modelo novo;
- **saída controlada** para um provedor de fora, com [ServiceEntry](/conceitos/serviceentry);
- **disjuntor e fila curta**, para o modelo cheio recusar cedo;
- **escolha da cópia menos ocupada**, com a [extensão de inferência](/conceitos/inferencia-com-a-gateway-api).

E o que ele não faz: ler a conversa, contar tokens, trocar de provedor convertendo o formato, guardar chaves de API por time. Isso é de um **gateway de IA**, como o [agentgateway](/conceitos/agentgateway).

## Ajuste antes de publicar

```ramos
O que rever na regra?
Prazo -> De minutos, na rota do modelo, e curto no resto
Tentativa automática -> Desligada, ou só para falha de conexão
Balanceamento -> LEAST_REQUEST no mínimo; por rodízio, um pedido longo entope uma cópia
Limite -> Por pedidos ao mesmo tempo, e não por minuto
Corpo grande -> Confira o limite de quem está na frente
```

**O caminho de uma pergunta**

```fluxo
O aplicativo chama o Service do modelo
O proxy confere quem é e se pode
A rota escolhe a versão e o prazo
A cópia com menos fila recebe
A resposta volta aos pedaços, sem o proxy segurar
```

> [!nao] Resposta aos pedaços
>
> O proxy repassa cada pedaço assim que chega. Quem quebra isso costuma ser uma extensão que lê o **corpo inteiro** antes de liberar. Teste com `curl -N` depois de instalar qualquer uma.

> [!atencao] Ponto de táxi, não de ônibus
>
> O mesh cuida de identidade, rota e acesso como sempre. Reveja prazos, tentativas e limites, porque um pedido já não é igual ao outro.

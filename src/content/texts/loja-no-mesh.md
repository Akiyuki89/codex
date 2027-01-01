> [!definicao]
>
> Neste projeto você põe uma **loja** no mesh: vitrine, catálogo, frete, pedidos e pagamento. Ela começa sem proteção nenhuma e termina com HTTPS, canário que volta sozinho, tolerância a falhas, permissões serviço a serviço e testes automáticos.

> [!analogia] Montar um restaurante
>
> Primeiro as cinco bancadas funcionando, com um prato simples saindo. Depois a **porta da rua**, a **receita nova** testada em uma mesa, o plano para quando o **forno falhar**, a **chave** de cada depósito e, por fim, a **vistoria**. Quem começa pela vistoria não tem o que vistoriar.

```animacao
montar-o-restaurante-istio
```

## O que vai ficar pronto

```arvore
loja-no-mesh
├── app
│   ├── servico.py (o programa, igual para os cinco)
│   └── loja.yaml (os pods e os Services)
├── mesh
│   ├── entrada.yaml (porta da rua, com HTTPS)
│   ├── canario.yaml (frete v1 e v2, com pesos)
│   ├── falhas.yaml (prazo, nova tentativa, descanso)
│   └── zero-trust.yaml (quem fala com quem)
└── scripts
    ├── canario.sh (sobe os pesos e volta se houver erro)
    └── testes.sh (prova que tudo continua valendo)
```

## O programa

Um arquivo só, com a biblioteca padrão do Python. A variável `NOME` decide qual bancada ele é:

```py servico.py
import json, os, random, time, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

NOME, VERSAO = os.environ["NOME"], os.environ.get("VERSAO", "v1")
FALHA = float(os.environ.get("FALHA", 0))    # parte dos pedidos que dá erro
ATRASO = float(os.environ.get("ATRASO", 0))  # segundos a mais
REPASSAR = ("traceparent", "tracestate", "x-request-id")

class Servico(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    disable_nagle_algorithm = True  # sem isto, cada resposta espera 40 ms à toa

    def chamar(self, url, corpo=None):
        """Chama outro serviço, levando adiante os cabeçalhos de rastro."""
        cab = {c: self.headers[c] for c in REPASSAR if self.headers[c]}
        dados = json.dumps(corpo).encode() if corpo is not None else None
        with urllib.request.urlopen(urllib.request.Request(url, dados, cab), timeout=5) as r:
            return json.load(r)

    def talvez(self, url, reserva):
        """Para o que não é essencial: se falhar, usa a reserva."""
        try: return self.chamar(url)
        except Exception: return reserva

    def responder(self, codigo, corpo):
        dados = (json.dumps(corpo, ensure_ascii=False) + "\n").encode()
        self.send_response(codigo)
        self.send_header("content-type", "application/json; charset=utf-8")
        self.send_header("content-length", str(len(dados)))
        self.end_headers()
        self.wfile.write(dados)

    def atender(self):
        self.rfile.read(int(self.headers.get("content-length") or 0))
        if self.path == "/saude": return self.responder(200, {"ok": True})
        time.sleep(ATRASO)
        if random.random() < FALHA: return self.responder(500, {"erro": f"{NOME} {VERSAO} falhou"})
        rota = f"{self.command} {self.path}"
        try:
            if (NOME, rota) == ("vitrine", "GET /"):
                return self.responder(200, {
                    "itens": self.chamar("http://catalogo/itens"),
                    "frete": self.talvez("http://frete/calculo", "a combinar")})
            if (NOME, rota) == ("vitrine", "POST /compra"):
                return self.responder(200, self.chamar("http://pedidos/novo", {}))
            if (NOME, rota) == ("catalogo", "GET /itens"):
                return self.responder(200, ["caneca", "camiseta"])
            if (NOME, rota) == ("frete", "GET /calculo"):
                return self.responder(200, {"valor": 12.5, "versao": VERSAO})
            if (NOME, rota) == ("pedidos", "POST /novo"):
                return self.responder(200, {"pedido": 1, "pagamento": self.chamar("http://pagamento.financeiro/cobrar", {})})
            if (NOME, rota) == ("pagamento", "POST /cobrar"):
                return self.responder(200, "aprovado")
            self.responder(404, {"erro": "não conheço esse caminho"})
        except Exception as e:
            self.responder(502, {"erro": f"{NOME}: {e}"})

    do_GET = do_POST = atender
    def log_message(self, *a): pass

ThreadingHTTPServer(("", 8000), Servico).serve_forever()
```

Repare em dois cuidados que o mesh **não** faz por você: repassar os cabeçalhos de [rastro](/conceitos/repassar-os-cabecalhos-de-rastro) e saber que a loja pode abrir **sem** o frete.

## Os pods

Cada serviço tem conta própria, e o pagamento mora em outro namespace. O modelo é um só: o roteiro troca `SERVICO` e `EDICAO` pelo nome e pela versão.

```yaml modelo.yaml
apiVersion: v1
kind: ServiceAccount
metadata: { name: SERVICO }
---
apiVersion: v1
kind: Service
metadata: { name: SERVICO, labels: { app: SERVICO } }
spec:
  selector: { app: SERVICO }
  ports: [{ name: http, port: 80, targetPort: 8000 }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: SERVICO-EDICAO }
spec:
  selector: { matchLabels: { app: SERVICO, version: EDICAO } }
  template:
    metadata: { labels: { app: SERVICO, version: EDICAO } }
    spec:
      serviceAccountName: SERVICO
      containers:
        - name: app
          image: python:3-alpine
          command: [python, -u, /app/servico.py]
          env: [{ name: NOME, value: SERVICO }, { name: VERSAO, value: EDICAO }]
          readinessProbe: { httpGet: { path: /saude, port: 8000 }, periodSeconds: 2 }
          volumeMounts: [{ name: codigo, mountPath: /app }]
      volumes: [{ name: codigo, configMap: { name: codigo } }]
```

```bash subir.sh
subir() { sed "s/SERVICO/$2/g; s/EDICAO/$3/g" modelo.yaml | kubectl apply -n $1 -f - ; }

for n in loja financeiro; do
  kubectl create namespace $n
  kubectl create configmap codigo -n $n --from-file=servico.py
done
for s in vitrine catalogo frete pedidos; do subir loja $s v1; done
subir financeiro pagamento v1
```

```bash
sh subir.sh
kubectl get pods -A | grep -E 'loja|financeiro'
```

```text saída
financeiro           pagamento-v1-6fdb7d45d5-r9hg7                       1/1     Running   0             32s
loja                 catalogo-v1-dc74877c9-jtt9w                         1/1     Running   0             33s
loja                 frete-v1-6c4b6b497c-gvncd                           1/1     Running   0             32s
loja                 pedidos-v1-5bb7cb55b5-78pw9                         1/1     Running   0             32s
loja                 vitrine-v1-6d94cf5d75-b44qc                         1/1     Running   0             33s
```

## O primeiro prato

Um pod qualquer, de um namespace qualquer, faz as vezes de curioso:

```bash
kubectl run curioso --image=curlimages/curl:8.16.0 -- sleep infinity
kubectl exec curioso -- curl -s vitrine.loja
kubectl exec curioso -- curl -s -X POST vitrine.loja/compra
kubectl exec curioso -- curl -s -X POST pagamento.financeiro/cobrar
```

```text saída
{"itens": ["caneca", "camiseta"], "frete": {"valor": 12.5, "versao": "v1"}}
{"pedido": 1, "pagamento": "aprovado"}
"aprovado"
```

A loja funciona. E a última linha é o motivo do projeto: **qualquer um** do cluster manda cobrar.

```ramos
Por onde seguir?
Quero entender as escolhas -> Arquitetura e fronteiras
Quero ver no navegador -> Entrada, domínio e HTTPS
Quero fechar o pagamento logo -> Zero Trust entre os serviços
```

> [!nao] Pular direto para o fim
>
> Aplicar as permissões antes de ter os testes deixa a loja muda sem que você saiba qual regra a calou. Uma peça por vez, com um teste para cada.

> [!atencao] Cinco bancadas e um prato
>
> Um programa, cinco papéis, dois namespaces, zero proteção. A partir daqui, cada artigo acrescenta uma coisa e prova que ela funciona.

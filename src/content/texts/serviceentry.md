> [!definicao]
>
> Um **ServiceEntry** acrescenta um destino de fora à lista de serviços que o Istio conhece. A partir daí, ele ganha métricas e aceita regras como qualquer serviço do cluster.

> [!analogia] A ficha do fornecedor
>
> Enquanto a padaria compra farinha "de um moço que passa", ninguém sabe quanto gastou nem com quem reclamar. Feita a **ficha** (nome, telefone, dia de entrega), ele aparece nos relatórios, tem prazo combinado e, se atrasar, sabe-se **quem** atrasou. O moço é o mesmo. O que mudou foi a ficha.

```animacao
ficha-do-fornecedor-istio
```

## A ficha

```yaml parceiro.yaml
apiVersion: networking.istio.io/v1
kind: ServiceEntry
metadata: { name: parceiro }
spec:
  hosts: [api.parceiro.exemplo.com.br]
  location: MESH_EXTERNAL # fora do mesh: não espere mTLS do Istio
  resolution: DNS         # descubra o endereço pelo nome
  ports:
    - { number: 80, name: http, protocol: HTTP }
    - { number: 443, name: https, protocol: TLS } # já vem cifrado do programa
```

```bash
kubectl apply -f parceiro.yaml
kubectl exec deploy/site -- curl -s http://api.parceiro.exemplo.com.br/precos
kubectl logs deploy/site -c istio-proxy --tail=1 | grep -oE 'outbound\S+'
```

```text saída
{"recebi":"GET /precos","host":"api.parceiro.exemplo.com.br","chegou":"http, aberto"}
outbound|80||api.parceiro.exemplo.com.br
```

Antes, era `PassthroughCluster`. Agora o destino tem **nome** nos registros e nas métricas.

## Agora valem as regras de sempre

O parceiro tem dias ruins. Um prazo de 2 segundos e duas novas tentativas:

```yaml prazo.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: parceiro }
spec:
  hosts: [api.parceiro.exemplo.com.br]
  http:
    - timeout: 2s
      retries: { attempts: 2, perTryTimeout: 800ms, retryOn: "5xx,connect-failure" }
      route: [{ destination: { host: api.parceiro.exemplo.com.br, port: { number: 80 } } }]
```

Peça ao parceiro uma resposta 503 e conte quantas vezes ele foi chamado:

```bash
kubectl apply -f prazo.yaml
kubectl exec deploy/site -- curl -s -o /dev/null -w "%{http_code}\n" http://api.parceiro.exemplo.com.br/status/503
kubectl exec deploy/site -c istio-proxy -- pilot-agent request GET clusters |
  grep parceiro | grep '80||' | grep -E 'rq_total|rq_error'
```

```text saída
503
outbound|80||api.parceiro.exemplo.com.br::IP:80::rq_error::3
outbound|80||api.parceiro.exemplo.com.br::IP:80::rq_total::4
```

Três erros para um só pedido seu: a tentativa original e as duas novas. O total é quatro porque inclui a consulta de `/precos` que você fez antes. O parceiro recebeu **três vezes** o mesmo pedido, então só repita o que pode ser repetido.

## O campo resolution

```ramos
Como o proxy acha o endereço?
DNS -> Pergunta pelo nome de tempos em tempos. O mais usado
STATIC -> Você escreve os IPs em endpoints
NONE -> Vai para o IP que o programa já escolheu. Serve para nome com asterisco
DYNAMIC_DNS -> Asterisco resolvido na hora do pedido
```

O `NONE` acredita no endereço que o programa trouxe. Para uma lista de permissões séria, prefira DNS.

## O protocolo da porta

| `protocol` | O proxy lê | Use quando |
| --- | --- | --- |
| `HTTP` | Tudo | O programa chama `http://` |
| `TLS` | Só o nome | O programa chama `https://` |
| `TCP` | Nada | Banco, fila |

Com `TLS`, prazo e nova tentativa por erro 503 não valem: ele não vê o 503. Para tê-los com HTTPS, o proxy precisa ser quem fecha a cifra, assunto de [TLS na saída](/conceitos/tls-na-saida-do-istio).

## Quem enxerga a ficha

Por padrão, o mesh inteiro. O campo `exportTo: ["."]` limita ao próprio namespace. Isso evita que o cadastro de uma equipe mude o caminho da outra.

> [!nao] Duas fichas para o mesmo host
>
> Duas equipes cadastram `api.parceiro.exemplo.com.br` com portas diferentes, e o Istio junta as duas de um jeito que ninguém previu. Um cadastro por destino, em um lugar só, ou `exportTo` em cada um.

> [!atencao] Quem tem ficha tem regra
>
> O ServiceEntry não abre porta nenhuma na rede: ele dá **nome** ao destino. Com nome, vêm métrica, prazo, nova tentativa e o direito de fechar o resto.

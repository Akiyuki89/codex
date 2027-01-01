> [!definicao]
>
> Agora a loja deixa de confiar na rede. Cada serviço só aceita **quem está no mapa**, fazendo **o que está no mapa**: a vitrine pode ler o catálogo, só pedidos pode cobrar, e o curioso do primeiro artigo não pode nada.

> [!analogia] Uma chave por porta
>
> O garçom tem a chave do salão. O cozinheiro, a da despensa. Só o gerente abre o **caixa**. Ninguém tem a chave-mestra "por praticidade". Se uma chave some, sabe-se exatamente **que porta** trocar.

```animacao
uma-chave-por-porta-istio
```

## As camadas

| Camada | Regra | Quem cumpre |
| --- | --- | --- |
| Cifra | Só conversa cifrada | ztunnel |
| Fundos | No pod, só entra o waypoint | ztunnel |
| Balcão | Quem, que método, que caminho | waypoint |

## O arquivo

```yaml zero-trust.yaml
apiVersion: security.istio.io/v1
kind: PeerAuthentication # nada sem cifra, no mesh inteiro
metadata: { name: default, namespace: istio-system }
spec: { mtls: { mode: STRICT } }
---
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy # fundos: nos pods da loja, só o waypoint
metadata: { name: so-pelo-waypoint, namespace: loja }
spec:
  rules: [{ from: [{ source: { principals: [cluster.local/ns/loja/sa/waypoint] } }] }]
---
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy # e o mesmo no financeiro
metadata: { name: so-pelo-waypoint, namespace: financeiro }
spec:
  rules: [{ from: [{ source: { principals: [cluster.local/ns/financeiro/sa/waypoint] } }] }]
---
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: vitrine, namespace: loja }
spec:
  targetRefs: [{ group: "", kind: Service, name: vitrine }]
  rules:
    - from: [{ source: { principals: [cluster.local/ns/borda/sa/rua-istio] } }]
      to: [{ operation: { methods: [GET], paths: [/] } }, { operation: { methods: [POST], paths: [/compra] } }]
---
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: leituras-da-vitrine, namespace: loja }
spec:
  targetRefs: [{ group: "", kind: Service, name: catalogo }, { group: "", kind: Service, name: frete }]
  rules:
    - from: [{ source: { principals: [cluster.local/ns/loja/sa/vitrine] } }]
      to: [{ operation: { methods: [GET], paths: [/itens, /calculo] } }]
---
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: pedidos, namespace: loja }
spec:
  targetRefs: [{ group: "", kind: Service, name: pedidos }]
  rules:
    - from: [{ source: { principals: [cluster.local/ns/loja/sa/vitrine] } }]
      to: [{ operation: { methods: [POST], paths: [/novo] } }]
---
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: pagamento, namespace: financeiro }
spec:
  targetRefs: [{ group: "", kind: Service, name: pagamento }]
  rules:
    - from: [{ source: { principals: [cluster.local/ns/loja/sa/pedidos] } }]
      to: [{ operation: { methods: [POST], paths: [/cobrar] } }]
```

Compare com o quadro da [arquitetura](/conceitos/loja-no-mesh-arquitetura): há uma regra para cada linha, e nenhuma a mais.

## A loja continua aberta?

```bash
kubectl apply -f zero-trust.yaml
curl -s $LOJA/
curl -s $LOJA/compra -X POST
```

```text saída
{"itens": ["caneca", "camiseta"], "frete": {"valor": 12.5, "versao": "v1"}}
{"pedido": 1, "pagamento": "aprovado"}
```

## E o curioso?

Um está fora do mesh. O outro é pior: conseguiu um pod **dentro** do namespace da loja.

```bash
tentar() { printf '%-34s' "$2 $3"; kubectl exec -n $1 curioso -- curl -s -m 4 -o /dev/null -w '%{http_code}\n' -X $2 $3; }
tentar default POST pagamento.financeiro/cobrar
tentar loja    POST pagamento.financeiro/cobrar
tentar loja    GET  catalogo/itens
IP=$(kubectl get pod -n financeiro -l app=pagamento -o jsonpath='{.items[0].status.podIP}')
tentar loja    POST $IP:8000/cobrar
```

```text saída
POST pagamento.financeiro/cobrar  000
POST pagamento.financeiro/cobrar  403
GET catalogo/itens                403
POST IP_DO_POD:8000/cobrar        000
```

**000** é ligação cortada, e **403** é a recepção dizendo não. A última tentativa, direto no endereço do pod, morre na tranca dos fundos.

```ramos
E se tomarem conta da vitrine?
Ler o catálogo e o frete -> Consegue: é o trabalho dela
Criar pedidos -> Consegue
Cobrar direto -> Não: a conta é outra
Ler o banco do financeiro -> Não: não há caminho
```

É isso que Zero Trust compra: um serviço tomado leva **só o que era dele**.

## O que ainda falta

- **NetworkPolicy** por baixo, para o dia em que o mesh falhar. Lembre da [porta 15008](/conceitos/ambient-com-networkpolicy).
- **A pessoa**: aqui conferimos o serviço. O login do visitante vem com [JWT](/conceitos/requestauthentication).
- **Quem pode mudar estas regras**: permissões do Kubernetes e revisão no Git.

> [!nao] Esquecer quem cuida da loja
>
> Prometheus, sondas de fora e tarefas agendadas também chamam os serviços. Antes de fechar em produção, deixe um tempo em [modo de ensaio](/conceitos/testar-regra-em-modo-de-ensaio) e veja quem seria barrado.

> [!atencao] Uma chave por linha do mapa
>
> Cifra obrigatória, fundos trancados e uma permissão por conversa. Depois, tente entrar de todos os jeitos: a prova é a recusa.

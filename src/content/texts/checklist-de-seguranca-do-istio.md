> [!definicao]
>
> Este **checklist** junta os cuidados do módulo em perguntas com resposta de máquina. Copie os comandos, rode no seu cluster e anote o que faltar.

> [!analogia] A volta antes da viagem
>
> Antes da estrada, você dá uma **volta em torno do carro**: pneu, óleo, farol, estepe. Não é desconfiança do mecânico. É que o pneu murcha sozinho, e descobrir na garagem custa cinco minutos; na serra, custa o dia.

```animacao
volta-no-carro-istio
```

## 1. O conferidor

```bash confere.sh
diz() { [ "$1" = "$2" ] && echo "ok     $3" || echo "FALTA  $3 (achei: $1)"; }
j() { kubectl get "$1" -A -o json; }

# identidade
diz "$(j peerauthentication | jq '[.items[] | select(.metadata.namespace=="istio-system"
      and .spec.selector==null and .spec.mtls.mode=="STRICT")] | length')" 1 "STRICT no mesh inteiro"
diz "$(j peerauthentication | jq '[.items[] | select([.. | .mode? ] | index("DISABLE"))] | length')" 0 "nenhuma porta com mTLS desligado"
diz "$(j pods | jq '[.items[] | select(any(.spec.initContainers[]?, .spec.containers[]; .name=="istio-proxy"))
      | select(.spec.serviceAccountName=="default")] | length')" 0 "nenhum pod do mesh usa a conta default"

# permissão
diz "$(j authorizationpolicy | jq '[.items[] | select(.metadata.namespace=="istio-system"
      and (.spec=={} or .spec==null))] | length')" 1 "negar tudo no mesh"
diz "$(j authorizationpolicy | jq '[.items[] | select(.metadata.annotations["istio.io/dry-run"]=="true")] | length')" 0 "nenhuma regra esquecida em ensaio"
diz "$(j requestauthentication | jq '.items | length')" \
    "$(j authorizationpolicy | jq '[.items[] | select([.. | strings] | any(. == "*"))
      | select([.. | .notRequestPrincipals? // empty] | length > 0)] | length')" "todo JWT conferido também é exigido"

# plano de controle
diz "$(kubectl get networkpolicy -n istio-system -o name | wc -l)" 1 "NetworkPolicy no istio-system"
diz "$(kubectl get secret cacerts -n istio-system -o name 2>/dev/null | wc -l)" 1 "raiz própria (cacerts)"
diz "$(j envoyfilter | jq '.items | length')" 0 "nenhum EnvoyFilter sem revisão"
```

Rodamos em um cluster recém-instalado, com a loja publicada:

```bash
bash confere.sh
```

```text o ponto de partida
FALTA  STRICT no mesh inteiro (achei: 0)
ok     nenhuma porta com mTLS desligado
FALTA  nenhum pod do mesh usa a conta default (achei: 1)
FALTA  negar tudo no mesh (achei: 0)
ok     nenhuma regra esquecida em ensaio
ok     todo JWT conferido também é exigido
FALTA  NetworkPolicy no istio-system (achei: 0)
FALTA  raiz própria (cacerts) (achei: 0)
ok     nenhum EnvoyFilter sem revisão
```

Depois de aplicar a regra estrita e a de negar tudo no `istio-system`, com o pod avulso removido:

```yaml minimo.yaml
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata: { name: default, namespace: istio-system }
spec:
  mtls: { mode: STRICT }
---
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: nega-tudo, namespace: istio-system }
spec: {}
```

```text dois arquivos depois
ok     STRICT no mesh inteiro
ok     nenhuma porta com mTLS desligado
ok     nenhum pod do mesh usa a conta default
ok     negar tudo no mesh
ok     nenhuma regra esquecida em ensaio
ok     todo JWT conferido também é exigido
FALTA  NetworkPolicy no istio-system (achei: 0)
FALTA  raiz própria (cacerts) (achei: 0)
ok     nenhum EnvoyFilter sem revisão
```

## 2. As perguntas que o script não faz

| Pergunta | Onde ler mais |
| --- | --- |
| Quem lê Secrets do `istio-system`? | [A autoridade certificadora](/conceitos/autoridade-certificadora-do-istio) |
| Quando vence a filial que assina? | [Rotação de certificados](/conceitos/rotacao-de-certificados-no-istio) |
| Quem aprova uma regra sem `selector`? | [Quem pode mexer nas regras](/conceitos/quem-pode-mexer-nas-regras-do-istio) |
| O que sai para a internet, e por onde? | [Egress gateway](/conceitos/egress-gateway) |
| A versão ainda recebe correção? | [Versões e suporte](/conceitos/versoes-e-suporte-do-istio) |
| As imagens foram conferidas? | [Imagens distroless e assinadas](/conceitos/imagens-distroless-do-istio) |

## 3. O teste do contrário

Um checklist só com "a regra existe" engana. Escolha três proibições importantes e **tente furá-las**, de dentro do cluster, toda semana:

```bash
kubectl run teste --rm -i --restart=Never --image=curlimages/curl:8.16.0 -- \
  curl -s -m 5 -o /dev/null -w '%{http_code}\n' pedidos/get
```

A resposta certa aqui é **403**. Se um dia vier 200, alguém abriu uma porta.

```ramos
O que fazer com um item vermelho?
Dá para resolver hoje -> resolva
Precisa de planejamento -> escreva data e dono, e baixe o risco enquanto isso
Não se aplica a você -> escreva o porquê; daqui a um ano ninguém lembra
```

> [!nao] Guardar o resultado e não rodar de novo
>
> O pneu murcha sozinho: uma regra provisória, um serviço novo com a conta `default`, um EnvoyFilter de emergência. Ponha o `confere.sh` na esteira, uma vez por semana, avisando quando algo mudar.

> [!atencao] Pergunte ao cluster
>
> Identidade, permissão e plano de controle, com comando e resposta. Tente furar as próprias regras, e trate o vermelho com data e dono.

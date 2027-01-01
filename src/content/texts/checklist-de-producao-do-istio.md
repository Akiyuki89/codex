> [!definicao]
>
> Um **checklist de produção** junta as perguntas que evitam as noites mais comuns de quem opera um mesh. Metade um **programa** responde em segundos. A outra metade é sobre **pessoas**, e nenhum programa responde.

> [!analogia] Antes de fechar a casa para viajar
>
> Gás, janela, torneira, tomada, chave com a vizinha. Você **sabe** tudo isso de cor, e mesmo assim volta da esquina para conferir o gás. A lista na porta não é para quem não sabe: é para quem está com **pressa**.

```animacao
fechar-a-casa-istio
```

## O que o programa confere

```bash producao.sh
# producao.sh : oito perguntas sobre o mesh
diz() { printf '%-6s %s\n' "$([ "$1" = 1 ] && echo ok || echo FALTA)" "$2"; }
sim() { [ "$@" ] && echo 1 || echo 0; }

n=$(kubectl get deploy -n istio-system -l app=istiod -o json | jq '[.items[].status.readyReplicas // 0] | max // 0')
diz "$(sim "$n" -ge 2)" "1. duas cópias do istiod (há $n)"

p=$(kubectl get pdb -n istio-system -l app=istiod --no-headers 2>/dev/null | wc -l)
diz "$(sim "$p" -ge 1)" "2. proteção do istiod em manutenção (pdb)"

v=$(istioctl proxy-status | awk 'NR > 1 {print $4}' | sort -u | wc -l)
diz "$(sim "$v" -le 1)" "3. uma versão só nos proxies (há $v)"

a=$(istioctl analyze -A -o json 2>/dev/null | jq '[.[]? | select(.level != "Info")] | length')
diz "$(sim "${a:-0}" -eq 0)" "4. istioctl analyze sem avisos (há ${a:-0})"

e=$(kubectl get peerauthentication default -n istio-system -o jsonpath='{.spec.mtls.mode}' 2>/dev/null)
diz "$(sim "$e" = STRICT)" "5. mTLS estrito no mesh inteiro (${e:-sem regra})"

c=$(kubectl get secret cacerts -n istio-system --no-headers 2>/dev/null | wc -l)
diz "$(sim "$c" -eq 1)" "6. autoridade própria para os certificados"

l=$(kubectl get telemetry -n istio-system -o json 2>/dev/null | jq '[.items[] | select(.spec.accessLogging)] | length')
m=$(kubectl get cm istio -n istio-system -o jsonpath='{.data.mesh}' | grep -c accessLogFile)
diz "$(sim $((l + m)) -ge 1)" "7. registro de acesso ligado"

s=$(kubectl get pods -A -o json | jq '[.items[] | .spec.containers[], .spec.initContainers[]?
  | select(.name == "istio-proxy") | select(.resources.limits.memory == null)] | length')
diz "$(sim "$s" -eq 0)" "8. limite de memória nos proxies (sem limite: $s)"
```

Em uma instalação recém-feita, com a lojinha no ar:

```bash
bash producao.sh
```

```text saída
FALTA  1. duas cópias do istiod (há 1)
FALTA  2. proteção do istiod em manutenção (pdb)
ok     3. uma versão só nos proxies (há 1)
ok     4. istioctl analyze sem avisos (há 0)
FALTA  5. mTLS estrito no mesh inteiro (sem regra)
FALTA  6. autoridade própria para os certificados
FALTA  7. registro de acesso ligado
FALTA  8. limite de memória nos proxies (sem limite: 1)
```

As faltas são normais: o padrão do Istio serve para **começar**, e não para o dia a dia.

## Consertar três em dois minutos

```yaml minimo.yaml
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata: { name: default, namespace: istio-system }
spec: { mtls: { mode: STRICT } }
---
apiVersion: telemetry.istio.io/v1
kind: Telemetry
metadata: { name: padrao, namespace: istio-system }
spec: { accessLogging: [{ providers: [{ name: envoy }] }] }
```

```bash
kubectl apply -f minimo.yaml
istioctl install --set profile=ambient --set values.pilot.autoscaleMin=2 -y
bash producao.sh
```

```text saída
ok     1. duas cópias do istiod (há 2)
ok     2. proteção do istiod em manutenção (pdb)
ok     3. uma versão só nos proxies (há 1)
ok     4. istioctl analyze sem avisos (há 0)
ok     5. mTLS estrito no mesh inteiro (STRICT)
FALTA  6. autoridade própria para os certificados
ok     7. registro de acesso ligado
FALTA  8. limite de memória nos proxies (sem limite: 1)
```

O que sobrou tem artigo próprio: [Usar a sua própria autoridade](/conceitos/usar-a-sua-propria-autoridade-no-istio).

## O que só a equipe responde

| Pergunta | Uma boa resposta |
| --- | --- |
| Quem é chamado às três da manhã? | Um nome, e um substituto |
| Quando foi a última atualização? | Há menos de quatro meses |
| Já restauramos a cópia? | Sim, em um cluster de teste, neste semestre |
| O que acontece se o istiod cair agora? | Sabemos, porque já desligamos de propósito |
| Como tiro **um** serviço do mesh? | Está escrito, e cabe em uma linha |
| Quem aprova um EnvoyFilter? | Duas pessoas da plataforma |

## Os alertas mínimos

```ramos
O que merece acordar alguém?
Menos de duas cópias prontas do istiod -> aviso no horário comercial
Nenhuma cópia do istiod -> acorda: pods novos não nascem
Erros 5xx de um serviço acima da meta -> acorda o dono do SERVIÇO
Certificado da entrada vencendo em 14 dias -> aviso
Configuração recusada por um proxy -> aviso, com o nome da regra
```

## A ordem, se você tiver um dia

**Do que mais dói ao que menos dói**

```fluxo
Duas cópias do istiod e o pdb
Regras no Git, e uma cópia da autoridade no cofre
Registro de acesso e o painel de erros
Limite de memória nos proxies
A data da próxima atualização, na agenda
```

O que trata só de segurança está no [Checklist de segurança](/conceitos/checklist-de-seguranca-do-istio).

> [!nao] Preencher uma vez e arquivar
>
> Um namespace novo sem limite, um pod que não renasceu, uma exceção de sexta-feira. Rode o `producao.sh` toda semana, na esteira, e olhe só o que **mudou**.

> [!atencao] Oito e seis
>
> O programa confere cópias, versão, avisos, mTLS, autoridade, registro e memória. A equipe responde quem atende, quando atualizou e se já treinou a volta.

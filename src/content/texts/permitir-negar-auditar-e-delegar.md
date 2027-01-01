> [!definicao]
>
> Toda `AuthorizationPolicy` tem uma **ação**: `ALLOW` (o padrão), `DENY`, `CUSTOM` ou `AUDIT`. A ordem de leitura é sempre a mesma e não depende da ordem em que você criou os arquivos.

> [!analogia] A fila do aeroporto
>
> Primeiro a **companhia** responde se a passagem existe. Depois a **lista de procurados**: quem está nela não embarca, com ou sem passagem. Por último, **o portão** confere se o voo é aquele. Há também uma câmera, que filma todos e não para ninguém.

```animacao
fila-do-aeroporto-istio
```

## A ordem

**O que o proxy lê, nesta ordem**

```fluxo
CUSTOM: o serviço de fora recusou? 403
DENY: alguma regra bateu? 403
ALLOW: existe alguma? Se não existe, passa
ALLOW: alguma bateu? Passa. Nenhuma bateu? 403
```

Traduzindo: **um DENY sempre ganha de um ALLOW**, e o ALLOW só decide se ninguém barrou antes.

## Uma proibição por cima da liberação

O site pode tudo no `pedidos`. Só que ninguém, nem ele, pode chegar ao `/status`:

```yaml regras.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: libera-o-site }
spec:
  selector: { matchLabels: { app: pedidos } }
  action: ALLOW
  rules:
    - from: [{ source: { serviceAccounts: ["site"] } }]
---
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: status-fechado }
spec:
  selector: { matchLabels: { app: pedidos } }
  action: DENY
  rules:
    - to: [{ operation: { paths: ["/status/*"] } }]
```

```bash
kubectl exec deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' pedidos/get
kubectl exec deploy/site -- curl -s -w '  %{http_code}\n' pedidos/status/200
```

```text saída
200
RBAC: access denied  403
```

## Quem barrou?

Para o programa, os dois 403 são iguais. Para o proxy, não. Ligue o registro dele e veja o nome da regra:

```bash
istioctl proxy-config log deploy/pedidos --level rbac:debug
kubectl exec deploy/site -- curl -s -o /dev/null pedidos/status/200
kubectl logs deploy/pedidos -c istio-proxy | grep 'enforced denied'
```

```text a regra culpada
enforced denied, matched policy ns[default]-policy[status-fechado]-rule[0]
```

`ns[default]-policy[status-fechado]-rule[0]`: namespace, nome da regra e a posição dela. Quando a recusa vem de **falta** de ALLOW, o texto é `matched policy none`. Volte o registro ao normal com `--level rbac:warning`.

## Quando usar cada uma

```ramos
O que você quer?
Dizer quem pode -> ALLOW: o dia a dia
Um muro que nenhuma liberação futura fure -> DENY
Uma decisão que depende de dados de fora -> CUSTOM, com OPA ou outro serviço
Só marcar para um sistema de auditoria -> AUDIT
```

Bons usos de `DENY` são poucos e largos: "nada de fora do namespace chega ao banco", "ninguém pede `/admin` sem token". A equipe da plataforma escreve o DENY, as equipes escrevem os ALLOW, e **um ALLOW distraído não abre o que foi trancado**.

## A pegadinha do NOT

Para negar "todos, menos a equipe de cobrança":

```yaml trecho
action: DENY
rules:
  - from:
      - source:
          notNamespaces: ["cobranca"]
```

Quem chega **sem certificado** não tem namespace. Isso quer dizer que ele também "não é da cobrança", e é barrado. Aqui o resultado é o desejado. Em um `ALLOW` com `notNamespaces`, o mesmo raciocínio **abriria** a porta para o desconhecido. A documentação resume em uma recomendação: ALLOW com campos positivos, DENY com campos negativos.

## E o AUDIT?

`AUDIT` marca o pedido para um sistema de auditoria que saiba ler a marca. Sozinho, ele não grava nada em lugar nenhum, e a documentação avisa que é preciso ter um complemento que o suporte. Para saber quem chamou quem, o [log de acesso](/conceitos/logs-de-acesso-do-envoy) resolve sem peça nova.

> [!nao] Usar DENY para tudo
>
> Uma lista de proibições nunca fica completa: falta sempre o caminho que alguém criou ontem. Comece por [negar tudo](/conceitos/negar-tudo-e-liberar-o-necessario) e use o DENY para os poucos muros que não podem cair.

> [!atencao] Primeiro o não, depois o sim
>
> CUSTOM, DENY, ALLOW, nessa ordem. Um DENY ganha de qualquer ALLOW. Use ALLOW no dia a dia, DENY para muros e o registro `rbac` para saber qual regra barrou.

> [!definicao]
>
> O **trust domain** é o nome do grupo que confia na mesma raiz. Ele aparece no começo de toda identidade: em `spiffe://cluster.local/ns/default/sa/site`, o domínio é `cluster.local`. Não é um endereço de internet, só um nome.

> [!analogia] O sobrenome da família
>
> "Ana" há muitas. "Ana **Moreira**" diz de que família ela é. Quando duas famílias se juntam em uma festa, o sobrenome resolve a confusão. E trocar o sobrenome depois de adulto dá trabalho: por um tempo, o banco precisa aceitar **os dois**.

```animacao
sobrenome-da-familia-istio
```

## Escolher na instalação

```yaml dominio.yaml
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  profile: ambient
  meshConfig:
    trustDomain: producao.floricultura
```

```bash
istioctl install -f dominio.yaml -y
```

```bash
kubectl exec deploy/site -- curl -s pedidos/headers | grep -A1 Client-Cert
```

```text a identidade, com o sobrenome novo
By=spiffe://producao.floricultura/ns/default/sa/pedidos
URI=spiffe://producao.floricultura/ns/default/sa/site
```

## A regra não precisa saber o sobrenome

Esta regra só deixa o `site` falar com o `frete`, e foi escrita com `cluster.local`:

```yaml regra.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata:
  name: frete
spec:
  selector:
    matchLabels: { app: frete }
  action: ALLOW
  rules:
    - from:
        - source:
            principals: ["cluster.local/ns/default/sa/site"]
```

```bash
kubectl exec deploy/site -- curl -s -w "  %{http_code}\n" frete
```

```text o site chamou
frete v2
  200
```

Funcionou, mesmo com o domínio diferente. Nas regras, `cluster.local` é um **apelido** para "o domínio deste mesh, qualquer que seja". Escreva assim, e as regras sobrevivem a uma mudança de nome.

E a prova de que a regra está mesmo filtrando: a chamada de um pod com outra conta.

```bash
kubectl run intruso --image=curlimages/curl:8.16.0 -- sleep infinity
kubectl exec intruso -- curl -s -w "  %{http_code}\n" frete
```

```text o intruso chamou
RBAC: access denied 403
```

## Mudar com o carro andando

Trocar o domínio de um mesh em uso tem um meio do caminho: pods com o nome velho e pods com o nome novo. O `trustDomainAliases` lista os nomes antigos que ainda valem:

```yaml mudanca.yaml
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  profile: ambient
  meshConfig:
    trustDomain: producao.floricultura
    trustDomainAliases:
      - cluster.local            # o nome antigo, aceito durante a troca
```

O istiod escreve os dois nomes na regra que manda aos proxies:

```bash
istioctl proxy-config listener deploy/frete-v1 --port 15006 -o json | grep -oE 'spiffe://[a-z./]*sa/site' | sort -u
```

```text a mesma regra, depois do alias
cluster.local/ns/default/sa/site
producao.floricultura/ns/default/sa/site
```

**A mudança em quatro passos**

```fluxo
Instalar com o nome novo e o antigo em trustDomainAliases
Reiniciar os pods, namespace por namespace
Conferir que nenhum documento tem mais o nome antigo
Tirar o antigo da lista
```

## Um domínio ou vários?

```ramos
Os clusters são da mesma equipe e do mesmo ambiente?
Sim -> o mesmo domínio em todos: um serviço tem o mesmo nome em qualquer cluster
Produção e homologação -> domínios diferentes: uma regra de produção nunca aceita homologação
Empresas diferentes -> domínios diferentes, com federação entre as raízes
```

> [!nao] Usar o mesmo domínio e a mesma raiz em homologação e produção
>
> O serviço `site` de homologação vira **a mesma pessoa** que o de produção. Se as redes se encontrarem, as regras deixam passar. Dê um nome para cada ambiente, e uma raiz também.

> [!atencao] Escolha cedo, escreva cluster.local
>
> Defina o domínio na primeira instalação. Nas regras, use sempre `cluster.local`, que aponta para o domínio atual. Para mudar, aceite os dois nomes durante a troca.

> [!definicao]
>
> Uma **revisão** é uma instalação do istiod com **nome próprio**. Duas revisões convivem no mesmo cluster, cada uma com os seus pods. Uma **tag** é um apelido, como `prod`, que aponta para uma revisão e pode passar a apontar para outra.

> [!analogia] A placa "médico de plantão"
>
> Os pacientes não procuram pela **doutora Ana**. Seguem a placa "plantão". Hoje a placa leva à sala da Ana; amanhã, à do Beto. Ninguém precisa avisar trezentos pacientes: muda-se a **placa**.

```animacao
placa-de-plantao-istio
```

## Um segundo istiod

Já existe um istiod sem nome, a revisão `default`. Suba outro, da versão anterior, ao lado:

```bash
istioctl install --set profile=minimal --set revision=1-32-1 --set tag=1.32.1-distroless -y
kubectl get pods -n istio-system -l app=istiod -L istio.io/rev
```

```text dois ao mesmo tempo
NAME                             READY   STATUS    RESTARTS   AGE   REV
istiod-1-32-1-569b584bd6-4xw2n   1/1     Running   0          26s   1-32-1
istiod-7dbb79dcbc-zqnnt          1/1     Running   0          42s   default
```

O nome não aceita ponto, por isso `1-32-1`. E o jeito certo é usar o `istioctl` **da própria versão**; aqui usamos o da 1.32.2 com a imagem da 1.32.1, para caber no laboratório.

Instalar não muda nada para ninguém: nenhum pod trocou de istiod.

## O namespace escolhe

```bash
kubectl create namespace vendas
kubectl label namespace vendas istio.io/rev=1-32-1
```

O `proxy-status` responde por **uma** revisão de cada vez. Sem dizer qual, ele mostra só a padrão. Pergunte às duas:

```bash
for r in default 1-32-1; do
  istioctl proxy-status --revision $r | awk 'NR > 1 {print $1, $3, $4}'
done | column -t
```

```text quem está com quem
frete-v1.default  istiod         1.32.2
frete-v2.default  istiod         1.32.2
pedidos.default   istiod         1.32.2
site.default      istiod         1.32.2
frete-v1.vendas   istiod-1-32-1  1.32.1
frete-v2.vendas   istiod-1-32-1  1.32.1
pedidos.vendas    istiod-1-32-1  1.32.1
site.vendas       istiod-1-32-1  1.32.1
```

`default` usa o istiod sem nome; `vendas`, o `1-32-1`. A mesma loja, em dois mundos.

## A placa

Escrever `1-32-1` em cinquenta namespaces é um problema para o futuro você. Use um apelido:

```bash
istioctl tag set prod --revision 1-32-1
kubectl label namespace vendas istio.io/rev=prod --overwrite
istioctl tag list
```

```text saída
Revision tag "prod" created, referencing control plane revision "1-32-1". To enable injection using this
revision tag, use 'kubectl label namespace <NAMESPACE> istio.io/rev=prod'
namespace/vendas labeled
TAG     REVISION NAMESPACES
prod    1-32-1   vendas
default default  
```

No dia da mudança, **uma** linha redireciona todos os namespaces com a etiqueta `prod`:

```bash
istioctl tag set prod --revision default --overwrite
kubectl rollout restart deployment -n vendas
```

```text depois da troca
frete-v1.vendas  istiod  1.32.2
frete-v2.vendas  istiod  1.32.2
pedidos.vendas   istiod  1.32.2
site.vendas      istiod  1.32.2
```

Mudar a tag sozinha **não** mexe nos pods que já estão de pé. A troca acontece quando o pod renasce, e é por isso que existe o `rollout restart`.

## Quem ganha quando há duas etiquetas

```ramos
O que o namespace tem?
istio-injection=enabled -> a revisão padrão
istio.io/rev=prod -> a revisão para onde a tag prod aponta
As duas ao mesmo tempo -> istio-injection ganha, e a outra é ignorada
Nenhuma -> sem sidecar
```

O caso das duas é um clássico: você muda a `istio.io/rev`, reinicia, e nada acontece. Remova a antiga com `istio-injection-`, com o traço no fim.

## Quem é a revisão "default"?

A tag de nome `default` tem poderes a mais: é ela que atende `istio-injection=enabled`, que valida as regras novas e que escreve o estado dos recursos. Em uma instalação só com revisões, aponte-a também:

```bash
istioctl tag set default --revision 1-32-2
```

**O caminho com tags**

```fluxo
Instale a versão nova como revisão, sem mexer na antiga
Crie as tags prod e teste
Os namespaces usam as TAGS, nunca o número
Para atualizar, mude a tag e reinicie
Remova a revisão antiga quando ninguém mais usar
```

> [!nao] Remover a revisão antiga sem conferir
>
> Os pods que ainda apontam para ela ficam sem istiod: param de receber regras e, mais tarde, os certificados vencem. Antes, `istioctl proxy-status --revision 1-32-1` tem que vir vazio.

> [!atencao] Número para o istiod, apelido para os times
>
> Cada versão vira uma revisão. Os namespaces seguem a tag. Atualizar é girar a placa e reiniciar os pods.

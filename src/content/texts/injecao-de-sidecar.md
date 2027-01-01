> [!definicao]
>
> **Injeção** é o ato de acrescentar o proxy ao pod. Acontece **quando o pod é criado**, e quem decide são etiquetas: uma no **namespace**, outra, opcional, no **pod**.

> [!analogia] O café da manhã incluído
>
> O hotel inclui café para **todos do andar** (namespace). Um hóspede pode avisar na recepção que **não quer**, e outro, de um andar sem café, pode **pedir**. O que decide é o que estava anotado **no check-in**: mudar de ideia no terceiro dia não traz o café de ontem.

```animacao
cafe-da-manha-incluido-istio
```

## As duas etiquetas

| Namespace `istio-injection` | Pod `sidecar.istio.io/inject` | Ganha proxy? |
| --- | --- | --- |
| `enabled` | sem etiqueta | Sim |
| `enabled` | `"false"` | Não |
| sem etiqueta | sem etiqueta | Não |
| sem etiqueta | `"true"` | Sim |
| `disabled` | qualquer | Não |

As aspas em `"true"` e `"false"` são obrigatórias: etiqueta é sempre texto.

## As quatro primeiras linhas, na prática

```bash
kubectl create namespace com-cafe
kubectl create namespace sem-cafe
kubectl label namespace com-cafe istio-injection=enabled

for ns in com-cafe sem-cafe; do
  kubectl run comum   -n $ns --image=mccutchen/go-httpbin:v2.15.0
  kubectl run excecao -n $ns --image=mccutchen/go-httpbin:v2.15.0 \
    --labels="sidecar.istio.io/inject=$([ $ns = com-cafe ] && echo false || echo true)"
done
```

```bash
kubectl get pods -A | grep -E 'NAMESPACE|cafe'
```

```text saída
NAMESPACE            NAME                                                READY   STATUS    RESTARTS      AGE
com-cafe             comum                                               2/2     Running   0             4s
com-cafe             excecao                                             1/1     Running   0             4s
sem-cafe             comum                                               1/1     Running   0             4s
sem-cafe             excecao                                             2/2     Running   0             3s
```

**2/2** tem proxy, **1/1** não tem. Bate com a tabela.

## Ver antes de criar

`kube-inject` mostra como o pod ficaria. Serve para revisar e para clusters em que a injeção automática não é permitida:

```bash
kubectl create deployment teste --image=nginx --dry-run=client -o yaml |
  istioctl kube-inject -f - | grep ' image:'
```

```text saída
      - image: nginx
        image: docker.io/istio/proxyv2:1.32.2-distroless
        image: docker.io/istio/proxyv2:1.32.2-distroless
```

## Como acontece

**O pod nasce**

```fluxo
Você pede um pod
O Kubernetes consulta o istiod
O istiod lê as etiquetas do namespace e do pod
Devolve o pod com o proxy, ou sem mudança
O Kubernetes cria o resultado
```

## Quando deixar de fora

```ramos
Este pod precisa do proxy?
Usa a rede da própria máquina (hostNetwork) -> Não dá: o Istio nem tenta
É um agente de monitoramento que lê todo mundo -> Costuma ficar de fora
É uma tarefa que termina -> Com sidecar nativo, pode entrar
É um programa comum -> Deixe entrar
```

> [!sim] Dois jeitos de etiquetar, um de cada vez
>
> Quem usa revisões troca `istio-injection=enabled` por `istio.io/rev=NOME`. Se as duas estiverem no namespace, vale a primeira, e a troca de revisão não acontece.

> [!nao] Pôr a etiqueta no Deployment em vez de no pod
>
> A etiqueta de exceção vai em `spec.template.metadata.labels`. Em `metadata.labels`, no topo do arquivo, ela marca o Deployment, e o pod nasce sem ela.

> [!atencao] Decidido no check-in
>
> Namespace liga, pod faz exceção, e só vale para pods novos. Na dúvida, conte as caixas: 2/2 está no mesh.

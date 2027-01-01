> [!definicao]
>
> Fazer **backup do Istio** é guardar quatro coisas: as **regras** que você criou, as **rotas** da Gateway API, o **arquivo da instalação** e o segredo da **autoridade** que assina os certificados. O resto o Istio recria.

> [!analogia] A receita e o fermento
>
> Se a padaria pegar fogo, o forno se compra de novo. O que não se compra é o **caderno de receitas** e o pote de **fermento da bisavó**. Guarde os dois fora da padaria. E faça um pão com a cópia, para ter certeza de que a letra dá para ler.

```animacao
caderno-e-fermento-istio
```

## O que guardar

| O quê | Onde mora | Sem isso |
| --- | --- | --- |
| Regras do Istio | Recursos `*.istio.io` | Rotas, limites e permissões somem |
| Rotas de entrada | Recursos `*.gateway.networking.k8s.io` | O site não abre |
| Instalação | Seu `istio.yaml`, ou os valores do Helm | Reinstala com o padrão |
| Autoridade | Segredo `cacerts` ou `istio-ca-secret` | Os certificados antigos deixam de valer |
| Certificados da entrada | Segredos do tipo `tls` | HTTPS fora até emitir outros |

## Uma cópia de tudo

```bash copia.sh
# junta todos os tipos do Istio e da Gateway API, e guarda sem os campos do cluster
tipos=$(kubectl api-resources --verbs=list -o name \
  | grep -E '(istio\.io|gateway\.networking\.k8s\.io)$' | paste -sd,)
kubectl get "$tipos" -A -o json | jq '
  .items |= map(select(.kind != "GatewayClass") |
    del(.status, .metadata.uid, .metadata.resourceVersion, .metadata.generation,
        .metadata.creationTimestamp, .metadata.managedFields,
        .metadata.annotations["kubectl.kubernetes.io/last-applied-configuration"]))' > mesh.json
jq -r '.items[] | "\(.kind)  \(.metadata.namespace)/\(.metadata.name)"' mesh.json | sort | column -t
```

```bash
bash copia.sh
```

```text o que foi guardado
AuthorizationPolicy  default/pedidos
DestinationRule      default/frete
PeerAuthentication   istio-system/default
VirtualService       default/frete
```

O `del(...)` tira o que pertence **àquele** cluster: número de identidade, versão, datas. Com eles, a restauração em outro lugar falha.

## Restaurar, de verdade

Um acidente:

```bash
kubectl delete virtualservices,authorizationpolicies,peerauthentications -A --all
```

```text saída
authorizationpolicy.security.istio.io "pedidos" deleted from default namespace
peerauthentication.security.istio.io "default" deleted from istio-system namespace
virtualservice.networking.istio.io "frete" deleted from default namespace
```

E a volta:

```bash
kubectl apply -f mesh.json
kubectl exec deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' pedidos/get
```

```text saída
destinationrule.networking.istio.io/frete unchanged
virtualservice.networking.istio.io/frete created
authorizationpolicy.security.istio.io/pedidos created
peerauthentication.security.istio.io/default created
200
```

Para conferir se nada ficou de fora, compare o cluster com a cópia:

```bash
kubectl diff -f mesh.json && echo 'nenhuma diferença'
```

```text saída
nenhuma diferença
```

## A autoridade, com cuidado

```bash
kubectl get secret -n istio-system | grep -E 'NAME|cacerts|istio-ca-secret'
```

```text saída
NAME              TYPE               DATA   AGE
istio-ca-secret   istio.io/ca-root   5      41m
```

Este segredo contém a **chave** que assina a identidade de todos os serviços. Quem tem a cópia se passa por qualquer um. Guarde em um cofre de segredos, cifrado, e **nunca** no Git nem junto do `mesh.json`.

## O melhor backup é o Git

Se cada regra nasceu em um repositório, a cópia já existe, com histórico e com o motivo de cada mudança. O arquivo acima vira uma segunda rede, e um jeito de achar o que alguém criou **por fora**.

```ramos
Que cópia usar quando?
Apaguei uma regra -> git revert, ou kubectl apply do arquivo
Apaguei tudo -> o repositório inteiro, ou o mesh.json
Perdi o cluster -> instalação, autoridade, regras, nessa ordem
```

**A ordem para reconstruir**

```fluxo
Instale os tipos da Gateway API
Ponha de volta o segredo da autoridade
Instale o Istio com o mesmo arquivo
Aplique as regras
Suba os programas, e confira com istioctl analyze
```

> [!nao] Confiar na cópia que nunca foi aberta
>
> Uma vez por semestre, suba um cluster de teste, restaure tudo e faça um pedido passar. É ali que se descobre que faltou um namespace.

> [!atencao] Quatro coisas e um ensaio
>
> Regras, rotas, instalação e autoridade. O Git cobre as três primeiras; a chave vai para um cofre. E a cópia só existe depois de restaurada.

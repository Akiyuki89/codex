> [!definicao]
>
> O **OpenShift** é o Kubernetes da Red Hat, com regras de segurança mais fechadas. Há o **OpenShift Service Mesh**, vendido com suporte, e dá para instalar o Istio comum com um **perfil** feito para ele.

> [!analogia] Entrar em um prédio de alta segurança
>
> Em um prédio comum, você sobe e instala o quadro. Aqui, a mesma tarefa pede **credencial**, ferramenta aprovada e acompanhante. Não é má vontade: é a regra da casa. O perfil é a credencial já preenchida.

```animacao
predio-de-alta-seguranca-istio
```

## Os dois caminhos

| | OpenShift Service Mesh 3 | Istio de código aberto |
| --- | --- | --- |
| Instala por | Operador, pelo painel | istioctl ou Helm, com o perfil |
| Por baixo | Sail Operator | O próprio Istio |
| Versão do Istio | Alguns meses atrás | A que você quiser |
| Suporte | Red Hat | Comunidade |

A versão 2 era baseada em um projeto chamado **Maistra**, com recursos diferentes (`ServiceMeshControlPlane`). A 3 usa o Istio de verdade, com o recurso `Istio`. Um tutorial que fala em Maistra é da época anterior, e a troca de uma para a outra é uma migração.

## O perfil

```bash trecho
istioctl install --set profile=openshift            # com sidecar
istioctl install --set profile=openshift-ambient    # sem sidecar
```

Veja no que o perfil do OpenShift difere do comum:

```bash
diff <(istioctl manifest generate --set profile=ambient | grep -E '^  namespace:' | sort | uniq -c) \
     <(istioctl manifest generate --set profile=openshift-ambient | grep -E '^  namespace:' | sort | uniq -c)
```

```text saída
1c1,3
<      22   namespace: istio-system
---
>       1   namespace: default
>      14   namespace: istio-system
>       9   namespace: kube-system
```

O agente CNI e o ztunnel vão para o **kube-system**, porque é ali que o OpenShift aceita peças com esse nível de permissão.

## As regras da casa

O OpenShift troca o Pod Security comum por **SCCs** (restrições de contexto de segurança). Por padrão, cada pod roda com um número de usuário sorteado, e nunca como root. O agente CNI vem ligado nos dois perfis justamente para que os seus pods não precisem de permissão de rede.

```ramos
O pod não nasce no OpenShift
"unable to validate against any security context constraint" -> A imagem exige um usuário fixo ou root
"failed calling webhook" -> O istiod não está pronto
Sobe e reinicia com ambient, por falha de sonda -> Falta o ajuste da rede, abaixo
```

## Sondas no ambient

A documentação do Istio pede que a rede OVN-Kubernetes use o modo local (`routingViaHost: true`), ou as sondas de saúde não chegam aos pods:

```bash trecho
oc patch networks.operator.openshift.io cluster --type=merge -p \
  '{"spec":{"defaultNetwork":{"ovnKubernetesConfig":{"gatewayConfig":{"routingViaHost":true}}}}}'
```

É uma mudança na rede do **cluster inteiro**: combine com quem cuida dele.

## Entrada

O OpenShift tem o recurso **Route**, com um proxy próprio. Ele pode continuar existindo na frente ou ao lado do Gateway do Istio. Para o serviço dentro do mesh, entre pelo Gateway: uma Route direta ao pod chega **sem a identidade** do mesh e é recusada se o mTLS for obrigatório.

> [!nao] Dar `anyuid` a todo mundo para "fazer funcionar"
>
> A permissão libera rodar como root e desfaz o principal cuidado do OpenShift. Com o agente CNI, o Istio não precisa dela nos seus namespaces.

> [!atencao] Credencial preenchida
>
> Service Mesh 3 para quem quer suporte; perfis `openshift` e `openshift-ambient` para o Istio puro. As peças de rede ficam em `kube-system`. A comparação dos perfis foi gerada aqui; o resto vem das documentações do Istio e da Red Hat.

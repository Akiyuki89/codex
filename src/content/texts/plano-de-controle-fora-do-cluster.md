> [!definicao]
>
> No modelo comum, o istiod vive no mesmo cluster dos programas. No modelo **externo**, ele fica em **outro cluster**, e os proxies falam com ele pela rede.

> [!analogia] A portaria remota
>
> Em muitos prédios, o porteiro não está mais na guarita: fica em uma **central** que atende dezenas de prédios por câmera e interfone. Os portões continuam em cada prédio. Uma equipe só cuida da central, e o síndico só diz as **regras da casa**.

```animacao
portaria-remota-istio
```

## Quem é quem

| Peça | Onde fica |
| --- | --- |
| istiod | No cluster **externo** |
| Gateway que expõe o istiod | No cluster externo |
| Seus programas e proxies | No cluster **remoto** |
| Suas regras (HTTPRoute, AuthorizationPolicy…) | No cluster remoto, que o istiod lê de longe |

**Como eles se encontram**

```fluxo
O proxy nasce no cluster remoto
Procura o istiod pelo endereço público do cluster externo
Prova quem é e recebe regras e documento
O istiod lê as regras pela API do Kubernetes do cluster remoto
O tráfego dos programas nunca sai do cluster remoto
```

O último passo importa: só as **ordens** viajam. As mensagens dos programas continuam onde estavam.

## Vantagens e custos

| A favor | Contra |
| --- | --- |
| Duas equipes, cada uma com o seu acesso | Dois clusters para manter |
| Atualizar o comando não mexe no cluster dos programas | A ligação entre os dois vira ponto crítico |
| Uma central pode servir vários clusters | Mais difícil de investigar |

Se a ligação cair, vale o que você viu em [Plano de controle](/conceitos/plano-de-controle-e-plano-de-dados): o que existe continua, e o que é novo espera.

## Como se instala

O cluster dos programas usa o perfil **remote**, apontando para o endereço do istiod:

```yaml exemplo
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  profile: remote
  values:
    global:
      istioNamespace: external-istiod
      configCluster: true # é daqui que as regras são lidas
    istiodRemote:
      injectionURL: https://istiod.exemplo.com.br:15017/inject/cluster/loja/net/rede1
    base:
      validationURL: https://istiod.exemplo.com.br:15017/validate
```

No externo, instalam-se um gateway que expõe as portas 15012 e 15017 e um istiod que recebe a credencial do cluster remoto, criada por `istioctl create-remote-secret`. O roteiro completo está na página "Install Istio with an External Control Plane" do projeto. Este exemplo vem de lá: o curso não montou os dois clusters nesse modelo.

Em 2026, o recurso é **beta**.

## Preciso disso?

```ramos
O que vocês querem?
Que a nuvem cuide do istiod -> Use o mesh gerenciado dela: já é este modelo, pronto
Uma equipe central servindo muitas equipes e clusters -> Vale estudar
Só aguentar a queda de uma cópia -> Duas ou três cópias do istiod no mesmo cluster
Vários clusters que conversam -> Veja os modelos de multicluster
```

> [!nao] Expor o istiod sem proteger
>
> As portas 15012 e 15017 passam a aceitar ligação de fora. Limite as origens no firewall, use certificado válido e nunca exponha a **15010**, que fala sem cifra.

> [!atencao] Central em outro prédio
>
> As regras e os programas ficam em um cluster, e o comando em outro. Separa responsabilidades e cobra duas estruturas. Para a maior parte das equipes, cópias do istiod no mesmo cluster resolvem.

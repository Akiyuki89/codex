> [!definicao]
>
> O **SPIRE** emite identidades no padrão SPIFFE. Com ele, o istiod continua mandando rotas e regras, mas **quem assina os documentos** é o SPIRE. O ganho está nas provas: ele confere a máquina, e não só a conta de serviço.

> [!analogia] O visto no consulado
>
> Para o crachá do escritório, mostrar o RG resolve. Para o **visto**, o consulado pede RG, comprovante de endereço, a passagem e uma entrevista. O documento final parece igual. O que mudou foi **quantas provas** foram conferidas antes do carimbo.

```animacao
visto-no-consulado-istio
```

Este artigo segue a documentação oficial do Istio e do SPIRE, em dezembro de 2026. O SPIRE tem vários componentes e não foi ligado ao cluster do curso. A configuração do Istio, essa sim, passou pelo conferidor do `istioctl`.

## As peças

| Peça | Onde roda | Faz |
| --- | --- | --- |
| Servidor SPIRE | Um ou mais pods | Guarda a raiz e a lista de quem pode ter identidade |
| Agente SPIRE | Um por máquina | Confere os programas daquela máquina |
| Driver CSI do SPIFFE | Um por máquina | Leva o soquete do agente para dentro do pod |
| Controller Manager | Junto do servidor | Registra os pods sozinho, por etiqueta |

**Do pod ao documento**

```fluxo
O agente prova ao servidor em que máquina ele está
O pod nasce, com o soquete montado pelo driver CSI
O Envoy pede a identidade pelo soquete
O agente confere no Kubernetes que pod é aquele
Há registro que combina? O documento é entregue
Não há? O proxy espera, e o pod não fica pronto
```

O último passo surpreende: **sem registro, sem identidade**. O padrão é negar.

## Registrar os pods

```yaml trecho
apiVersion: spire.spiffe.io/v1alpha1
kind: ClusterSPIFFEID
metadata:
  name: sidecars
spec:
  spiffeIDTemplate: "spiffe://{{ .TrustDomain }}/ns/{{ .PodMeta.Namespace }}/sa/{{ .PodSpec.ServiceAccountName }}"
  podSelector:
    matchLabels:
      spiffe.io/spire-managed-identity: "true"
```

O molde do nome não é livre: o Istio **exige** a forma `spiffe://domínio/ns/lugar/sa/conta`.

## Ensinar o Istio

Um molde de injeção chamado `spire` põe o soquete dentro do sidecar:

```yaml spire.yaml
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  meshConfig:
    trustDomain: producao.floricultura     # IGUAL ao do SPIRE
  values:
    sidecarInjectorWebhook:
      templates:
        spire: |
          metadata:
            labels:
              spiffe.io/spire-managed-identity: "true"
          spec:
            initContainers:
              - name: istio-proxy
                volumeMounts:
                  - name: workload-socket
                    mountPath: /run/secrets/workload-spiffe-uds
                    readOnly: true
            volumes:
              - name: workload-socket
                csi: { driver: "csi.spiffe.io", readOnly: true }
```

```bash
istioctl manifest generate -f spire.yaml | grep -c 'csi.spiffe.io'
```

```text o molde entrou na configuração do injetor
4
```

E cada Deployment escolhe usar os dois moldes:

```yaml trecho
metadata:
  annotations:
    inject.istio.io/templates: "sidecar,spire"
```

O molde mexe em `initContainers`, e não em `containers`: a partir do Kubernetes 1.33 o sidecar do Istio nasce lá, como [sidecar nativo](/conceitos/sidecar-do-istio). Em exemplos antigos está no outro lugar, e o soquete não chega ao proxy.

## Conferir quem assinou

```text o mesmo comando de sempre
istioctl proxy-config secret deploy/site -o json |
  jq -r '.dynamicActiveSecrets[0].secret.tlsCertificate.certificateChain.inlineBytes' |
  base64 -d | openssl x509 -noout -subject -issuer
```

Com o SPIRE, segundo a documentação, o `subject` do documento traz `O = SPIRE`.

## Vale a pena?

```ramos
Onde estão os seus serviços?
Só no Kubernetes, um cluster -> fique com o istiod: menos peças
Kubernetes e máquinas soltas -> SPIRE dá o mesmo tipo de nome aos dois
Exigência de provar o hardware -> SPIRE, com atestação da máquina
Várias empresas ou raízes -> SPIRE, com federação
```

> [!nao] Trocar os trust domains de lugar
>
> Se o SPIRE diz `producao.floricultura` e o Istio diz `cluster.local`, os documentos chegam e as conversas falham. A documentação pede o **mesmo** domínio nos dois, letra por letra.

> [!atencao] Outro cartório, mais provas
>
> O SPIRE troca o emissor, e as regras do Istio continuam iguais. Ele cobra em peças para operar; entra quando há serviços fora do cluster ou exigência de provar a máquina.

> [!definicao]
>
> A **autoridade certificadora** (CA) é quem assina os documentos em que todos confiam. No Istio, ela é uma parte do istiod. Antes era um programa separado, o **Citadel**, e o nome ainda aparece em métricas e configurações.

> [!analogia] O carimbo do cartório
>
> O que dá valor ao documento é o **carimbo**. Qualquer um pode olhar a marca e comparar com o modelo pendurado na parede. Já o carimbo de metal fica no cofre: quem o levar para casa faz documento em nome de quem quiser.

```animacao
carimbo-no-cofre-istio
```

## O carimbo e o modelo na parede

```bash
kubectl get secret istio-ca-secret -n istio-system -o json | jq '.data | keys'
```

```text o cofre: os nomes, sem os valores
[
  "ca-cert.pem",
  "ca-key.pem",
  "cert-chain.pem",
  "key.pem",
  "root-cert.pem"
]
```

- `ca-key.pem`: a chave privada, o carimbo. **É o segredo mais valioso do mesh.**
- `ca-cert.pem`: a marca pública.

O modelo da parede vai para todos os namespaces, em um ConfigMap:

```bash
kubectl get configmap -A --field-selector metadata.name=istio-ca-root-cert
```

```text saída
NAMESPACE     NAME                DATA
default       istio-ca-root-cert  1
istio-system  istio-ca-root-cert  1
kube-system   istio-ca-root-cert  1
```

## Leia a raiz

```bash
kubectl get configmap istio-ca-root-cert -o jsonpath='{.data.root-cert\.pem}' |
  openssl x509 -noout -subject -issuer -dates -ext basicConstraints
```

```text saída
subject=O=cluster.local
issuer=O=cluster.local
notBefore=Dec 31 16:28:08 2026 GMT
notAfter=Dec 28 16:28:08 2036 GMT
X509v3 Basic Constraints: critical
    CA:TRUE
```

`subject` e `issuer` são iguais: a raiz **assinou a si mesma**. A validade é de dez anos, contra as 24 horas do documento de um pod.

## A corrente

Vamos conferir se o documento do `site` foi mesmo carimbado por essa raiz:

```bash
istioctl proxy-config secret deploy/site -o json |
  jq -r '.dynamicActiveSecrets[] | select(.name=="default")
         | .secret.tlsCertificate.certificateChain.inlineBytes' | base64 -d > site.pem
kubectl get configmap istio-ca-root-cert -o jsonpath='{.data.root-cert\.pem}' > raiz.pem

openssl verify -CAfile raiz.pem site.pem
```

```text saída
site.pem: OK
```

**Como o documento nasce**

```fluxo
O pod gera a chave dele e pede uma assinatura
O istiod pergunta ao Kubernetes de quem é o bilhete do pod
Confere se o nome pedido é o daquela conta
Assina com o ca-key.pem
O proxy confere os vizinhos com o modelo da parede
```

## Quem pode abrir o cofre?

```bash
for conta in site frete; do
  kubectl auth can-i get secret/istio-ca-secret -n istio-system \
    --as system:serviceaccount:default:$conta
done
```

```text saída
no
no
```

As contas da loja não podem. Faça a mesma pergunta para as pessoas e os robôs de entrega do seu cluster. Quem lê Secrets do `istio-system` assina documento em nome de qualquer serviço.

## Os três arranjos

```ramos
De onde vem a raiz?
Você não fez nada -> o istiod cria a dele: bom para estudo e para um cluster só
A empresa já tem uma autoridade -> o istiod vira cartório de bairro, com carimbo dado por ela
Outro sistema assina tudo -> cert-manager ou SPIRE assinam, e o istiod só entrega
```

O segundo arranjo é o [próximo artigo](/conceitos/usar-a-sua-propria-autoridade-no-istio), e o terceiro aparece em [SPIRE com Istio](/conceitos/spire-com-istio). Dois clusters que vão conversar **precisam** de uma raiz em comum, e a de fábrica é diferente em cada instalação.

> [!nao] Apagar o istio-ca-secret "para renovar"
>
> O istiod cria outra raiz na hora, e os documentos antigos não combinam com os novos. Pods que ainda têm a raiz velha param de aceitar os outros. A troca de raiz é feita com as duas valendo juntas, como em [Rotação de certificados](/conceitos/rotacao-de-certificados-no-istio).

> [!atencao] Proteja o carimbo
>
> A raiz pública está em todo lugar e pode ser lida. A chave vive em um Secret do istio-system. Saiba quem consegue ler esse Secret antes de qualquer outra regra de segurança.

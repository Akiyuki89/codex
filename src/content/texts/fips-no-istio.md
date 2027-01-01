> [!definicao]
>
> **FIPS 140** é uma norma do governo dos Estados Unidos que diz que criptografia pode ser usada e como o módulo é testado. Quem vende para governo, banco ou saúde de lá encontra essa exigência. No Istio, a variável `COMPLIANCE_POLICY` faz o mesh usar só o que a norma aprova.

> [!analogia] A receita da merenda
>
> Na cantina de casa, você usa o tempero que quiser. Na **merenda da escola**, há uma lista do que pode ir na panela. Seguir a lista é uma coisa. Ter a cozinha **vistoriada, com o selo na parede**, é outra. Dá para cumprir a primeira e não ter a segunda.

```animacao
receita-da-merenda-istio
```

## Duas coisas diferentes

```ramos
O que o contrato pede?
"Usar algoritmos aprovados" -> a política de conformidade resolve
"Usar módulo validado, com número de certificado" -> precisa de uma distribuição que tenha o certificado
Não pede nada -> não ligue: o padrão do Istio já é bom
```

A imagem oficial do Istio não tem o módulo validado, e o próprio proxy conta:

```bash
kubectl exec deploy/site -c istio-proxy -- envoy --version
```

```text saída
versão: .../1.40.3-dev/Clean/RELEASE/BoringSSL
```

O fim diz `BoringSSL`, a biblioteca de criptografia comum. Em uma compilação para FIPS, a palavra é `BoringSSL-FIPS`. Fornecedores vendem distribuições do Istio assim. Este artigo cuida da primeira linha.

## Antes

O proxy do `pedidos` diz o que aceita na entrada:

```bash
POD=$(kubectl get pod -l app=pedidos -o name | cut -d/ -f2)
istioctl proxy-config listener $POD --port 15006 -o json |
  jq -c '[.. | .tlsParams? | select(.)] | unique[]'
```

```text saída
{
  "tlsMinimumProtocolVersion": "TLSv1_2",
  "tlsMaximumProtocolVersion": "TLSv1_3",
  "cipherSuites": [
    "ECDHE-ECDSA-AES256-GCM-SHA384",
    "ECDHE-RSA-AES256-GCM-SHA384",
    "ECDHE-ECDSA-AES128-GCM-SHA256",
    "ECDHE-RSA-AES128-GCM-SHA256",
    "AES256-GCM-SHA384",
    "AES128-GCM-SHA256"
  ]
}
```

## Depois

```yaml mesh-fips.yaml
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  profile: ambient
  values:
    pilot:
      env:
        COMPLIANCE_POLICY: fips-140-3
```

```bash
istioctl install -f mesh-fips.yaml -y
kubectl rollout restart deployment pedidos site
```

```text a mesma pergunta
{
  "tlsMinimumProtocolVersion": "TLSv1_2",
  "tlsMaximumProtocolVersion": "TLSv1_3",
  "cipherSuites": [
    "ECDHE-ECDSA-AES256-GCM-SHA384",
    "ECDHE-RSA-AES256-GCM-SHA384",
    "ECDHE-ECDSA-AES128-GCM-SHA256",
    "ECDHE-RSA-AES128-GCM-SHA256",
    "AES256-GCM-SHA384",
    "AES128-GCM-SHA256"
  ],
  "compliancePolicies": [
    "FIPS_202205"
  ]
}
```

E a loja continua de pé, com os dois lados usando a lista nova:

```bash
kubectl exec deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' pedidos/get
```

```text saída
200
```

## Os valores possíveis

| Valor | Limita a |
| --- | --- |
| vazio | Nada além do padrão do Istio |
| `fips-140-2` | TLS 1.2 e um grupo pequeno de cifras |
| `fips-140-3` | TLS 1.2 ou 1.3, AES-GCM e curvas P-256 ou P-384 |
| `pqc` | TLS 1.3 com a troca de chaves X25519MLKEM768 |

A política passa **por cima** do que estiver escrito em Gateways e DestinationRules, segundo a documentação, e vale também para as conexões com o lado de fora.

O `pqc` olha para outra direção: alguém pode **gravar hoje** a conversa cifrada e abri-la daqui a quinze anos, com um computador quântico. A troca de chaves nova fecha essa porta. Os dois lados precisam entendê-la, o que inclui todo cliente de fora.

## Quem fica do lado de fora

**Antes de ligar em produção**

```fluxo
Liste quem fala TLS com o seu gateway: aplicativos, parceiros, aparelhos
Veja a versão e a cifra de cada um no log de acesso
Teste em homologação, com os clientes de verdade
Ligue, reinicie os proxies e vigie as falhas de aperto de mãos
```

Um aparelho antigo que só fala uma cifra fora da lista perde a conexão, sem mensagem clara.

> [!nao] Escrever "somos FIPS" depois de mudar a variável
>
> A variável escolhe algoritmos. O selo depende do módulo exato, da versão testada e de um número de certificado publicado. Em auditoria, a frase certa é "usamos somente algoritmos aprovados", e o resto é com o fornecedor.

> [!atencao] Lista de ingredientes não é selo
>
> `COMPLIANCE_POLICY` restringe as cifras do mesh inteiro. Descubra o que o contrato pede, teste os clientes de fora e lembre de reiniciar os proxies.

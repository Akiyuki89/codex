> [!definicao]
>
> **SPIFFE** é um padrão aberto para dizer **quem é** um serviço. O nome dele tem cara de endereço: `spiffe://cluster.local/ns/default/sa/site`. O Istio põe esse nome dentro do certificado de cada pod.

> [!analogia] O crachá da empresa
>
> Pelo **lugar em que a pessoa está sentada** não dá para saber quem ela é: as mesas mudam. O crachá diz empresa, setor e nome, tem foto, **validade** e a assinatura do RH. Quem confere não precisa conhecer a pessoa, só confiar no RH.

```animacao
cracha-da-empresa-istio
```

## Lendo o nome

| Pedaço | Quer dizer |
| --- | --- |
| `spiffe://` | "Isto é uma identidade" |
| `cluster.local` | O **domínio de confiança**: a empresa |
| `ns/default` | O namespace: o setor |
| `sa/site` | A ServiceAccount: a pessoa |

O endereço de rede do pod não aparece. Ele muda a cada reinício e pode ser reaproveitado por outro; a conta, não.

## Abra o crachá do site

```bash
istioctl proxy-config secret deploy/site
```

```text saída
RESOURCE NAME     TYPE           STATUS     VALID CERT     SERIAL NUMBER                        NOT AFTER                NOT BEFORE
default           Cert Chain     ACTIVE     true           6149a38b157674d9b7742d90a2c2b1bc     2027-01-01T18:35:55Z     2026-12-31T18:33:55Z
ROOTCA            CA             ACTIVE     true           bf0fc3a5c9b5b3d64182b06ea12d4feb     2036-12-28T16:28:08Z     2026-12-31T16:28:08Z
```

`default` é o documento do próprio site. `ROOTCA` é a assinatura do cartório, usada para conferir os outros. Veja o que está escrito nele:

```bash
istioctl proxy-config secret deploy/site -o json |
  jq -r '.dynamicActiveSecrets[] | select(.name=="default")
         | .secret.tlsCertificate.certificateChain.inlineBytes' |
  base64 -d | openssl x509 -noout -dates -issuer -ext subjectAltName
```

```text saída
notBefore=Dec 31 18:33:55 2026 GMT
notAfter=Jan  1 18:35:55 2027 GMT
issuer=O=cluster.local
X509v3 Subject Alternative Name: critical
    URI:spiffe://cluster.local/ns/default/sa/site
```

- **URI:spiffe://...**: a identidade.
- **notBefore e notAfter**: 24 horas de validade, com uns minutos de folga no começo.
- **issuer**: o cartório do Istio.

## Quem dá o crachá?

**O pod nasce**

```fluxo
O Kubernetes entrega ao pod um bilhete que prova a conta dele
O pilot-agent cria uma chave secreta dentro do pod
Manda o bilhete e o pedido ao istiod
O istiod confere o bilhete com o Kubernetes e assina
O Envoy recebe o documento, sem gravar em disco
```

A chave secreta **nunca sai do pod**. Só o pedido viaja. No ambient, o ztunnel faz isso em nome dos pods da máquina dele, e guarda um documento **por conta**.

## Uma conta para cada serviço

Se todos os pods usam a conta `default`, todos têm o **mesmo nome**, e nenhuma regra consegue separar o site do frete. Confira:

```bash
kubectl get pods -o custom-columns=POD:.metadata.name,CONTA:.spec.serviceAccountName
```

```text saída
POD                         CONTA
frete-v1-58f9b5b999-6kgj6   frete
frete-v2-6fdfc68c8f-2mdsq   frete
pedidos-764566cbc-ndckv     pedidos
site-79977674f5-z4gvj       site
```

```ramos
A coluna CONTA mostra "default" em vários serviços?
Sim -> Crie uma ServiceAccount por serviço antes de escrever permissões
Não -> Cada um tem o seu nome: pode seguir
```

> [!nao] Dar permissão pelo endereço de rede
>
> Uma regra "deixe o 10.244.0.84 entrar" vale hoje. Amanhã aquele endereço é de outro pod. Escreva a regra com a identidade, como em [AuthorizationPolicy](/conceitos/authorizationpolicy).

> [!atencao] O nome vem da conta
>
> Domínio, namespace e conta de serviço formam o crachá, assinado pelo istiod e trocado todo dia. Dê uma conta a cada serviço: sem isso, todos têm o mesmo nome.

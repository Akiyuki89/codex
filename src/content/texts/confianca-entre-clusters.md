> [!definicao]
>
> No mTLS, cada lado mostra um certificado, e o outro confere **quem assinou**. Um Istio novo assina com uma autoridade que ele mesmo inventou. Dois clusters são duas autoridades inventadas, e ninguém reconhece ninguém. A **raiz comum** é uma autoridade acima das duas, em que ambas confiam.

> [!analogia] O diploma e o ministério
>
> Uma faculdade não conhece a outra. Quando você chega com o diploma, ela não liga para o reitor que assinou: ela olha se a faculdade é **reconhecida pelo ministério**. As duas são. Se uma delas perder o carimbo, o ministério cancela **só aquela**, e os diplomas da outra continuam valendo.

```animacao
diploma-e-ministerio-istio
```

## A corrente

```arvore
raiz/                      # fica fora dos clusters, guardada
├── intermediario-um/      # vai para o cluster um
│   ├── site               # certificado de um programa
│   └── frete
└── intermediario-dois/    # vai para o cluster dois
    └── frete
```

Quem recebe um certificado sobe a corrente até a raiz. Se chegar na **mesma** raiz, aceita.

## Monte com o que vem no pacote

O Istio traz um roteiro de `make` para gerar isso. Serve para estudo e testes:

```bash
mkdir certs && cd certs
make -f ../istio-1.32.2/tools/certs/Makefile.selfsigned.mk root-ca
make -f ../istio-1.32.2/tools/certs/Makefile.selfsigned.mk um-cacerts
make -f ../istio-1.32.2/tools/certs/Makefile.selfsigned.mk dois-cacerts
ls um
```

```text saída
ca-cert.pem
ca-key.pem
cert-chain.pem
root-cert.pem
```

Entregue a cada cluster a pasta **dele**, em um Secret com este nome exato, antes de instalar o Istio:

```bash
for c in um dois; do
  kubectl --context $c create namespace istio-system
  kubectl --context $c create secret generic cacerts -n istio-system \
    --from-file=$c/ca-cert.pem --from-file=$c/ca-key.pem \
    --from-file=$c/root-cert.pem --from-file=$c/cert-chain.pem
done
```

Repare no que **não** vai: `root-key.pem`, a chave da raiz. Com ela, qualquer um cria um cluster em que os seus confiam.

## Confira

A raiz dos dois tem de ser igual, e o intermediário, diferente. Dentro da pasta `certs`:

```bash raizes.sh
for c in um dois; do
  for parte in root-cert ca-cert; do
    echo "$c  $parte  $(openssl x509 -in $c/$parte.pem -noout -fingerprint -sha256 | cut -d= -f2 | cut -c1-23)"
  done
done
```

```bash
bash raizes.sh
```

```text saída
um    root-cert  EB:E3:51:98:F5:26:AF:4F
um    ca-cert    C7:AB:E3:2D:CD:E3:24:1C
dois  root-cert  EB:E3:51:98:F5:26:AF:4F
dois  ca-cert    0E:33:D1:3F:25:CE:CA:6D
```

Agora a pergunta que cada proxy faz: este documento sobe até a **minha** raiz? Para ver um "não", crie uma terceira autoridade, de outra família, e confira os dois intermediários contra cada raiz:

```bash
openssl req -x509 -newkey rsa:2048 -nodes -days 30 -subj "/CN=outra raiz" -keyout outra.key -out outra.pem

openssl verify -CAfile um/root-cert.pem dois/ca-cert.pem     # a raiz comum
openssl verify -CAfile outra.pem        dois/ca-cert.pem     # uma raiz que não o conhece
```

```text saída
dois/ca-cert.pem: OK

O=Istio, CN=Intermediate CA, L=dois
error 20 at 0 depth lookup: unable to get local issuer certificate
error dois/ca-cert.pem: verification failed
```

O primeiro é o que você quer entre os clusters. O segundo é o que acontece com dois Istios instalados em separado.

Com os clusters no ar, compare o que está **instalado**, e não só os arquivos: leia o Secret `cacerts` de cada um com `kubectl --context`.

## O sintoma de raiz diferente

**O que acontece sem a raiz comum**

```fluxo
O proxy do cluster um tem o endereço de um pod do dois
Abre a conexão e recebe o certificado de lá
Sobe a corrente e chega a uma raiz que não conhece
Recusa: CERTIFICATE_VERIFY_FAILED, e o programa vê 503
```

Se metade das chamadas dá `503` e a outra metade funciona, compare as raízes antes de qualquer outra coisa.

## Em produção

```ramos
Quem assina?
Estudo e testes -> O Makefile do pacote
Já tenho uma autoridade na empresa -> Ela assina um intermediário por cluster
Muitos clusters, com troca automática -> cert-manager com istio-csr, ou SPIRE
```

O artigo [usar a sua própria autoridade](/conceitos/usar-a-sua-propria-autoridade-no-istio) mostra a troca em um mesh que já roda.

> [!nao] Dois Istios já em uso
>
> Trocar a raiz com o mesh no ar exige um período em que os dois lados confiam na **raiz velha e na nova**. Quem pula essa etapa derruba o próprio cluster antes de juntar o segundo.

> [!atencao] O mesmo ministério
>
> Uma raiz guardada fora, um intermediário para cada cluster, tudo antes de instalar. Se um intermediário vazar, só ele é trocado.

> [!definicao]
>
> Para dar um **certificado** HTTPS, a AWS pede uma prova de que o domínio é seu: criar um registro de **DNS** com um nome e um valor que ela inventa. Enquanto não encontra esse registro, o certificado fica em **Pending validation**, sem dizer o que está errado.

> [!analogia] A placa no portão
>
> O cartório quer saber se o terreno é seu. Ele pede: "pendure uma placa com o número 4817 no portão, que eu passo lá". Você pendura. **No terreno do vizinho.** O fiscal passa todo dia no seu, não vê nada e vai embora calado. Para você, a placa está lá. Para ele, não.

```animacao
placa-no-portao-aws
```

## O que a AWS pede

Em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack):

```bash pede.sh
ARN=$(aws acm request-certificate --domain-name loja.quitanda.example \
  --validation-method DNS --query CertificateArn --output text)

aws acm describe-certificate --certificate-arn "$ARN" --output yaml \
  --query 'Certificate.{estado: Status, registro: DomainValidationOptions[0].ResourceRecord}'
```

```text saída
estado: PENDING_VALIDATION
registro:
  Name: _d930b28be6c5927595552b219965053e.loja.quitanda.example.
  Type: CNAME
  Value: _c9edd76ee4a0e2a74388032f3861cc50.ykybfrwcxw.acm-validations.aws.
```

O `Name` é a placa. O `Value` é o número. Ela precisa estar no DNS **público** do domínio. Depois disso, a emissão costuma levar alguns minutos. O prazo é de **72 horas**; passou, o pedido falha e você faz outro.

## As cinco causas

### 1. O nome repetido

Muitos painéis de DNS completam o domínio sozinhos. Você cola o nome inteiro, e ele acrescenta de novo:

```py cola.py
zona = "quitanda.example"
pedido = "_a1b2.loja.quitanda.example."

def painel(nome):                       # muitos painéis fazem isto
    return f"{nome.rstrip('.')}.{zona}"

for digitado in (pedido, "_a1b2.loja"):
    criado = painel(digitado)
    print(f"digitei {digitado:30} criou {criado:48} {'certo' if criado == pedido.rstrip('.') else 'ERRADO'}")
```

O resultado:

```text saída
digitei _a1b2.loja.quitanda.example.   criou _a1b2.loja.quitanda.example.quitanda.example     ERRADO
digitei _a1b2.loja                     criou _a1b2.loja.quitanda.example                      certo
```

Nesses painéis, digite só a parte antes do domínio.

### 2. A zona que ninguém consulta

Você criou o registro no Route 53, mas o domínio aponta para os servidores de DNS de **outra empresa**. A zona está perfeita e ninguém a lê. Isso também acontece quando se apaga e recria a zona: ela nasce com **quatro servidores novos**, e o domínio segue apontando para os antigos.

```bash exemplo para o seu domínio
dig +short NS quitanda.example                 # quem o mundo consulta
aws route53 get-hosted-zone --id "$ZONA" \
  --query 'DelegationSet.NameServers'          # quem deveria ser
```

As duas listas precisam ser iguais. Se não são, o conserto é no lugar onde o domínio foi comprado.

### 3. A região errada

O CloudFront só aceita certificados da **us-east-1**, na Virgínia. Um balanceador em São Paulo pede um de **sa-east-1**. Se o certificado não aparece na lista, quase sempre é isso. Peça um em cada região: são gratuitos para uso nesses serviços.

### 4. O CAA que proíbe

Um registro **CAA** diz quais empresas podem emitir certificados para o domínio. Se ele existe e não cita a Amazon, a emissão **falha**, com o motivo `CAA_ERROR`. Acrescente `0 issue "amazon.com"`.

### 5. O registro apagado depois

Alguém vê um CNAME esquisito, começando com sublinhado, e faz limpeza. Nada acontece. Meses depois, a renovação automática não encontra a placa. Um certificado do ACM vale **198 dias**, e a renovação é tentada bem antes do fim. Deixe o registro lá para sempre.

## Emitiu, e o navegador reclama

Agora são erros de TLS. Criamos certificados de teste e abrimos conexões de verdade:

```js conexoes.mjs
import tls from "node:tls";
import fs from "node:fs";

const ler = (n) => fs.readFileSync(`c/${n}`);

async function visita(rotulo, certificado, nome) {
  const s = tls.createServer({ key: ler(`${certificado}.key`), cert: ler(`${certificado}.pem`) }, (c) => c.end());
  s.on("tlsClientError", () => {});
  await new Promise((ok) => s.listen(0, "127.0.0.1", ok));
  const r = await new Promise((fim) => {
    const c = tls.connect({ port: s.address().port, host: "127.0.0.1", servername: nome, ca: ler("ca.pem") }, () => fim("conectou"));
    c.on("error", (e) => fim(e.code));
  });
  s.close();
  console.log(rotulo.padEnd(38), nome.padEnd(26), r);
}

await visita("raiz e curinga no certificado", "certo", "quitanda.example");
await visita("só o curinga, na loja", "curinga", "loja.quitanda.example");
await visita("só o curinga, na raiz", "curinga", "quitanda.example");
await visita("só o curinga, dois níveis", "curinga", "api.loja.quitanda.example");
await visita("vencido", "velho", "loja.quitanda.example");
await visita("falta o certificado do meio", "semelo", "loja.quitanda.example");
process.exit();
```

O resultado:

```text saída
raiz e curinga no certificado          quitanda.example           conectou
só o curinga, na loja                  loja.quitanda.example      conectou
só o curinga, na raiz                  quitanda.example           ERR_TLS_CERT_ALTNAME_INVALID
só o curinga, dois níveis              api.loja.quitanda.example  ERR_TLS_CERT_ALTNAME_INVALID
vencido                                loja.quitanda.example      CERT_HAS_EXPIRED
falta o certificado do meio            loja.quitanda.example      UNABLE_TO_VERIFY_LEAF_SIGNATURE
```

O curinga `*.quitanda.example` cobre **um nível**: `loja.`, mas não `api.loja.`, e nem a raiz. Peça os dois nomes no mesmo certificado.

O último erro é de certificado **importado**. O navegador às vezes disfarça e conecta; o aplicativo do celular e os outros servidores, não. Ao importar no ACM, envie também a cadeia (`--certificate-chain`).

## "O DNS ainda não propagou"

Nada se propaga. Cada servidor guarda a resposta antiga até o prazo dela vencer, o **TTL**. Duas consequências:

- baixe o TTL para 60 segundos **antes** da mudança, com antecedência maior que o TTL antigo;
- quem perguntou **antes** de o registro existir guardou o "não existe", também com prazo. Por isso ele aparece para o colega e não para você.

```ramos
O certificado está pendente. E agora?
O dig no servidor da própria zona não acha -> nome errado no registro; confira a repetição
A zona acha, e o mundo não -> o domínio aponta para outros servidores
O mundo acha, e o valor é outro -> registro de um pedido antigo; copie de novo
Tudo bate há mais de uma hora -> veja o CAA e o motivo da falha no ACM
```

O emulador mostrou o pedido. A validação só acontece na AWS, com um domínio de verdade.

> [!atencao] O domínio vencido
>
> Certificado, zona e registros perfeitos, e o site inteiro sai do ar: o **domínio** não foi pago, e o cartão cadastrado era de alguém que já saiu da empresa. Ligue a renovação automática, e ponha o aviso em um e-mail que mais de uma pessoa lê.

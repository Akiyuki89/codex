> [!definicao]
>
> No HTTPS comum, só o **servidor** prova quem é. No **[mTLS](/conceitos/mtls)**, o **cliente** também apresenta um certificado, e o servidor recusa quem não tem. Esses certificados são emitidos por uma **autoridade privada**, que só a sua empresa reconhece. Na AWS, ela pode ser o **AWS Private CA**.

> [!analogia] A senha e a contrassenha
>
> Dois mensageiros se encontram no escuro. Um mostra o **selo** do rei. Mas o outro também precisa mostrar o dele, ou a carta não muda de mão. Os selos saem da **mesma oficina**, que os dois conhecem. Um selo bonito, feito em outra oficina, não vale nada ali.

```animacao
selo-do-rei-aws
```

## Onde se usa

- Parceiros chamando a sua API: banco, transportadora, maquininha.
- Serviço falando com serviço, sem senha no meio.
- Aparelhos: balança, câmera, leitor, cada um com o seu.

Para **pessoas** em um site, não. Instalar certificado no navegador do cliente é um sofrimento. Use [passkey](/conceitos/passkeys-e-login-sem-senha-no-cognito).

## Ver acontecer

Com o `openssl` e vinte linhas de Node, sem AWS nenhuma. Uma autoridade emite dois certificados, um para o servidor e outro para a transportadora:

```bash emitir.sh
novo() { openssl ecparam -name prime256v1 -genkey -noout -out $1.key; }

novo ca
openssl req -x509 -new -key ca.key -days 3650 -subj "/CN=Autoridade da Quitanda" -out ca.pem

emitir() {  # nome, CN, extensão
  novo $1
  openssl req -new -key $1.key -subj "/CN=$2" | openssl x509 -req -CA ca.pem -CAkey ca.key -days 90 \
    -extfile <(echo "$3") -out $1.pem 2>/dev/null
}
emitir servidor      localhost       "subjectAltName=DNS:localhost"
emitir transportadora transportadora-7 "extendedKeyUsage=clientAuth"
```

```js servidor.js
import { createServer } from "node:https"
import { readFileSync as ler } from "node:fs"

createServer({
  key: ler("servidor.key"), cert: ler("servidor.pem"),
  ca: ler("ca.pem"),          // só aceito cliente assinado por esta autoridade
  requestCert: true,
  rejectUnauthorized: true,
}, (req, res) => {
  const quem = req.socket.getPeerCertificate().subject.CN
  res.end(`olá, ${quem}\n`)
}).listen(Number(process.env.PORTA))
```

```text saída
com o certificado certo:
  olá, transportadora-7
sem certificado:
  recusado: certificate required
certificado feito em casa, com o mesmo nome:
  recusado: o servidor cortou a conexão
```

O terceiro tem o nome **igual**. Não adianta: a assinatura não é da autoridade conhecida.

## Quem emite, na prática

```ramos
Quantos certificados, e quem cuida?
Meia dúzia de parceiros, trocados uma vez por ano -> Uma autoridade sua, com openssl ou step-ca, bem guardada
Centenas, emitidos por programa, com auditoria -> AWS Private CA
Serviços no ECS ou EKS conversando entre si -> ECS Service Connect ou malha, com Private CA de curta duração
```

O AWS Private CA guarda a chave da autoridade em HSM, emite por API, publica a lista de revogados e deixa tudo no CloudTrail. Você nunca vê a chave.

## Quanto custa

São Paulo, janeiro de 2027, com 30 dias de teste na primeira autoridade:

| Modo | Por autoridade ao mês | Por certificado |
| --- | --- | --- |
| Uso geral | **US$ 400** | US$ 0,75 nos primeiros 1.000 |
| Curta duração, até 7 dias | US$ 50 | US$ 0,058 |

O valor corre enquanto a autoridade **existir**, emitindo ou não. Uma criada "para testar" e esquecida custa US$ 4.800 em um ano. Com uma raiz e uma subordinada, são duas cobranças.

O modo de curta duração é o mais interessante: certificados de poucos dias dispensam lista de revogados. Roubou? Vence na quinta.

## No ALB

O ALB confere o certificado do cliente com um **trust store**: um arquivo com as autoridades que você aceita, guardado no S3.

```hcl mtls.tf
resource "aws_lb_trust_store" "parceiros" {
  name                             = "parceiros"
  ca_certificates_bundle_s3_bucket = "quitanda-certificados"
  ca_certificates_bundle_s3_key    = "ca.pem"
}

resource "aws_lb_listener" "https" {
  load_balancer_arn = var.alb
  port              = 443
  protocol          = "HTTPS"
  certificate_arn   = var.certificado
  ssl_policy        = "ELBSecurityPolicy-TLS13-1-2-2021-06"

  mutual_authentication {
    mode            = "verify"
    trust_store_arn = aws_lb_trust_store.parceiros.arn
  }

  default_action {
    type             = "forward"
    target_group_arn = var.destino
  }
}

variable "alb" { type = string }
variable "certificado" { type = string }
variable "destino" { type = string }
```

```text terraform validate
Success! The configuration is valid.
```

- `verify`: o ALB confere e recusa. O seu programa recebe os dados do certificado em cabeçalhos `x-amzn-mtls-…`.
- `passthrough`: o ALB só repassa o certificado. **Quem confere é você.** Esquecer isso é aceitar qualquer um.

O trust store custa US$ 0,0076 por hora. Ele aceita o `ca.pem` feito com o `openssl`: **não** é preciso ter o Private CA.

## No API Gateway e fora dele

O API Gateway faz mTLS no **domínio próprio**. Desative o endereço padrão da API, ou ele continua aceitando quem não tem certificado. Na borda, o CloudFront também confere certificado de cliente.

## Certificado certo não é permissão

O mTLS prova que quem chama é a `transportadora-7`. Falta conferir se ela pode ver **este** pedido. Olhe o nome no certificado e aplique a regra, como com qualquer login.

## O que derruba de verdade

Certificado **vencido**. Não é ataque, é calendário.

1. Registre a data de cada um e crie um alarme 30 dias antes.
2. Aceite o antigo **e** o novo ao mesmo tempo durante a troca.
3. Para trocar a **autoridade**, ponha as duas no trust store, migre os clientes e só então tire a velha.

> [!nao] Certificado público é outra coisa
>
> O do seu site, que qualquer navegador reconhece, vem do [ACM](/conceitos/aws-certificate-manager), de graça para usar em serviços da AWS. O privado só vale para quem instalou a sua autoridade.

> [!atencao] A chave da autoridade é tudo
>
> Quem tem a `ca.key` emite certificado para qualquer nome. No exemplo, ela ficou em um arquivo, para estudo. Em produção, mora em um HSM ou em um computador desligado da rede, nunca no repositório.

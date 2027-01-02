> [!definicao]
>
> Este artigo segue **um** pedido, do começo ao fim: o Davi, da equipe da loja, abre a nota fiscal `7.pdf` que está no S3 da conta de produção. Parece um clique. São **oito portas**, e qualquer uma pode dizer não.

> [!analogia] O paciente no hospital
>
> Para chegar ao quarto 7, o visitante passa pela **recepção** (quem é você?), pela **regra do hospital** (horário de visita), pela **lista do andar**, pela **autorização da família** e pela **porta do quarto**. Barrado, ele ouve coisas diferentes em cada lugar. Quem presta atenção na frase sabe exatamente com quem falar.

```animacao
visita-no-hospital-aws
```

## As oito portas

**Do clique ao arquivo**

```fluxo
1. Identidade | Identity Center confere quem é, com MFA
2. Papel | Troca o login por uma sessão na conta de produção
3. SCP | A organização deixa essa ação aqui?
4. RCP | A organização deixa esse recurso ser lido por ele?
5. Limite e sessão | Permissions boundary e política da sessão
6. Concessão | A política do papel permite?
7. Recurso | A política do bucket nega?
8. Chave | O KMS deixa decifrar?
```

Há uma nona, quando o pedido passa por um [endpoint](/conceitos/interface-endpoints-na-aws) de rede: a política dele também é um teto.

## As políticas da quitanda

Seis arquivos curtos. Os três primeiros são os **tetos**:

```json scp.json
{ "Version": "2012-10-17", "Statement": [
  { "Effect": "Allow", "Action": "*", "Resource": "*" },
  { "Effect": "Deny", "Action": "s3:*", "Resource": "*",
    "Condition": { "StringNotEquals": { "aws:RequestedRegion": "sa-east-1" } } } ] }
```

```json rcp.json
{ "Version": "2012-10-17", "Statement": [
  { "Effect": "Allow", "Action": "*", "Resource": "*" },
  { "Effect": "Deny", "Action": "s3:*", "Resource": "*",
    "Condition": { "StringNotEqualsIfExists": { "aws:PrincipalOrgID": "o-quitanda123" } } } ] }
```

```json limite.json
{ "Version": "2012-10-17", "Statement": [
  { "Effect": "Allow", "Action": ["s3:*", "kms:Decrypt", "cloudwatch:*"], "Resource": "*" } ] }
```

Os outros três **concedem** ou **negam** de perto:

```json papel.json
{ "Version": "2012-10-17", "Statement": [
  { "Effect": "Allow", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::quitanda-notas/loja/*" },
  { "Effect": "Allow", "Action": "kms:Decrypt", "Resource": "arn:aws:kms:sa-east-1:210987654321:key/notas" } ] }
```

```json bucket.json
{ "Version": "2012-10-17", "Statement": [
  { "Effect": "Deny", "Principal": "*", "Action": "s3:*", "Resource": "arn:aws:s3:::quitanda-notas/*",
    "Condition": { "Bool": { "aws:SecureTransport": "false" } } } ] }
```

## O pedido que passa

```bash
bash pedir.sh s3:GetObject arn:aws:s3:::quitanda-notas/loja/7.pdf
bash pedir.sh kms:Decrypt  arn:aws:kms:sa-east-1:210987654321:key/notas
```

```text saída
PERMITIDO  s3:GetObject em arn:aws:s3:::quitanda-notas/loja/7.pdf
PERMITIDO  kms:Decrypt em arn:aws:kms:sa-east-1:210987654321:key/notas
```

O `pedir.sh` só repassa os seis arquivos e as informações do pedido à [calculadora](/conceitos/como-a-aws-decide-permitir-ou-negar). São **duas** decisões: o S3 entrega o arquivo cifrado, e o [KMS](/conceitos/politicas-e-rotacao-de-chaves-no-kms) precisa deixar abri-lo.

## Fechar uma porta de cada vez

Agora estragamos uma coisa por vez, sem mexer no resto:

```text saída
3. SCP: o pedido foi para a Virgínia
NEGADO     s3:GetObject em arn:aws:s3:::quitanda-notas/loja/7.pdf
           Deny explícito em scp.json (scp)
4. RCP: quem pede é de outra organização
NEGADO     s3:GetObject em arn:aws:s3:::quitanda-notas/loja/7.pdf
           Deny explícito em rcp.json (rcp)
5. Limite: o papel ganhou um boundary só de métricas
NEGADO     s3:GetObject em arn:aws:s3:::quitanda-notas/loja/7.pdf
           so-metricas.json (limite) não permite
6. Concessão: pediu a pasta errada
NEGADO     s3:GetObject em arn:aws:s3:::quitanda-notas/folha/davi.pdf
           ninguém permitiu (negação implícita)
7. Recurso: veio sem HTTPS
NEGADO     s3:GetObject em arn:aws:s3:::quitanda-notas/loja/7.pdf
           Deny explícito em bucket.json (recurso)
```

Cinco recusas, cinco motivos, cinco donos diferentes. Dar `AdministratorAccess` ao papel resolveria **uma** delas, a sexta.

## A frase que cada porta diz

| Porta | Na mensagem da AWS | Quem conserta |
| --- | --- | --- |
| 1 e 2 | Nem chega a `AccessDenied`: a conta não aparece no portal | Quem cuida do Identity Center |
| 3 | `…in a service control policy` | Plataforma, na conta de gestão |
| 4 | `…in a resource control policy` | Plataforma |
| 5 | `…permissions boundary` ou `…session policy` | Quem criou o papel |
| 6 | `no identity-based policy allows` | O dono do programa |
| 7 | `…in a resource-based policy` | O dono do bucket |
| 8 | Fala em `kms:Decrypt`, embora você tenha pedido S3 | O dono da chave |
| Rede | `…in a VPC endpoint policy` | Quem cuida da rede |

Nem todo serviço detalha. Quando vem só `Access Denied`, como no S3 em alguns casos, o [roteiro de investigação](/conceitos/accessdenied-achar-a-permissao-que-falta-na-aws) ajuda.

## A mudança de conta

Na **mesma** conta, um `Allow` na política do bucket pode substituir a do papel. **Entre** contas, não: as duas precisam dizer sim, e a política da chave do KMS também. É a origem do clássico "funciona na conta A, e na B não".

## Para que tantas portas

Cada uma cobre a falha de outra:

```ramos
Se alguém errar…
A política do papel ficou larga demais -> O limite e a SCP seguram
A política do bucket abriu para o mundo -> A RCP segura
Uma credencial vazou -> A rede e o prazo da sessão seguram
Copiaram o arquivo cifrado -> Sem a chave, é ruído
```

É a mesma ideia do [perímetro de dados](/conceitos/perimetro-de-dados-identidade-recurso-e-rede-na-aws).

> [!nao] Nem todas desde o primeiro dia
>
> Uma conta pequena vive bem com quatro: login com MFA, papel por programa, bloqueio público e criptografia padrão. SCP, RCP e boundary entram quando há várias contas ou várias equipes.

> [!atencao] Um Deny em qualquer porta encerra
>
> A ordem acima ajuda a **entender**, e não é atalho. A AWS junta tudo e, achando um `Deny`, para. Um `Allow` na porta 6 nunca compensa um `Deny` na 3.

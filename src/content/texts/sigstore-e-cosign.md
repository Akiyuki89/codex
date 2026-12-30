> [!definicao]
>
> **Sigstore** é um conjunto de serviços livres e gratuitos para assinar programas. O **Cosign** é a ferramenta que se usa no terminal. A novidade é a assinatura **sem chave guardada** (*keyless*): quem assina prova a identidade pelo login, como a esteira faz com [OIDC](/conceitos/trocar-chaves-fixas-por-oidc).

> [!analogia] O cartório de dez minutos
>
> Você mostra o documento, e o cartório lhe entrega um **carimbo com o seu nome**, que derrete em dez minutos. Você carimba o papel. O escrivão anota no **livro aberto** na calçada: quem, o quê, que horas. O carimbo derreteu; não há o que roubar. E o livro prova que, naquela hora, ele era seu.

```animacao
cartorio-de-dez-minutos
```

## As três peças

| Peça | Papel |
| --- | --- |
| **Fulcio** | o cartório: troca o seu login por um certificado de 10 minutos |
| **Rekor** | o livro aberto: registro público, em que só se acrescenta |
| **Cosign** | a ferramenta: pede, assina, anota e confere |

O problema antigo da [assinatura digital](/conceitos/assinatura-digital) sempre foi a chave: guardar, trocar, revogar, chorar quando some. Aqui, ela nasce na memória, assina uma vez e é jogada fora.

## Conferir um arquivo de verdade

Baixamos o próprio Cosign, versão 3.1.7, da página oficial, com o arquivo de assinatura que o acompanha:

```bash
cosign verify-blob cosign-linux-amd64 \
  --bundle cosign-linux-amd64.sigstore.json \
  --certificate-identity keyless@projectsigstore.iam.gserviceaccount.com \
  --certificate-oidc-issuer https://accounts.google.com
```

```text saída
Verified OK
```

Repare nas duas últimas opções. Elas dizem **quem** deveria ter assinado e **quem** confirma essa identidade. O Cosign obriga a informar. Com outra identidade:

```text saída
Error: failed to verify certificate identity: no matching CertificateIdentity found
  expected SAN value "eu@exemplo.com"
  got "keyless@projectsigstore.iam.gserviceaccount.com"
```

A assinatura é boa. **Não é de quem você esperava.** Qualquer pessoa consegue uma assinatura válida do Sigstore; o que tem valor é o nome.

## Dentro do pacote

O arquivo `.sigstore.json` (o *bundle*) leva tudo o que é preciso para conferir. Olhamos o certificado:

```text saída
notBefore=Dec 17 17:15:06 2026 GMT
notAfter=Dec 17 17:25:06 2026 GMT
X509v3 Subject Alternative Name: critical
    email:keyless@projectsigstore.iam.gserviceaccount.com
número no livro: 4451160161
anotado em: Dec 17 17:15:06 2026 GMT
```

O certificado valeu dez minutos. A anotação no livro caiu **dentro** deles. Por isso a assinatura continua conferindo hoje, com o certificado vencido há tempos: o livro prova que, naquela hora, valia.

## Assinar imagem na esteira

```bash
cosign sign --yes registro.escola.example/portal@sha256:…
cosign verify registro.escola.example/portal@sha256:… \
  --certificate-identity https://github.com/escola/portal/.github/workflows/esteira.yml@refs/heads/main \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

A identidade aqui não é uma pessoa: é **o arquivo da esteira, naquele ramo**. Fuja de `--certificate-identity-regexp '.*'`, que aceita o mundo inteiro.

## O livro é público

:::perigo
Ao assinar com a sua conta pessoal, o seu **e-mail** vai para um registro público, para sempre. O nome do repositório também. Projeto confidencial pede outra saída.
:::

## Com chave, quando faz sentido

Sem internet, ou sem querer aparecer no livro, use um par de chaves. O Cosign 3 pede um arquivo de configuração dizendo quais serviços usar; o nosso não tem nenhum:

```bash
cosign generate-key-pair
cosign signing-config create --out sem-servicos.json
cosign sign-blob --yes --key cosign.key --signing-config sem-servicos.json \
  --bundle portal.sig portal.tar
cosign verify-blob --key cosign.pub --bundle portal.sig --rekor-threshold=0 portal.tar
```

```text saída
WARNING: Skipping tlog verification is an insecure practice that lacks transparency and 
auditability verification for the blob.
Verified OK
Error: failed to verify signature: could not verify message: invalid signature when 
validating ASN.1 encoded signature
```

Ele avisa que, sem o livro, você perde a prova pública da hora. E o segundo resultado é o mesmo arquivo com **duas letras** a mais.

Agora a chave voltou a ser problema seu. Guarde-a em um [cofre](/conceitos/guardar-segredos-na-aplicacao), nunca no repositório.

## Vigiar o seu nome

Como o livro é aberto, dá para procurar assinaturas feitas em nome da sua esteira. Apareceu uma às 3h da manhã, sem execução correspondente? É [incidente](/conceitos/resposta-a-incidentes). O projeto `rekor-monitor` faz essa ronda.

- [ ] Assinatura sem chave na esteira
- [ ] Conferência com identidade **exata** e emissor
- [ ] Recusa testada com uma identidade errada
- [ ] Decisão consciente sobre o que vai a público

> [!nao] Conferir e ignorar o resultado
>
> `cosign verify … || true` já foi visto em esteiras de verdade. Se a conferência não para nada, ela é decoração.

> [!atencao] Imagem sem assinatura entra?
>
> Assinar é metade. A outra metade fica na [porta do ambiente](/conceitos/politica-como-codigo-com-opa-e-kyverno).

> [!definicao]
>
> **Assinar** um aplicativo é carimbar o pacote com uma chave que só você tem. O celular confere o carimbo antes de instalar e antes de atualizar. Se o carimbo não bate, ele recusa.

> [!analogia] O sinete de cera do rei
>
> O rei fechava a carta com cera quente e apertava o anel em cima. A marca ficava ali. O governador, do outro lado do reino, olhava duas coisas: se o desenho era o do **anel do rei** e se a cera estava **inteira**. Não precisava confiar no mensageiro. E se o rei perdesse o anel? Teria de mandar avisar todo mundo, com muito cuidado, que agora o desenho era outro.

```animacao
sinete-rn
```

## As duas metades da chave

A chave vem em par. A **privada** faz o carimbo, e você nunca mostra. A **pública** confere o carimbo e vai junto no pacote, dentro de um **certificado**, um cartão que diz de quem é aquela chave.

O arquivo que guarda o par no Android se chama **keystore**. Veja um nascer:

```bash
keytool -genkeypair -v -storetype JKS -keystore envio.jks \
  -alias feirinha -keyalg RSA -keysize 2048 -validity 10000
```

O programa `keytool` vem com o Java. Ele pergunta a senha e o seu nome. Este é um trecho do que `keytool -list -v` mostra depois:

```text Saída (trecho)
Alias name: feirinha
Entry type: PrivateKeyEntry
Valid from: Mon Dec 28 13:03:44 GMT-03:00 2026 until: Fri May 15 13:03:44 GMT-03:00 2054
	 SHA256: 4E:52:22:87:1A:80:85:69:BB:5A:91:9E:56:0A:A5:6D:EC:85:ED:01:95:07:23:06:45:35:C1:1E:84:0A:68:61
```

A linha `SHA256` é a **impressão digital** do certificado: um resumo que cabe em uma linha. É ela que você cola no Google Maps, no login do Google e nos [links universais](/conceitos/deep-links-e-links-universais-no-react-native).

## O carimbo funcionando

Assinamos um pacote de teste, trocamos **uma** linha de um arquivo e pedimos a conferência dos dois:

```text jarsigner -verify
feirinha.aab: jar verified.
mexido.aab:   jarsigner error: java.lang.SecurityException: SHA-384 digest error for base/index.bundle
```

O pacote alterado foi recusado, com o nome do arquivo que mudou. (Juntamos as duas saídas e cortamos os avisos.)

Depois criamos outra chave com o **mesmo nome** de dono, `CN=Feirinha`. A impressão digital saiu toda diferente. O nome qualquer um escreve. A chave, só quem tem.

## Android: a sua chave e a do Google

Em um aplicativo novo, a Play Store trabalha com duas chaves:

| | Chave de envio | Chave de assinatura |
| --- | --- | --- |
| Quem guarda | Você, ou a EAS por você | O Google |
| Para que serve | Provar ao Google que o envio é seu | Carimbar o que chega ao celular |
| Se perder | O Google troca, a pedido | Fica por conta do Google |

**O caminho do pacote**

```fluxo
> Você | Carimba com a chave de envio
> Play Store | Confere, tira o seu carimbo e põe o dela
> Celular | Confere o carimbo do Google
```

Daí um tropeço comum. O login do Google funciona no seu celular e falha para quem baixou da loja. A impressão digital registrada era a da chave de envio, e o pacote da loja tem outra. Pegue a impressão certa no Play Console, na página da assinatura do aplicativo.

Para aplicativos novos, a página do Google, lida em 28/12/2026, fala em **três** impressões digitais. Os aparelhos com Android 17 conferem uma assinatura dupla, com uma chave comum e uma resistente a computadores quânticos. Os mais antigos conferem outra. Registre as três.

## iPhone: certificado e perfil

A Apple separa as perguntas:

| Peça | Responde | Validade |
| --- | --- | --- |
| **Certificado de distribuição** | Quem montou? | Vale para todos os seus aplicativos. Há um limite por conta |
| **Perfil de provisionamento** | Qual aplicativo, com que permissões, em quais aparelhos? | 12 meses |

Se um deles vencer, quem já instalou pela App Store não sente nada. Você é que não monta o próximo pacote até renovar.

## Quem cuida disso

Na primeira montagem, a EAS oferece criar tudo e guardar nos servidores dela, com criptografia. É o caminho comum, e tira a chave do computador de cada pessoa da equipe. O comando `eas credentials` mostra, baixa e troca.

Para guardar você mesmo, a EAS lê um `credentials.json` do projeto quando o perfil tem `"credentialsSource": "local"`. Aí a cópia de segurança e a senha são responsabilidade sua.

## Perdi a chave, e agora?

- **Chave de envio, com a assinatura do Google:** crie outra, exporte o certificado e peça a troca no Play Console. Segundo a documentação da Expo, a nova só passa a valer cerca de 72 horas depois.
- **Aplicativo antigo, sem a assinatura do Google:** a chave perdida era a única. Aquele aplicativo não recebe mais atualização.
- **Certificado da Apple:** revogue e crie outro no site.

> [!sim] Guarde fora do computador
>
> Baixe a keystore e a senha e ponha as duas em um cofre de senhas da equipe. Uma pessoa que sai da empresa não pode levar a única cópia.

> [!nao] Pôr a keystore no Git
>
> O arquivo e a senha ficam no histórico para sempre, mesmo depois de apagados. Ponha `*.jks`, `*.p8`, `*.p12` e `credentials.json` no `.gitignore` antes da primeira montagem.

> [!atencao] Assinar não esconde
>
> A assinatura prova a origem. O conteúdo do pacote continua legível para quem o abrir.

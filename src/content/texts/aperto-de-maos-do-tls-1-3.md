> [!definicao]
>
> O **aperto de mãos**, ou *handshake*, é o começo de toda conexão TLS. Em poucas mensagens, os dois lados **combinam a chave**, o servidor **prova quem é**, e os dois **conferem** que ninguém alterou a conversa. O artigo [HTTPS e TLS](/conceitos/https-e-tls) mostra o uso. Aqui, abrimos o motor.

> [!analogia] Os dois mergulhadores
>
> Debaixo d’água não dá para falar. Por isso, **no barco**, os dois mergulhadores combinam os sinais. Um mostra os que conhece. O outro escolhe, mostra a **carteira** de mergulho e faz um sinal só para **provar** que sabe. Antes de pular, repetem tudo **desde o começo**: “combinamos isto, isto e isto?” Se a lembrança não bate, ninguém pula.

```animacao
dois-mergulhadores-cy
```

## As mensagens, ao vivo

Com a opção `-msg`, o OpenSSL mostra cada uma. Tiramos as linhas repetidas de registro:

```text openssl s_client -msg (resumido)
>>> TLS 1.3, Handshake [length 0617], ClientHello
<<< TLS 1.3, Handshake [length 04ba], ServerHello
<<< TLS 1.3, Handshake [length 0006], EncryptedExtensions
<<< TLS 1.3, Handshake [length 03f2], Certificate
<<< TLS 1.3, Handshake [length 0050], CertificateVerify
<<< TLS 1.3, Handshake [length 0034], Finished
>>> TLS 1.3, Handshake [length 0034], Finished
```

`>>>` sai do cliente, e `<<<` chega do servidor. Os tamanhos estão em hexadecimal: `0617` são 1.559 bytes.

| Mensagem | O que diz | O que garante |
| --- | --- | --- |
| **ClientHello** | “Sei estas cifras, quero este site, e esta é a minha metade da chave” | — |
| **ServerHello** | “Escolhi esta, e aqui está a minha metade” | A partir daqui, tudo é **cifrado** |
| **EncryptedExtensions** | Detalhes, como HTTP/2 | — |
| **Certificate** | A cadeia de certificados | De quem é a chave pública |
| **CertificateVerify** | Uma assinatura de **tudo** o que foi dito | O servidor **tem** a chave privada |
| **Finished** | Um [HMAC](/conceitos/hmac-provar-quem-escreveu) de toda a conversa | Ninguém mexeu no caminho |

Mostrar o certificado não prova nada: ele é público, qualquer um copia. A prova está na linha **CertificateVerify**.

## O que melhorou desde o 1.2

| | TLS 1.2 | TLS 1.3 |
| --- | --- | --- |
| Idas e voltas antes dos dados | 2 | **1** |
| Certificado visível no caminho | Sim | Não |
| Troca de chave sem proteção do passado | Permitida | **Removida** |
| Combinações de cifra | Dezenas, várias ruins | Poucas, todas [autenticadas](/conceitos/criptografia-autenticada) |

O 1.3 tirou opções. Menos escolhas significam menos jeitos de configurar errado.

## Por que o ClientHello ficou gordo

Os 1.559 bytes têm um motivo. O nosso OpenSSL já ofereceu a troca **X25519MLKEM768**, que soma a curva a um método [pós-quântico](/conceitos/criptografia-pos-quantica). Só essa parte ocupa mais de mil bytes.

O pedido pode não caber em um único pacote. Equipamentos de rede antigos, que esperam tudo em um só, às vezes **travam a conexão**. Se um site para de abrir só em navegadores novos, olhe para o firewall do caminho.

## O que ainda aparece

O nome do site viaja no ClientHello, antes de existir chave. Quem está no caminho vê **qual** site, e não o que você fez nele. O **ECH**, *Encrypted ClientHello*, esconde também o nome, quando o site e o navegador têm suporte. Mais em [O que o tráfego cifrado ainda revela](/conceitos/o-que-o-trafego-cifrado-ainda-revela).

## 0-RTT: rápido, com um porém

Quem já visitou o site pode mandar dados **junto** com o primeiro pacote. Economiza uma ida e volta.

**Modelo mental.** Esse primeiro pacote pode ser **gravado e enviado de novo**. O servidor pode aceitar outra vez.

**Como corrigir.** Deixe desligado, que é o padrão no Nginx. Se ligar, aceite só leituras, e responda `425 Too Early` ao resto.

## Quando não conecta

| Mensagem | Causa comum |
| --- | --- |
| `alert protocol version` | Um lado só fala versão antiga |
| `alert handshake failure` | Nenhuma cifra ou curva em comum |
| `unable to get local issuer certificate` | Falta a intermediária |
| `alert certificate required` | O servidor quer [mTLS](/conceitos/mtls) |
| Fica parado, sem erro | Pacote grande bloqueado no caminho |

- [ ] O servidor aceita só 1.2 e 1.3
- [ ] 0-RTT desligado, ou restrito a leituras
- [ ] Testei com um cliente novo e com um antigo

> [!nao] Desligar a verificação para “funcionar”
>
> `curl -k`, `verify=False` e `rejectUnauthorized: false` mantêm a cifra e jogam fora a **identidade**. Você conversa em segredo com qualquer um que atender. Corrija a cadeia, ou informe a CA certa.

> [!atencao] A versão aparece errada de propósito
>
> Capturando pacotes, você verá `TLS 1.2` no registro de uma conversa 1.3. Foi a saída para não assustar equipamentos antigos. A versão real está na extensão `supported_versions`, dentro do ClientHello.

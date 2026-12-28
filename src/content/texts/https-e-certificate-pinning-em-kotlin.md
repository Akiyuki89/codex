> [!definicao]
>
> O **HTTPS** faz três coisas: **esconde** a conversa, impede que ela seja **alterada** e confirma que o servidor é quem diz ser. A confirmação vem de um **certificado**. O **certificate pinning** aperta mais: além de válido, o certificado precisa ter uma chave que o seu aplicativo **já conhecia**.

> [!analogia] Quem busca a criança na escola
>
> Para buscar a criança, o motorista mostra um **crachá** da empresa de transporte. A escola confia nas empresas da lista e entrega. É o HTTPS. Uma família mais cuidadosa combina outra coisa: só com o **seu Jorge**, de rosto conhecido. Nem um crachá perfeito serve. Até o dia em que o seu Jorge fica doente, e a criança **não volta para casa**.

```animacao
motorista-da-escola-kt
```

## O que já vem pronto

Usar `https://` no endereço é quase tudo. Num aplicativo atual, o Android cuida do resto:

- **HTTP puro é recusado** por padrão, desde o Android 9. O erro é `CLEARTEXT communication not permitted`.
- **Só valem as autoridades do sistema.** Uma **autoridade certificadora** (CA) é quem assina certificados. Um certificado instalado pela pessoa, ou por um programa que espiona, não é aceito.
- **Transparência de certificados.** Para o aplicativo que mira o Android 17 ou mais novo, os certificados precisam constar num registro público, por padrão. Uma emissão escondida deixa rastro.

Na dúvida, não desligue nada. O atalho que aparece em fóruns, um `TrustManager` que aceita tudo, transforma o cadeado em desenho. O Google Play avisa e pode **remover** aplicativos com ele.

## Ver a confiança funcionar

Subimos um servidor de teste no próprio computador, com um certificado assinado por uma CA inventada. Três clientes tentam falar com ele:

```kotlin Tres.kt
import mockwebserver3.MockResponse
import mockwebserver3.MockWebServer
import okhttp3.CertificatePinner
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.tls.HandshakeCertificates
import okhttp3.tls.HeldCertificate

fun main() {
    val ca = HeldCertificate.Builder().certificateAuthority(0).build()
    val doServidor = HeldCertificate.Builder()
        .addSubjectAlternativeName("localhost").signedBy(ca).build()
    val outra = HeldCertificate.Builder().build()

    val servidor = MockWebServer()
    servidor.useHttps(HandshakeCertificates.Builder().heldCertificate(doServidor).build().sslSocketFactory())
    repeat(3) { servidor.enqueue(MockResponse(body = "Rex, 45 min")) }
    servidor.start()
    val pedido = Request.Builder().url(servidor.url("/passeios")).build()

    fun tentar(nome: String, cliente: OkHttpClient) = try {
        println("$nome: ${cliente.newCall(pedido).execute().use { it.body.string() }}")
    } catch (e: javax.net.ssl.SSLException) {
        println("$nome: ${e::class.simpleName}")
    }

    val confia = HandshakeCertificates.Builder().addTrustedCertificate(ca.certificate).build()
    val base = OkHttpClient.Builder()
        .sslSocketFactory(confia.sslSocketFactory(), confia.trustManager).build()
    fun comPino(c: HeldCertificate) = base.newBuilder().certificatePinner(
        CertificatePinner.Builder().add("localhost", CertificatePinner.pin(c.certificate)).build(),
    ).build()

    tentar("não conhece a CA", OkHttpClient())
    tentar("conhece a CA", base)
    tentar("com o pino certo", comPino(doServidor))
    tentar("com outro pino", comPino(outra))
    servidor.close()
}
```

```text
não conhece a CA: SSLHandshakeException
conhece a CA: Rex, 45 min
com o pino certo: Rex, 45 min
com outro pino: SSLPeerUnverifiedException
```

O primeiro recusou porque ninguém da lista dele assinou o certificado. O último é o interessante: o certificado é **válido**, e mesmo assim foi recusado. A chave não era a anotada.

## Escrever o pino

O jeito recomendado no Android é declarar, sem código, num arquivo de recursos:

```xml res/xml/seguranca_de_rede.xml
<network-security-config>
    <domain-config>
        <domain includeSubdomains="true">api.passeador.example</domain>
        <pin-set expiration="2027-12-01">
            <pin digest="SHA-256">7HIpactkIAq2Y49orFOOQKurWxmmSFZhBCoQYcRhJ3Y=</pin>
            <pin digest="SHA-256">fwza0LRMXouZHRC8Ei+4PyuldPDcf3UKgO/04cDM1oE=</pin>
        </pin-set>
    </domain-config>
</network-security-config>
```

Ele é ligado no manifesto, em `android:networkSecurityConfig`. Cada **pino** é um resumo da **chave pública**, e não do certificado inteiro. Assim, um certificado renovado com a mesma chave continua valendo.

Os pinos do exemplo são da documentação do Android. O seu sai deste comando, ou da mensagem de erro do OkHttp:

```bash Terminal
openssl s_client -connect api.passeador.example:443 </dev/null \
  | openssl x509 -pubkey -noout \
  | openssl pkey -pubin -outform der \
  | openssl dgst -sha256 -binary | base64
```

São **dois** pinos por um motivo sério. O segundo é a chave **reserva**, já criada e guardada fora do servidor. Se a primeira vazar, você troca o certificado sem deixar ninguém de fora.

## Vale a pena?

A documentação do Android é direta: o pinning **não é recomendado** para aplicativos em geral. Se a chave do servidor mudar sem aviso, todos os aplicativos instalados param **ao mesmo tempo**, e só voltam depois que cada pessoa atualizar.

| | Sem pinning | Com pinning |
| --- | --- | --- |
| Rede aberta de um café | Protegido | Protegido |
| CA enganada emite um certificado falso | Improvável, e deixa rastro | Protegido |
| Certificado trocado às pressas | Funciona | **Para tudo** |
| Quem quer estudar o seu tráfego no próprio aparelho | Consegue | Consegue, com mais trabalho |

Bancos e aplicativos de saúde costumam aceitar o risco, com gente cuidando da troca das chaves. Para o Passeador, HTTPS bem feito basta.

Se adotar, use a data de **`expiration`**. Depois dela, o aplicativo antigo volta ao HTTPS comum, em vez de morrer. O preço é que um aplicativo parado no tempo perde a proteção extra.

## Depurar sem abrir a porta

Para ver as chamadas num programa de inspeção, aceite o certificado dele **só** na versão de desenvolvimento:

```xml res/xml/seguranca_de_rede.xml
<network-security-config>
    <debug-overrides>
        <trust-anchors>
            <certificates src="user" />
        </trust-anchors>
    </debug-overrides>
</network-security-config>
```

O **`debug-overrides`** é ignorado quando o aplicativo não é depurável. É mais seguro que um `if` no código, que alguém esquece ligado.

> [!nao] HTTPS não esconde de quem tem o aparelho
>
> A pessoa dona do celular consegue ver o que o aplicativo dela manda. Portanto, nada no pedido pode ser segredo **para ela**. Uma [chave de serviço](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-em-kotlin) dentro de um cabeçalho não está protegida pelo HTTPS.

> [!atencao] O pino do certificado, e não da chave
>
> Certificados duram pouco: hoje, meses. Quem anota o **certificado** fica preso à data dele. Anote a chave, tenha a reserva e ponha a troca no calendário do time. A falha acontece numa madrugada, sem ninguém ter publicado nada.

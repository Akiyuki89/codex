> [!definicao]
>
> **Push** é um recado que parte do **servidor** e chega ao aparelho sem o aplicativo ter perguntado nada. No Android, quem entrega é o **Firebase Cloud Messaging** (FCM), do Google. O aparelho mantém uma conexão só com ele, dividida por todos os aplicativos, e por isso gasta pouca bateria.

> [!analogia] A caixa postal
>
> Você aluga uma **caixa postal** na agência. Quem quer lhe escrever não precisa saber onde você mora: põe o **número da caixa** no envelope e entrega à agência. Ela guarda e avisa. Se você troca de caixa e **não conta** a ninguém, as cartas continuam indo para a antiga. E o envelope é pequeno: cabe um bilhete dizendo “venha buscar o pacote”, e não o pacote.

```animacao
caixa-postal-kt
```

## O caminho

**Do servidor ao aparelho**

```fluxo
O aplicativo abre, e o FCM lhe dá um endereço
O aplicativo manda o endereço ao seu servidor
Algo acontece: o passeio do Rex terminou
O servidor pede ao FCM para entregar àquele endereço
O FCM entrega ao aparelho
```

A biblioteca é a `com.google.firebase:firebase-messaging`, na versão que vem com o `firebase-bom:35.3.0`. O projeto precisa de uma conta no Firebase e do arquivo `google-services.json` que ele gera.

## O endereço da instalação

```kotlin PasseadorMessagingService.kt
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage

interface Servidor { fun guardarEndereco(instalacao: String) }
interface Mostrador { fun mostrar(passeioId: Int, cao: String, texto: String) }

object Pecas {
    lateinit var servidor: Servidor
    lateinit var mostrador: Mostrador
    var agendarSincronizacao: () -> Unit = {}
}

class PasseadorMessagingService : FirebaseMessagingService() {

    override fun onRegistered(installationId: String) {
        Pecas.servidor.guardarEndereco(installationId)
    }

    override fun onMessageReceived(message: RemoteMessage) {
        val dados = message.data
        when (dados["tipo"]) {
            "passeio_terminou" -> {
                val id = dados["passeio"]?.toIntOrNull() ?: return
                Pecas.mostrador.mostrar(id, dados["cao"] ?: "Seu cão", "Voltou do passeio")
            }
            "agenda_mudou" -> Pecas.agendarSincronizacao()
        }
    }
}
```

O **`onRegistered`** entrega o **Firebase Installation ID** (FID), o endereço daquela instalação. Ele muda quando a pessoa reinstala, limpa os dados ou troca de aparelho. Por isso, mande ao servidor **toda vez** que a função for chamada, com a data.

Material mais antigo usa um **token**, recebido em `onNewToken`, e o servidor o manda no campo `token`. O Google está trocando um pelo outro: por enquanto os dois funcionam, mas as funções de token já são marcadas como obsoletas. Para usar o FID, ligue a chave no manifesto:

```xml AndroidManifest.xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application>
        <meta-data
            android:name="firebase_messaging_installation_id_enabled"
            android:value="true" />

        <service
            android:name=".PasseadorMessagingService"
            android:exported="false">
            <intent-filter>
                <action android:name="com.google.firebase.MESSAGING_EVENT" />
            </intent-filter>
        </service>
    </application>
</manifest>
```

O `object Pecas` é só deste exemplo. No aplicativo, use [injeção](/conceitos/injecao-de-dependencia-com-hilt).

## Dois tipos de mensagem

| | De notificação | De dados |
| --- | --- | --- |
| O servidor manda | `notification` | `data` |
| Aplicativo aberto | `onMessageReceived` | `onMessageReceived` |
| Aplicativo em segundo plano | O **sistema** mostra, sem chamar o seu código | `onMessageReceived` |
| Boa para | Um aviso simples | Decidir no aparelho o que fazer |

É daqui que vem a dúvida mais comum, “por que o `onMessageReceived` não é chamado?”. Porque a mensagem levou `notification`, e o aplicativo estava em segundo plano. Se mandar os dois juntos, os dados só chegam quando a pessoa **toca**, nos extras da tela aberta.

O que o servidor envia:

```json Pedido do servidor ao FCM
{
  "message": {
    "fid": "ENDERECO_DA_INSTALACAO",
    "data": {
      "tipo": "passeio_terminou",
      "passeio": "7",
      "cao": "Rex"
    },
    "android": { "priority": "high" }
  }
}
```

O campo **`fid`** é o endereço que o servidor guardou. Os valores de `data` são sempre **texto**. O total vai até 4.096 bytes: mande o id e busque o resto.

## Simular a chegada

Entregamos três mensagens ao serviço, como o FCM faria, sem rede e sem Firebase. A última é de um tipo que esta versão do aplicativo não conhece:

```kotlin Chegadas.kt
import com.google.firebase.messaging.RemoteMessage
import org.robolectric.Robolectric

fun main() {
    Pecas.servidor = object : Servidor {
        override fun guardarEndereco(instalacao: String) = println("servidor guardou $instalacao")
    }
    Pecas.mostrador = object : Mostrador {
        override fun mostrar(passeioId: Int, cao: String, texto: String) = println("aviso $passeioId: $cao, $texto")
    }
    Pecas.agendarSincronizacao = { println("sincronização agendada") }

    val servico = Robolectric.setupService(PasseadorMessagingService::class.java)
    servico.onRegistered("instalacao-1")
    servico.onMessageReceived(RemoteMessage(mapOf("tipo" to "passeio_terminou", "passeio" to "7", "cao" to "Rex")))
    servico.onMessageReceived(RemoteMessage(mapOf("tipo" to "agenda_mudou")))
    servico.onMessageReceived(RemoteMessage(mapOf("tipo" to "algo_do_futuro")))
}
```

```text
servidor guardou instalacao-1
aviso 7: Rex, Voltou do passeio
sincronização agendada
```

A mensagem desconhecida não derrubou nada. Isso importa: o servidor evolui antes de todo mundo atualizar o aplicativo.

## Poucos segundos

O `onMessageReceived` tem uma janela curta. Mais do que alguns segundos, e o sistema pode parar o seu processo no meio. Precisa baixar algo? Entregue ao [WorkManager](/conceitos/workmanager-em-kotlin), que é o que `agendarSincronizacao` faz.

## Prioridade

| Prioridade | Entrega |
| --- | --- |
| `normal` | Na hora, se o aplicativo está aberto. Senão, pode esperar o aparelho acordar |
| `high` | Tenta na hora, mesmo com o aparelho dormindo |

A alta é para o que vai **aparecer** para a pessoa. Quem a usa para sincronizar calado é rebaixado: o FCM olha o que as mensagens dos últimos 7 dias causaram e passa a tratá-las como normais.

O Google prepara um formato novo de envio, o `AndroidConfigV2`, em que você diz a **intenção** (avisar já ou sincronizar quando der) em vez da prioridade. Em dezembro de 2026, era uma versão prévia.

> [!nao] A chave do servidor no aplicativo
>
> Enviar mensagens exige uma credencial. Colocada no aplicativo, qualquer pessoa a extrai do APK e manda push para **todos** os seus usuários. Quem envia é o servidor, sempre. Veja [chaves que não podem ir no aplicativo](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-em-kotlin).

> [!atencao] O push é um palpite, e não um recibo
>
> O aparelho pode estar desligado, sem sinal, sem os serviços do Google ou com os avisos bloqueados. Trate o push como um cutucão: “tem novidade, vá olhar”. Quem garante que nada se perde é a [sincronização](/conceitos/sincronizacao-e-conflitos-em-kotlin) com o servidor.

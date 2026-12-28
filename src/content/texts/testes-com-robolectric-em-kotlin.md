> [!definicao]
>
> O **Robolectric** é uma biblioteca que põe um **Android simulado** dentro da JVM do seu computador. Um teste que usa `Context`, recursos, notificação ou uma tela inteira roda como teste local, sem emulador. Onde o Android conversaria com o aparelho, o Robolectric põe uma **sombra** (*shadow*): uma peça de mentira que lembra o que lhe pediram.

> [!analogia] A casa de cenário da novela
>
> No estúdio, a casa da novela tem porta que **abre**, sofá em que se **senta** e campainha que **toca**. Para ensaiar a briga da família, é perfeita. Mas abra a torneira: não sai água. Atrás da parede há **ripas**. Ninguém ensaia um banho ali. Quem conhece o cenário sabe quais portas são de verdade, e filma o resto numa casa.

```animacao
casa-de-cenario-kt
```

## Por que ele existe

Nos testes locais, a biblioteca do Android que o projeto usa vem **oca**: as funções existem, para o código compilar, mas não têm nada dentro. Chamar uma delas termina no erro `Method ... not mocked`, “função não simulada”. O Robolectric troca essa biblioteca oca pelo código aberto do Android, com sombras nas pontas.

O Passeador avisa quando o cão chega em casa. Desde o Android 13, só com a [permissão](/conceitos/manifesto-e-permissoes-em-kotlin):

```kotlin AvisoDeChegada.kt
import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.content.pm.PackageManager
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat

class AvisoDeChegada(private val context: Context) {
    private val gerente = context.getSystemService(NotificationManager::class.java)

    /** Devolve falso quando a pessoa não deixou avisar. */
    fun mostrar(cao: String): Boolean {
        val permissao = Manifest.permission.POST_NOTIFICATIONS
        if (ContextCompat.checkSelfPermission(context, permissao) != PackageManager.PERMISSION_GRANTED) return false

        gerente.createNotificationChannel(NotificationChannel("chegada", "Chegadas", NotificationManager.IMPORTANCE_DEFAULT))
        val aviso = NotificationCompat.Builder(context, "chegada")
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle("$cao chegou em casa")
            .build()
        gerente.notify(cao.hashCode(), aviso)
        return true
    }
}
```

```kotlin AvisoDeChegadaTest.kt
import android.Manifest
import android.app.Application
import android.app.Notification
import android.app.NotificationManager
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import kotlin.test.*
import org.junit.runner.RunWith
import org.robolectric.Shadows.shadowOf

@RunWith(AndroidJUnit4::class)
class AvisoDeChegadaTest {
    private val app = ApplicationProvider.getApplicationContext<Application>()
    private val avisos = shadowOf(app.getSystemService(NotificationManager::class.java))

    @Test
    fun `sem permissão, não avisa nem quebra`() {
        assertFalse(AvisoDeChegada(app).mostrar("Rex"))
        assertEquals(0, avisos.size())
    }

    @Test
    fun `com permissão, o nome do cão está no título`() {
        shadowOf(app).grantPermissions(Manifest.permission.POST_NOTIFICATIONS)

        assertTrue(AvisoDeChegada(app).mostrar("Rex"))
        val titulo = avisos.allNotifications.single().extras.getString(Notification.EXTRA_TITLE)
        assertEquals("Rex chegou em casa", titulo)
    }
}
```

```text
AvisoDeChegadaTest
  ✔ sem permissão, não avisa nem quebra
  ✔ com permissão, o nome do cão está no título
2 testes, 0 falhas
```

- **`AndroidJUnit4`** escolhe o executor: na pasta `test`, o Robolectric. Na `androidTest`, o do aparelho.
- **`shadowOf(x)`** entrega a sombra de `x`. É por ela que se **pergunta** o que aconteceu, e que se **arma** a situação, como conceder a permissão.

Num celular, negar e conceder a permissão entre dois testes daria trabalho. Aqui é uma linha.

## Que tela foi aberta?

Uma [intent](/conceitos/intents-em-kotlin) sai do seu aplicativo e some. A sombra guarda a última:

```kotlin LigarTest.kt
import android.app.Application
import android.content.Context
import android.content.Intent
import androidx.core.net.toUri
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import kotlin.test.*
import org.junit.runner.RunWith
import org.robolectric.Shadows.shadowOf

fun Context.ligarPara(telefone: String) {
    val numero = telefone.filter { it.isDigit() || it == '+' }
    startActivity(Intent(Intent.ACTION_DIAL, "tel:$numero".toUri()).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
}

@RunWith(AndroidJUnit4::class)
class LigarTest {
    private val app = ApplicationProvider.getApplicationContext<Application>()

    @Test
    fun `abre o discador só com os números`() {
        app.ligarPara("(11) 99999-0000")

        val intent = shadowOf(app).nextStartedActivity
        assertEquals(Intent.ACTION_DIAL, intent.action)
        assertEquals("tel:11999990000", intent.dataString)
    }
}
```

```text
LigarTest
  ✔ abre o discador só com os números
1 teste, 0 falhas
```

Nenhum discador abriu, e nem existe um. Conferimos o **pedido**, que é a parte sua.

## Mudar o aparelho

O `@Config` monta outro celular para um teste só. As palavras são as mesmas das pastas de [recursos](/conceitos/recursos-telas-e-idiomas-em-kotlin):

```kotlin ConfigTest.kt
import android.content.Context
import android.content.res.Configuration
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import kotlin.test.*
import org.junit.runner.RunWith
import org.robolectric.annotation.Config

fun Context.colunas() = if (resources.configuration.screenWidthDp >= 600) 2 else 1
fun Context.noEscuro() =
    resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK == Configuration.UI_MODE_NIGHT_YES

@RunWith(AndroidJUnit4::class)
class ConfigTest {
    private val context = ApplicationProvider.getApplicationContext<Context>()

    @Test
    fun `no celular, uma coluna`() = assertEquals(1, context.colunas())

    @Test
    @Config(qualifiers = "w800dp-h1280dp-night")
    fun `no tablet à noite, duas colunas e tema escuro`() {
        assertEquals(2, context.colunas())
        assertTrue(context.noEscuro())
    }
}
```

```text
ConfigTest
  ✔ no celular, uma coluna
  ✔ no tablet à noite, duas colunas e tema escuro
2 testes, 0 falhas
```

O `@Config(sdk = [26])` faz o mesmo com a versão do Android. É o jeito mais rápido de conferir o caminho dos aparelhos velhos.

## O relógio da thread principal

O que você manda para a thread principal fica **na fila** até alguém deixar rodar. Se um teste sem Compose espera um `Handler` ou um `postDelayed`, chame `shadowOf(Looper.getMainLooper()).idle()`. Os testes de tela do Compose já cuidam disso.

## Ligar no projeto

```kotlin app/build.gradle.kts
android {
    testOptions {
        unitTests {
            isIncludeAndroidResources = true
        }
    }
}

dependencies {
    testImplementation("org.robolectric:robolectric:4.18.1")
    testImplementation("androidx.test.ext:junit-ktx:1.3.0")
    testImplementation("androidx.test:core-ktx:1.7.0")
}
```

Sem o `isIncludeAndroidResources`, o teste não acha textos, cores nem o manifesto. As configurações comuns a todos, como o tamanho da tela, cabem num arquivo `src/test/resources/robolectric.properties`. Na primeira execução, ele baixa o Android de cada versão pedida.

## Até onde confiar

| Confie | Confira no aparelho |
| --- | --- |
| Regras da tela, textos, cliques | Suavidade, tempo de abertura, consumo |
| Que intent, aviso ou alarme foi pedido | Se o sistema o entregou na hora |
| Recursos, idioma, tamanho | Teclado, gestos do sistema, dobrar a tela |
| Salvar e devolver o estado | Mudanças que cada fabricante faz no Android |

Há ainda diferenças finas. O Android e o Java do computador têm bibliotecas próprias de data e texto. O próprio Robolectric dá um exemplo: o nome curto do mês, em inglês, sai `Jan` num e `Jan.` no outro.

> [!nao] Robolectric para testar regra
>
> Se o teste de um caso de uso precisa de Robolectric, a regra está agarrada ao Android. Ele abre em segundos, e não em milissegundos, e esconde o problema. [Solte a regra](/conceitos/a-regra-da-dependencia-em-kotlin) primeiro.

> [!atencao] O mesmo teste, dois lugares
>
> Escrito com `AndroidJUnit4` e as bibliotecas `androidx.test`, sem `shadowOf`, um teste roda igual no computador e no aparelho. Use as sombras só onde não há outro jeito de perguntar, e os seus testes não ficam presos ao cenário.

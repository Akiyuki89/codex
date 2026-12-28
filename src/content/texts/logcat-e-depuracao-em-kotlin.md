> [!definicao]
>
> O **Logcat** é a janela com as mensagens de tudo o que roda no aparelho: o sistema, os outros aplicativos e o seu. **Depurar** (*debug*) é investigar por que o programa não fez o que você esperava, lendo essas mensagens ou parando o código no meio.

> [!analogia] Os avisos do aeroporto
>
> O alto-falante não para: voo atrasado, mala perdida, criança procurando a mãe. Você não presta atenção em tudo. Fica de ouvido só no **seu voo**. Quem viaja bem é quem sabe filtrar. O Logcat é esse alto-falante, e a marca que você escolhe é o número do voo.

```animacao
avisos-do-aeroporto-kt
```

## Escrever uma mensagem

```kotlin Passeio.kt
import android.util.Log

private const val TAG = "Passeador"

fun iniciarPasseio(cao: String, bateria: Int) {
    Log.d(TAG, "iniciando passeio de $cao")
    if (bateria < 20) Log.w(TAG, "bateria em $bateria%, o mapa pode parar")
    try {
        check(bateria > 5) { "bateria acabando" }
        Log.i(TAG, "passeio em andamento")
    } catch (e: IllegalStateException) {
        Log.e(TAG, "não deu para começar: ${e.message}")
    }
}

fun main() {
    iniciarPasseio("Rex", 80)
    iniciarPasseio("Bia", 3)
}
```

```text
D/Passeador: iniciando passeio de Rex
I/Passeador: passeio em andamento
D/Passeador: iniciando passeio de Bia
W/Passeador: bateria em 3%, o mapa pode parar
E/Passeador: não deu para começar: bateria acabando
```

O primeiro texto é a **marca** (*tag*). A letra no começo é a gravidade:

| Função | Letra | Para |
| --- | --- | --- |
| `Log.v` | V | Detalhe miúdo |
| `Log.d` | D | O que ajuda você a investigar |
| `Log.i` | I | Um acontecimento normal e importante |
| `Log.w` | W | Estranho, mas deu para seguir |
| `Log.e` | E | Falhou |

## Filtrar

A caixa de busca do Logcat entende chaves:

| Você digita | Aparece |
| --- | --- |
| `package:mine` | Só o seu aplicativo |
| `tag:Passeador` | Só essa marca |
| `level:WARN` | Avisos e coisas piores |
| `package:mine level:ERROR` | Erros do seu aplicativo |
| `age:5m` | Os últimos cinco minutos |
| `-tag:OkHttp` | Tudo, menos essa marca |

No terminal, `adb logcat -s Passeador` faz o mesmo. O **adb** é o programa que conversa com o aparelho, e vem com o SDK.

## O aplicativo fechou sozinho

Quando ninguém trata uma exceção, o Android fecha o aplicativo e escreve o relato no Logcat. Procure `FATAL EXCEPTION`. O relato (*stack trace*) se lê assim:

```kotlin Agenda.kt
import android.util.Log

class Agenda(private val passeios: Map<String, Int>) {
    fun minutosDe(cao: String): Int = passeios.getValue(cao)
}

fun abrirFicha(agenda: Agenda) {
    Log.d("Passeador", "minutos: ${agenda.minutosDe("Thor")}")
}

fun main() {
    try {
        abrirFicha(Agenda(mapOf("Rex" to 30)))
    } catch (e: NoSuchElementException) {
        println(e.stackTraceToString().lines().take(5).joinToString("\n"))
    }
}
```

```text
java.util.NoSuchElementException: Key Thor is missing in the map.
	at kotlin.collections.MapsKt__MapWithDefaultKt.getOrImplicitDefaultNullable(MapWithDefault.kt:25)
	at kotlin.collections.MapsKt__MapsKt.getValue(Maps.kt:439)
	at Agenda.minutosDe(Agenda.kt:4)
	at AgendaKt.abrirFicha(Agenda.kt:8)
```

1. **A primeira linha** diz o que houve: a chave `Thor` não existe no mapa.
2. As linhas seguintes são o caminho, **da mais recente para a mais antiga**.
3. Pule as que não são suas. A primeira com um arquivo **seu** é onde olhar: `minutosDe`, em `Agenda.kt`.
4. Se houver **`Caused by:`**, a causa de verdade é a **última** delas.

No Android Studio, o nome do arquivo é um link que leva direto à linha.

## Parar o tempo

Mensagem mostra o que você **lembrou** de perguntar. O depurador mostra o resto:

1. Clique ao lado do número da linha. Surge uma bola vermelha, o **breakpoint**, o ponto de parada.
2. Aperte **Debug** (o inseto) no lugar de Run.
3. O aplicativo congela **antes** de executar aquela linha. As variáveis aparecem embaixo.

| Botão | Faz |
| --- | --- |
| Step Over | Executa a linha e vai para a próxima |
| Step Into | Entra na função chamada |
| Resume | Segue até o próximo ponto de parada |

Clique com o botão direito na bola vermelha para pôr uma **condição**, como `cao == "Thor"`. Numa lista de mil cães, ele só para no que interessa.

> [!nao] Dado pessoal no log
>
> Senha, token, endereço do tutor e posição do cão não vão para o Logcat. Num aparelho plugado, qualquer um com o `adb` lê. Escreva o código do registro, e não o conteúdo.

> [!atencao] Cuidado com o log na versão final
>
> As chamadas de `Log.d` continuam existindo no aplicativo publicado, e montar o texto custa um pouco mesmo que ninguém leia. Envolva as mais pesadas em `if (BuildConfig.DEBUG)`, ou use uma biblioteca como o Timber, que só liga na versão de depuração. E o Logcat do cliente não chega até você: para isso serve o [relatório de falhas](/conceitos/relatorio-de-falhas-em-producao-em-kotlin).

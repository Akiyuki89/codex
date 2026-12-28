> [!definicao]
>
> O **cache HTTP** guarda a **resposta** do servidor no disco e a devolve quando o mesmo endereço é pedido de novo. As regras vêm do servidor, em cabeçalhos: **`Cache-Control`** diz por quanto tempo vale, e **`ETag`** é a etiqueta da versão, para perguntar se mudou.

> [!analogia] O leite com data de validade
>
> O leite traz a **data** na caixa. Dentro dela, você bebe o da geladeira e nem pensa no mercado. Venceu? Você liga: “chegou leite mais novo que o lote 12?”. Se a resposta é “**não, é o mesmo**”, continua com o seu, e a ligação foi curta. Se chegou, aí sim traz outra caixa. Quem escreve a data é a **fábrica**, e não você.

```animacao
leite-com-validade-kt
```

## Ligar

```kotlin Liga.kt
import java.io.File
import okhttp3.Cache
import okhttp3.OkHttpClient

fun clienteComCache(pastaDeCache: File) = OkHttpClient.Builder()
    .cache(Cache(File(pastaDeCache, "http"), maxSize = 20L * 1024 * 1024))
    .build()
```

No Android, passe `context.cacheDir`: a pasta que o sistema pode limpar quando falta espaço. Vinte megabytes já guardam muita resposta. Ao encher, saem as que faz mais tempo que não são usadas.

## Ver acontecer

O servidor abaixo diz que a resposta vale dois segundos, e dá a ela a etiqueta `v12`:

```kotlin Vale.kt
import java.nio.file.Files
import mockwebserver3.*
import okhttp3.Request

fun main() {
    val servidor = MockWebServer()
    servidor.dispatcher = object : Dispatcher() {
        override fun dispatch(request: RecordedRequest): MockResponse {
            val base = MockResponse.Builder().addHeader("Cache-Control", "max-age=2").addHeader("ETag", "\"v12\"")
            return if (request.headers["If-None-Match"] == "\"v12\"") base.code(304).build()
            else base.body("""[{"id":7,"nome":"Rex"}]""").build()
        }
    }
    servidor.start()
    val cliente = clienteComCache(Files.createTempDirectory("cache").toFile())

    fun pedir(quando: String) {
        val pedido = Request.Builder().url(servidor.url("/caes")).build()
        cliente.newCall(pedido).execute().use { r ->
            r.body.string()
            println("$quando rede=${r.networkResponse?.code}  cache=${r.cacheResponse?.code}  você vê=${r.code}")
        }
    }

    pedir("1ª vez:       ")
    pedir("logo depois:  ")
    Thread.sleep(3_100)
    pedir("vencido:      ")
    println("o servidor foi chamado ${servidor.requestCount} vezes")
    servidor.close()
}
```

```text
1ª vez:        rede=200  cache=null  você vê=200
logo depois:   rede=null  cache=200  você vê=200
vencido:       rede=304  cache=200  você vê=200
o servidor foi chamado 2 vezes
```

1. **Primeira vez.** Veio da rede.
2. **Logo depois.** `rede=null`: o servidor nem soube. Resposta na hora, sem gastar bateria.
3. **Vencido.** O OkHttp mandou `If-None-Match: "v12"`. O servidor respondeu **304**, “não mudou”, **sem corpo**, e o OkHttp devolveu o que tinha. Para o seu código, é um 200 comum.

Você não escreveu nenhuma dessas perguntas.

## O que o servidor diz

| `Cache-Control` | Quer dizer |
| --- | --- |
| `max-age=3600` | Vale por uma hora. Nem pergunte |
| `no-cache` | Pode guardar, mas pergunte **sempre** antes de usar |
| `no-store` | Não guarde. Dados sensíveis |
| `private` | Só no aparelho da pessoa, e não em caches no caminho |
| `max-age=31536000, immutable` | Nunca muda. Fotos com nome único |

`no-cache` engana pelo nome: ele **guarda**.

O OkHttp só guarda respostas de `GET`. E guarda por **endereço**: `caes?pagina=1` e `caes?pagina=2` são duas caixas de leite.

## Pedir de outro jeito

```kotlin Controle.kt
import java.util.concurrent.TimeUnit
import okhttp3.CacheControl
import okhttp3.Request

fun puxarParaAtualizar(endereco: String) = Request.Builder()
    .url(endereco)
    .cacheControl(CacheControl.FORCE_NETWORK)
    .build()

fun semInternet(endereco: String) = Request.Builder()
    .url(endereco)
    .cacheControl(CacheControl.Builder().onlyIfCached().maxStale(7, TimeUnit.DAYS).build())
    .build()
```

O primeiro é para o gesto de puxar a lista para atualizar: a pessoa pediu o novo, então pule o cache. O segundo aceita uma resposta vencida há até sete dias, e nunca vai à rede. Se não houver nada guardado, o código da resposta é **504**.

## Cache HTTP ou banco?

| | Cache HTTP | Banco ([Room](/conceitos/room)) |
| --- | --- | --- |
| Trabalho | Uma linha | Tabelas, conversões, regras |
| Dá para filtrar e juntar | Não. É um texto por endereço | Sim |
| Mudar um item | Não | Sim, e a tela atualiza |
| O sistema pode apagar | Sim | Não |
| Bom para | Fotos, catálogos, textos de ajuda | O que a pessoa usa e altera |

Os dois convivem. Para o aplicativo funcionar no túnel, a resposta é o banco, em [aplicativo offline primeiro](/conceitos/aplicativo-offline-primeiro-em-kotlin). O cache HTTP economiza rede e tempo.

> [!nao] Forçar o cache pelo aplicativo
>
> Um truque comum é um interceptador de rede que troca o `Cache-Control` da resposta por um seu. Serve quando você não manda no servidor e **sabe** que o dado pode atrasar. Feito para tudo, um passeio cancelado continua aparecendo, e ninguém entende por quê. Peça primeiro a quem cuida do servidor.

> [!atencao] Saiu da conta, limpe
>
> O cache guarda por endereço, e `/v1/minha-conta` é o mesmo para as duas pessoas que dividem o tablet. Ao sair da conta, chame `cliente.cache?.evictAll()`. E o servidor deveria mandar `no-store` nesse endereço.

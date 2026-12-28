> [!definicao]
>
> O **Perfetto** é o gravador de atividades do Android. Ele registra, com hora exata, o que **cada thread de cada processo** estava fazendo, e junta tudo numa **linha do tempo**. O arquivo se chama **trace**. Você o abre no navegador ou faz perguntas a ele em SQL.

> [!analogia] As câmeras do prédio
>
> Sumiu uma encomenda às 15h12. A câmera da **portaria** sozinha mostra um corredor vazio. Pondo **todas** lado a lado, no **mesmo relógio**, a história aparece: às 15h11 o elevador parou, às 15h12 a garagem abriu. O defeito estava em **outra** câmera. Sem o relógio comum, seriam só vídeos soltos.

```animacao
cameras-do-predio-kt
```

## Quando ele entra

O [Profiler](/conceitos/android-studio-profiler) do Android Studio resolve a maioria dos casos e usa o mesmo formato. Vá ao Perfetto quando:

- a culpa parece estar **fora** do seu aplicativo: outro processo, o sistema, o disco;
- alguém mandou um arquivo gravado no **aparelho dele**;
- o arquivo é grande, e você quer **somar e filtrar** em vez de olhar;
- o [Macrobenchmark](/conceitos/macrobenchmark-e-microbenchmark-em-kotlin) deixou trinta gravações.

## Gravar

Há três caminhos:

| Caminho | Bom para |
| --- | --- |
| **ui.perfetto.dev**, em *Record new trace*, com o aparelho no cabo | Começar |
| O script `record_android_trace`, no terminal | Repetir sempre igual |
| **System Tracing**, nas opções do desenvolvedor do aparelho | Quem não tem o cabo, ou um testador distante |

```bash Terminal
curl -O https://raw.githubusercontent.com/google/perfetto/main/tools/record_android_trace
python3 record_android_trace -o agenda.perfetto-trace -t 10s -b 32mb -a '*' sched freq view ss input
```

São dez segundos de gravação (`-t`), com as marcas de todos os aplicativos (`-a`) e as categorias do fim: a divisão do processador, as telas, o sistema e os toques. O navegador abre sozinho com o resultado.

Para as marcas do seu aplicativo aparecerem, ele precisa ser [`profileable`](/conceitos/medir-em-aparelho-fraco-e-em-modo-release-em-kotlin).

## Andar pelo desenho

As teclas ficam à esquerda do teclado, como num jogo: **W** aproxima, **S** afasta, **A** e **D** andam para os lados. Clique numa barra para ver o nome e a duração. **F** enquadra a escolhida.

Comece pela linha com o nome do seu pacote e abra a thread principal. Depois olhe o **estado** dela:

- **Running**: estava num processador, trabalhando.
- **Runnable**: queria trabalhar, e **não havia processador livre**. A culpa é de quem ocupava.
- **Sleeping**: esperava por algo. Descubra o quê.

Essa diferença é o que só a visão do aparelho inteiro dá. Uma função de 40 ms que passou 35 em *Runnable* não é lenta: ficou na fila.

## Uma gravação sua, no computador

A biblioteca `androidx.tracing`, na versão 2, grava no formato do Perfetto até **fora** do Android. Bom para aprender sem aparelho:

```kotlin Gravar.kt
import androidx.tracing.DelicateTracingApi
import androidx.tracing.Tracer
import androidx.tracing.wire.TraceDriver
import androidx.tracing.wire.TraceSink
import java.io.File
import kotlin.concurrent.thread

private const val AREA = "exemplo.passeador"

fun abrirAgenda() = Tracer.global.trace(AREA, "abrirAgenda") {
    val passeios = Tracer.global.trace(AREA, "lerBanco") { Thread.sleep(30); List(200) { "Rex $it" } }
    Tracer.global.trace(AREA, "montarLinhas") {
        passeios.chunked(50).forEach { Tracer.global.trace(AREA, "formatarData") { Thread.sleep(12) } }
    }
}

@OptIn(DelicateTracingApi::class)
fun main() {
    val driver = TraceDriver(TraceSink(directory = File("gravacoes")), isCategoryEnabled = { true })
    Tracer.setGlobalTracer(driver.tracer)
    driver.use {
        val foto = thread(name = "fotos") { Tracer.global.trace(AREA, "abrirFoto") { Thread.sleep(60) } }
        abrirAgenda()
        foto.join()
    }
}
```

As dependências são `androidx.tracing:tracing` e `androidx.tracing:tracing-wire`, 2.0.5. A pasta `gravacoes` precisa existir antes. Os `Thread.sleep` fazem o papel do trabalho de verdade. No Android, não é preciso o `main`: basta ter o `tracing-wire` nas dependências, e a gravação se prepara na abertura.

## Perguntar em SQL

O programa **`trace_processor`** lê o arquivo e responde a consultas. As barras estão na tabela **`slice`**, com a duração em nanossegundos:

```sql consulta.sql
SELECT slice.name, COUNT(*) AS vezes, SUM(dur) / 1000000 AS ms, thread.name AS thread
FROM slice JOIN thread_track ON slice.track_id = thread_track.id JOIN thread USING (utid)
GROUP BY slice.name, thread.name ORDER BY ms DESC;
```

```bash Terminal
./trace_processor query -f consulta.sql gravacoes/perfetto-*.perfetto-trace
```

A gravação do programa acima, feita num computador com Linux, respondeu:

| name | vezes | ms | thread |
| --- | --- | --- | --- |
| abrirAgenda | 1 | 80 | main |
| abrirFoto | 1 | 60 | fotos |
| montarLinhas | 1 | 49 | main |
| formatarData | **4** | 48 | main |
| lerBanco | 1 | 31 | main |

A coluna `vezes` conta a história: `montarLinhas` só é lenta porque chama `formatarData` quatro vezes. E `abrirFoto` levou 60 ms sem atrapalhar ninguém, porque correu em **outra** thread, ao mesmo tempo.

A mesma consulta, com um `WHERE dur > 16000000`, lista todo trecho que estourou um [quadro](/conceitos/os-16-milissegundos-de-cada-quadro-em-kotlin). E, por ser um comando, ela cabe no servidor de testes: rode em cada versão e compare.

> [!nao] Procurar no escuro
>
> Abrir uma gravação de um minuto “para dar uma olhada” cansa e não acha nada. Grave **só** o momento ruim, vá direto ao quadro marcado e volte no tempo a partir dele.

> [!atencao] Systrace
>
> Tutoriais antigos falam em *Systrace*, a ferramenta anterior. O Perfetto a substitui do Android 10 em diante e abre os arquivos dela também. As ideias, linhas, barras e cores, são as mesmas.

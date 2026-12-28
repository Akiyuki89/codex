> [!definicao]
>
> O **CameraX** é a biblioteca do Android para pôr a câmera **dentro** da sua tela. Você diz para que quer a câmera (mostrar, fotografar, gravar, analisar) e ela resolve o que muda de um aparelho para o outro. Cada um desses “para quê” se chama **caso de uso** (*use case*).

> [!analogia] A cabine de fotos do shopping
>
> Você entra e fecha a cortina: a máquina liga. Na sua frente há um **espelho** que mostra como você está. Há um **botão** que tira a foto. E há um **sensor** que olha sem parar e avisa “chegue mais perto”. São três coisas diferentes, usando a mesma câmera ao mesmo tempo. Quando você sai e abre a cortina, tudo desliga sozinho.

```animacao
cabine-de-fotos-kt
```

## Precisa mesmo de uma câmera sua?

| Você quer | Use |
| --- | --- |
| Uma foto do cão, e pronto | O [aplicativo de câmera do aparelho](/conceitos/intents-em-kotlin), sem permissão |
| Uma foto que já existe | O seletor de fotos, sem permissão |
| Moldura por cima, foto em série, ler código, medir a luz | **CameraX** |

O Passeador fotografa o cão na saída e na volta, com um contorno na tela para o enquadramento ficar igual. Aí a câmera tem de ser nossa.

## As peças

```toml gradle/libs.versions.toml
[versions]
camerax = "1.7.0"

[libraries]
camera-core = { module = "androidx.camera:camera-core", version.ref = "camerax" }
camera-camera2 = { module = "androidx.camera:camera-camera2", version.ref = "camerax" }
camera-lifecycle = { module = "androidx.camera:camera-lifecycle", version.ref = "camerax" }
camera-compose = { module = "androidx.camera:camera-compose", version.ref = "camerax" }
```

No manifesto vai a [permissão](/conceitos/manifesto-e-permissoes-em-kotlin) `android.permission.CAMERA`, que a pessoa autoriza na hora do uso.

## Ligar o espelho e o botão

```kotlin CameraViewModel.kt
import android.content.Context
import androidx.camera.core.*
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.lifecycle.awaitInstance
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.ViewModel
import java.io.File
import java.util.concurrent.Executors
import kotlin.coroutines.resume
import kotlinx.coroutines.awaitCancellation
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.suspendCancellableCoroutine

class CameraViewModel : ViewModel() {
    private val _tela = MutableStateFlow<SurfaceRequest?>(null)
    val tela = _tela.asStateFlow()

    private val espelho = Preview.Builder().build().apply {
        setSurfaceProvider { pedido -> _tela.value = pedido }
    }
    private val botao = ImageCapture.Builder().build()
    private val gravador = Executors.newSingleThreadExecutor()

    suspend fun ligar(context: Context, dono: LifecycleOwner) {
        val camera = ProcessCameraProvider.awaitInstance(context)
        val sessao = SessionConfig(listOf(espelho, botao))
        try {
            camera.bindToLifecycle(dono, CameraSelector.DEFAULT_BACK_CAMERA, sessao)
            awaitCancellation()
        } finally {
            camera.unbind(sessao)
        }
    }

    suspend fun fotografar(destino: File): Boolean = suspendCancellableCoroutine { espera ->
        val opcoes = ImageCapture.OutputFileOptions.Builder(destino).build()
        botao.takePicture(opcoes, gravador, object : ImageCapture.OnImageSavedCallback {
            override fun onImageSaved(resultado: ImageCapture.OutputFileResults) = espera.resume(true)
            override fun onError(erro: ImageCaptureException) = espera.resume(false)
        })
    }

    override fun onCleared() = gravador.shutdown()
}
```

- **`Preview`** é o espelho. Quando a câmera está pronta, ela pede uma superfície para desenhar: é o **`SurfaceRequest`**, que guardamos num [StateFlow](/conceitos/stateflow-e-sharedflow-em-kotlin).
- **`ImageCapture`** é o botão. `takePicture` grava direto num arquivo.
- **`SessionConfig`** junta os dois numa sessão só.
- **`bindToLifecycle`** amarra tudo à tela: com ela escondida, a câmera desliga sem você pedir.
- `awaitCancellation()` fica parado até a tela sair. O `finally` solta a câmera.

```kotlin TelaCamera.kt
import androidx.camera.compose.CameraXViewfinder
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import java.io.File
import kotlinx.coroutines.launch

@Composable
fun TelaCamera(vm: CameraViewModel, pronta: (File) -> Unit) {
    val contexto = LocalContext.current
    val dono = LocalLifecycleOwner.current
    val pedido by vm.tela.collectAsStateWithLifecycle()
    val escopo = rememberCoroutineScope()

    LaunchedEffect(dono) { vm.ligar(contexto.applicationContext, dono) }

    Box(Modifier.fillMaxSize()) {
        pedido?.let {
            CameraXViewfinder(it, Modifier.fillMaxSize(), isPinchToZoomEnabled = true)
        }
        Button(
            onClick = {
                escopo.launch {
                    val foto = File(contexto.filesDir, "cao-${System.currentTimeMillis()}.jpg")
                    if (vm.fotografar(foto)) pronta(foto)
                }
            },
            modifier = Modifier.align(Alignment.BottomCenter),
        ) { Text("Fotografar") }
    }
}
```

O `CameraXViewfinder` desenha o espelho. Desde a versão 1.7, ele já sabe dar zoom com dois dedos e focar onde a pessoa toca (`isTapToFocusEnabled`). O contorno do cão é só mais um filho do `Box`, por cima.

Mostre esta tela apenas depois de a permissão ter sido dada.

## O sensor: olhar cada quadro

**`ImageAnalysis`** entrega ao seu código um quadro atrás do outro. O Passeador usa para avisar “está escuro demais”.

O quadro vem em **YUV**: primeiro o **brilho** de cada ponto (Y), depois a cor. Para saber se está escuro, basta a média do Y, de 0 (preto) a 255 (branco):

```kotlin Brilho.kt
import java.nio.ByteBuffer

fun brilhoMedio(y: ByteBuffer, largura: Int, altura: Int, passo: Int): Int {
    var soma = 0L
    for (linha in 0 until altura) {
        for (coluna in 0 until largura) {
            soma += y.get(linha * passo + coluna).toInt() and 0xFF
        }
    }
    return (soma / (largura * altura)).toInt()
}
```

O **`passo`** (*row stride*) é a pegadinha. Muito aparelho guarda cada linha com umas casas **a mais** no fim, por conveniência do hardware. Quem ignora isso lê o enchimento como se fosse imagem. Num quadro de 4 × 2, todo com brilho 200 e duas casas de sobra por linha:

```kotlin Conferir.kt
import java.nio.ByteBuffer

fun main() {
    val quadro = ByteBuffer.wrap(byteArrayOf(-56, -56, -56, -56, 0, 0, -56, -56, -56, -56, 0, 0))
    println("com o passo certo: ${brilhoMedio(quadro, largura = 4, altura = 2, passo = 6)}")
    println("ignorando o passo: ${brilhoMedio(quadro, largura = 4, altura = 2, passo = 4)}")
}
```

```text
com o passo certo: 200
ignorando o passo: 150
```

O `-56` é o 200 visto como `Byte`, que em Kotlin vai de -128 a 127. O `and 0xFF` desfaz isso.

Ligar o sensor é criar mais um caso de uso:

```kotlin Sensor.kt
import androidx.camera.core.ImageAnalysis
import java.util.concurrent.Executor

fun sensorDeLuz(onde: Executor, avisar: (escuro: Boolean) -> Unit): ImageAnalysis =
    ImageAnalysis.Builder()
        .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
        .build()
        .apply {
            setAnalyzer(onde) { quadro ->
                quadro.use {
                    val y = it.planes[0]
                    avisar(brilhoMedio(y.buffer, it.width, it.height, y.rowStride) < 40)
                }
            }
        }
```

Ele entra na lista da sessão: `SessionConfig(listOf(espelho, botao, sensor))`.

- **`use`** [fecha](/conceitos/use-e-o-fechamento-de-recursos-em-kotlin) o quadro no fim. Sem fechar, o CameraX não entrega o próximo, e a análise para calada depois do primeiro.
- **`KEEP_ONLY_LATEST`** é o padrão: se o seu código demora, os quadros atrasados são jogados fora, e o espelho segue liso. A outra opção, `STRATEGY_BLOCK_PRODUCER`, faz a câmera **esperar**, e trava o espelho junto.
- A imagem chega com 640 × 480 pontos, se você não pedir outra coisa. Para medir luz, sobra.

## Quando falha

| Sintoma | Causa provável |
| --- | --- |
| Tela preta | Sem permissão, ou ninguém mostrou o `SurfaceRequest` |
| Foto deitada em alguns programas | O JPEG guarda a rotação numa etiqueta (EXIF), e o leitor a ignorou |
| Erro ao ligar com três ou quatro casos de uso | O aparelho não aguenta aquela combinação. Tire um, ou peça tamanho menor |
| Análise parou no primeiro quadro | Faltou fechar |

> [!nao] Testar só no seu celular
>
> A câmera é o que mais varia entre aparelhos: lente, tamanho, giro do sensor. O CameraX corrige muita coisa, e não tudo. Teste num aparelho barato e na câmera da frente, que devolve a imagem espelhada na tela e normal no arquivo.

> [!atencao] Peça menos imagem
>
> Uma foto de câmera moderna tem dezenas de milhões de pontos, e vai aparecer num quadradinho da agenda. Diga o tamanho que quer com `setResolutionSelector`, no `ImageCapture.Builder`. O arquivo fica menor, sobe mais rápido e ocupa menos [memória](/conceitos/imagens-e-memoria-em-kotlin) quando for mostrado.

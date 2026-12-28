> [!definicao]
>
> **Privacidade** é tratar o dado como algo **emprestado**: usar para o que foi combinado, pelo tempo necessário, e devolver. A **permissão** é só a porta que o Android fecha por você. O que vale depois da porta é escolha sua: o que coletar, para onde mandar, quanto tempo guardar.

> [!analogia] O cadastro da loja
>
> Você só quer comprar um pão. No caixa, pedem nome, CPF, e-mail, data de nascimento e o nome da mãe. Você desconfia e **desiste do pão**. Na padaria ao lado, ninguém pergunta nada. Quando você encomenda um bolo, aí sim, pedem o **telefone**, e dizem por quê: “para avisar quando ficar pronto”.

```animacao
cadastro-da-loja-kt
```

## O pedido que não precisa existir

O Android tem telas próprias, em que a pessoa **escolhe** o que entregar. O aplicativo recebe só aquilo, sem permissão nenhuma:

| O Passeador quer | Em vez de pedir | Use |
| --- | --- | --- |
| A foto do cão | Acesso a todas as fotos | **Seletor de fotos** |
| Tirar uma foto | A câmera | O aplicativo de câmera do aparelho, por [Intent](/conceitos/intents-em-kotlin) |
| O telefone de um cliente | Todos os contatos | **Seletor de contatos**, no Android 17 |
| “Usar meu endereço atual” | Localização sempre | **Botão de localização**, no Android 17, ou digitar |
| Saber que é o mesmo aparelho | Número de série | Um identificador sorteado por você |
| Ligar para o cliente | Fazer chamadas | `ACTION_DIAL`, que abre o discador já preenchido |

O seletor de fotos em Compose:

```kotlin FotoDoCao.kt
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun EscolherFoto(aoEscolher: (Uri) -> Unit) {
    val seletor = rememberLauncherForActivityResult(PickVisualMedia()) { uri ->
        if (uri != null) aoEscolher(uri)
    }
    Button(onClick = { seletor.launch(PickVisualMediaRequest(PickVisualMedia.ImageOnly)) }) {
        Text("Escolher foto do cão")
    }
}
```

## Quando precisa mesmo

O Passeador acompanha o passeio no mapa. Isso exige localização, e não há seletor que resolva. Então:

1. **Peça na hora.** No botão “Iniciar passeio”, e não na abertura. O motivo fica óbvio.
2. **Peça a menor.** Para mostrar clientes por perto, a localização **aproximada** basta. A precisa fica para o trajeto.
3. **Aceite o não.** O passeio é registrado sem o mapa, com um botão para mudar de ideia.
4. **Devolva.** Se o recurso acabou, entregue a permissão de volta:

```kotlin Devolver.kt
import android.Manifest
import android.content.Context
import android.os.Build

fun Context.devolverLocalizacao() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        revokeSelfPermissionOnKill(Manifest.permission.ACCESS_FINE_LOCATION)
    }
}
```

O pedido em si, com o resultado e a explicação, está em [manifesto e permissões](/conceitos/manifesto-e-permissoes-em-kotlin).

Se a pessoa fica meses sem abrir o aplicativo, o Android **retira** as permissões sozinho. Confira sempre antes de usar, mesmo que ela já tenha dito sim um dia.

## Permissões que você não pediu

Cada biblioteca tem o próprio manifesto, e o build **junta** todos. Um pacote de anúncios pode trazer a localização sem avisar. Na aba **Merged Manifest** do Android Studio, dá para ver de onde veio cada linha. Se não quiser uma, retire:

```xml AndroidManifest.xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <uses-permission
        android:name="android.permission.ACCESS_FINE_LOCATION"
        tools:node="remove" />
</manifest>
```

Vale atenção também às **novas**. Aplicativos que miram o Android 17 precisam de `ACCESS_LOCAL_NETWORK` para falar com aparelhos da rede de casa. Quem conversa com uma câmera ou uma impressora local sente isso.

## Guardar menos

O trajeto de um passeio começa e termina na **porta da casa** de alguém. O cliente quer ver o desenho do caminho, e não precisa que o servidor saiba o número. Corte as pontas e arredonde, **antes** de enviar:

```kotlin Trajeto.kt
import kotlin.math.*

data class Ponto(val lat: Double, val lon: Double)

fun metros(a: Ponto, b: Ponto): Double {
    val dLat = Math.toRadians(b.lat - a.lat)
    val dLon = Math.toRadians(b.lon - a.lon) * cos(Math.toRadians(a.lat))
    return 6_371_000 * hypot(dLat, dLon)
}

fun List<Ponto>.semAsPontas(raio: Double): List<Ponto> =
    if (isEmpty()) this
    else filter { metros(it, first()) > raio && metros(it, last()) > raio }

fun Ponto.arredondado() = Ponto(round(lat * 1000) / 1000, round(lon * 1000) / 1000)

fun main() {
    val trajeto = List(11) { Ponto(-23.55012 - it * 0.0009, -46.63345) }
    val publico = trajeto.semAsPontas(raio = 200.0).map { it.arredondado() }
    println("${trajeto.size} pontos viraram ${publico.size}")
    println("${trajeto[4]} virou ${publico[2]}")
}
```

```text
11 pontos viraram 7
Ponto(lat=-23.55372, lon=-46.63345) virou Ponto(lat=-23.554, lon=-46.633)
```

Três casas decimais dão um erro de até uns **55 metros** em cada direção. Para um desenho no mapa, ninguém nota.

E ponha **prazo**. Um passeio de dois anos atrás não precisa do trajeto. Um [trabalho periódico](/conceitos/workmanager-em-kotlin) apaga os antigos, no aparelho e no servidor.

## O que a loja e a lei pedem

- **Formulário de segurança dos dados.** Obrigatório na Play Console, mesmo para quem não coleta nada. Ele inclui o que as **bibliotecas** coletam, e a resposta errada é problema seu, não delas.
- **Política de privacidade.** Também obrigatória, num endereço público.
- **Exclusão de conta.** Se o aplicativo permite **criar** conta, precisa permitir apagá-la, por dentro dele e também por uma página na internet.
- **No Brasil, a LGPD** pede uma finalidade clara, o mínimo de dados e resposta a quem quiser ver, corrigir ou apagar os seus. Isto não substitui uma conversa com quem entende de direito.

**Antes de coletar um dado**

```fluxo
Que recurso para de funcionar sem ele?
Há um seletor que entregue só o necessário?
Dá para calcular no aparelho e nem enviar?
Por quanto tempo ele é útil?
Quem mais vai recebê-lo?
```

> [!nao] Vigiar a si mesmo
>
> Do Android 11 em diante, `AppOpsManager.setOnOpNotedCallback` avisa o seu próprio código cada vez que alguém nele usa um dado protegido, com a pilha. É um bom jeito de flagrar uma biblioteca, na versão de desenvolvimento.

> [!atencao] Pedir tudo na primeira tela
>
> Três janelas de permissão antes de mostrar qualquer coisa parecem adiantar o serviço. A pessoa ainda não sabe o que o aplicativo faz, e nega. Depois de **duas** recusas, o Android para de mostrar a pergunta, e só resta mandá-la às configurações.

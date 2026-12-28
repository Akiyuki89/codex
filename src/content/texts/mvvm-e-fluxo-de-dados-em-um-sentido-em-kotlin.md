> [!definicao]
>
> **MVVM** (*Model, View, ViewModel*) divide a tela em três papéis: o **modelo** são os dados e as regras, a **view** é o que se vê, e o **ViewModel** prepara um para o outro. **Fluxo de dados em um sentido** (*unidirectional data flow*, UDF) é a regra de trânsito entre eles: o **estado** só desce, e os **acontecimentos** só sobem.

> [!analogia] A rotatória de mão única
>
> Antes havia um cruzamento sem sinal: carro de todo lado, cada um achando que era a sua vez. Fizeram uma **rotatória**. Todos giram no **mesmo sentido**. Ela não tem menos carros, e a batida quase some, porque só há um jeito de alguém chegar. Quando algo dá errado, basta percorrer a volta uma vez para achar onde.

```animacao
rotatoria-kt
```

## Na contramão

Sem a regra, qualquer um muda qualquer coisa. Dois textos dependem do mesmo número, e cada lugar atualiza o que lembra:

```kotlin Contramao.kt
class TelaDeAntes {
    var voltas = 0
    var titulo = "0 voltas"
    var botaoLigado = false

    fun aoTocarEmMais() {
        voltas++
        titulo = "$voltas voltas"
        botaoLigado = true
    }

    fun aoTocarEmZerar() {
        voltas = 0
        titulo = "0 voltas"
    }
}

fun main() {
    val tela = TelaDeAntes()
    tela.aoTocarEmMais()
    tela.aoTocarEmZerar()
    println("${tela.titulo}, botão de salvar ligado: ${tela.botaoLigado}")
}
```

```text
0 voltas, botão de salvar ligado: true
```

Alguém esqueceu de desligar o botão. Com quatro variáveis há dezesseis combinações, e só umas três fazem sentido.

## No sentido certo

O que muda é **um** objeto. O resto é calculado dele:

```kotlin VoltasViewModel.kt
import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.*

data class EstadoDasVoltas(val voltas: Int = 0) {
    val titulo get() = if (voltas == 1) "1 volta" else "$voltas voltas"
    val podeSalvar get() = voltas > 0
}

class VoltasViewModel : ViewModel() {
    private val _estado = MutableStateFlow(EstadoDasVoltas())
    val estado = _estado.asStateFlow()

    fun aoTocarEmMais() = _estado.update { it.copy(voltas = it.voltas + 1) }
    fun aoTocarEmZerar() = _estado.update { EstadoDasVoltas() }
}
```

A tela lê um estado e avisa o que houve:

```kotlin TelaVoltas.kt
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.*
import androidx.compose.runtime.Composable

@Composable
fun TelaVoltas(estado: EstadoDasVoltas, aoTocarEmMais: () -> Unit, aoTocarEmZerar: () -> Unit) {
    Column {
        Text(estado.titulo)
        Button(onClick = aoTocarEmMais) { Text("+1") }
        Button(onClick = aoTocarEmZerar) { Text("Zerar") }
        Button(onClick = { }, enabled = estado.podeSalvar) { Text("Salvar") }
    }
}
```

```text
ao abrir: 0 voltas, Salvar ligado: false
mais 1  : 1 volta, Salvar ligado: true
zerou   : 0 voltas, Salvar ligado: false
```

Não dá para esquecer o botão: `podeSalvar` não é guardado, é **consequência**.

## A volta completa

**Um sentido só**

```fluxo
A pessoa toca em +1
A tela chama aoTocarEmMais
O ViewModel troca o estado
A tela recebe o estado novo e se redesenha
```

| Papel | Faz | Não faz |
| --- | --- | --- |
| Tela | Desenha o estado, avisa do toque | Decidir, somar, buscar |
| ViewModel | Muda o estado, chama o domínio | Conhecer cor, texto traduzido, navegação |
| Modelo | Regra e dado | Saber que existe tela |

É a [elevação de estado](/conceitos/elevacao-de-estado-em-kotlin) levada até o fim: o estado subiu para fora dos composables.

## Por que vale

- **Achar defeito.** O número está errado na tela? Ou o estado está errado, ou o desenho. Imprima o estado e saiba qual metade ignorar.
- **Testar.** Chame uma função do ViewModel e olhe o estado. Sem dedo, sem aparelho.
- **Reproduzir.** Mesmo estado, mesma tela. Um relato de erro com o estado junto já é meio conserto.

## O que não precisa dar a volta

O menu está aberto? A animação chegou na metade? Isso é assunto **da tela**, e um `remember` resolve. Leve ao ViewModel o que envolve **regra** ou **dado**.

> [!nao] Mudar o estado por fora
>
> Expor o `MutableStateFlow` deixa a tela escrever nele. Funciona, e em três meses há cinco lugares mudando o mesmo valor. A contramão voltou, agora com biblioteca moderna.

> [!atencao] update em vez de value =
>
> `_estado.value = _estado.value.copy(...)` lê e grava em dois passos. Se duas coroutines fizerem isso juntas, uma apaga a outra. O `update { }` refaz a conta quando alguém passou na frente. Use sempre, mesmo quando parecer desnecessário.

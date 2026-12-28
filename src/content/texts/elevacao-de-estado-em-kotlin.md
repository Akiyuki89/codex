> [!definicao]
>
> **Elevar o estado** (*state hoisting*) é tirar o valor que muda de **dentro** de um composable e passá-lo para **quem o chama**. A peça recebe o valor pronto e uma função para avisar que algo aconteceu. Ela não decide nada: mostra e avisa.

> [!analogia] O tesoureiro da turma
>
> A turma junta dinheiro para a formatura. Se cada um guarda a sua parte em casa, ninguém sabe o total. Então escolhem **um tesoureiro**. Quem quer pagar vai até ele. Quem quer saber quanto tem **pergunta a ele**. Ninguém abre a caixa por conta própria. E o tesoureiro é da turma, e não o diretor da escola: ele está perto de quem usa.

```animacao
tesoureiro-da-turma-kt
```

## Antes: cada um com a sua caixa

```kotlin Antes.kt
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*

@Composable
fun Duracao() {
    var minutos by remember { mutableIntStateOf(30) }

    Row {
        Button(onClick = { minutos -= 15 }) { Text("−") }
        Text("$minutos min")
        Button(onClick = { minutos += 15 }) { Text("+") }
    }
}
```

Funciona, até alguém pedir para mostrar o **preço** ao lado. O preço depende dos minutos, e eles estão trancados aqui dentro.

## Depois: valor desce, aviso sobe

```kotlin Depois.kt
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier

@Composable
fun Duracao(minutos: Int, aoMudar: (Int) -> Unit, modifier: Modifier = Modifier) {
    Row(modifier) {
        Button(onClick = { aoMudar(minutos - 15) }, enabled = minutos > 15) { Text("−") }
        Text("$minutos min")
        Button(onClick = { aoMudar(minutos + 15) }) { Text("+") }
    }
}

@Composable
fun Preco(minutos: Int) {
    Text("R$ ${minutos / 15 * 10},00")
}

@Composable
fun NovoPasseio() {
    var minutos by rememberSaveable { mutableIntStateOf(30) }

    Column {
        Duracao(minutos, aoMudar = { minutos = it })
        Preco(minutos)
    }
}
```

```text
ao abrir   : 30 min | − | + | R$ 20,00
depois do +: 45 min | − | + | R$ 30,00
```

Um valor, **um dono**, e as duas peças mostram a mesma verdade. O par “valor e função” é o mesmo das peças prontas: `Switch(checked = ..., onCheckedChange = ...)`.

**A volta completa**

```fluxo
NovoPasseio entrega 30
Duracao mostra 30
A pessoa toca em +
Duracao avisa: 45
NovoPasseio guarda 45 e entrega de novo
```

## O que se ganha

- **Uma verdade só.** Não há como o preço discordar da duração.
- **Reuso.** A mesma `Duracao` serve para criar e para editar.
- **[Preview](/conceitos/previews-em-kotlin) e teste.** `Duracao(minutos = 600, aoMudar = {})` mostra o caso extremo numa linha.
- **Regra num lugar.** O dono pode recusar um valor. A peça só pediu.

## Até onde subir?

Até o **primeiro ancestral comum** de quem lê e de quem muda. Nem um degrau a mais.

| Quem precisa do valor | Fica em |
| --- | --- |
| Só a própria peça, como um menu aberto | Na peça, com `remember` |
| Duas peças irmãs | No composable que contém as duas |
| A regra do aplicativo, ou outra tela | No [ViewModel](/conceitos/viewmodel-em-kotlin) |

> [!nao] Subir tudo por via das dúvidas
>
> Se cada menuzinho aberto mora no topo, a tela de cima recebe quarenta parâmetros e se redesenha por qualquer coisa. Estado sobe quando alguém **precisa** dele lá.

## Quando os parâmetros se multiplicam

Uma tela com oito valores e doze funções fica difícil de ler. Agrupe: um objeto com o [estado da tela](/conceitos/estado-e-eventos-da-tela-em-kotlin) e, se fizer sentido, uma interface com as ações. Para peças com lógica própria, como uma lista, crie uma **classe de estado** e uma função `rememberAlgumaCoisaState()`. É assim que `rememberLazyListState` funciona.

> [!atencao] Duas versões da mesma peça
>
> Dá para oferecer as duas: `Duracao(minutos, aoMudar)`, sem estado, e uma `Duracao()` que guarda o próprio valor e chama a primeira. Quem tem pressa usa a segunda. Quem precisa mandar usa a primeira. As peças do Material fazem isso quando recebem um `state` com valor padrão.

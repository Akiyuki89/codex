> [!definicao]
>
> Um **`CoroutineScope`** (escopo) é o **responsável** por um grupo de coroutines: elas nascem nele e, se ele acaba, acabam junto. O **contexto** (*CoroutineContext*) é a ficha de configurações que cada uma carrega: em que thread roda, como se chama e a quem responde.

> [!analogia] A equipe da obra
>
> Todo trabalhador da obra usa um **crachá**: nome, setor e de que **obra** ele é. Quem entra depois recebe um crachá igual ao do chefe, com o próprio nome. Quando a obra é encerrada, **todos** daquela obra vão embora. Ninguém fica martelando num prédio que já não existe. O escopo é a obra, e o contexto é o crachá.

```animacao
equipe-da-obra-kt
```

## Um escopo, um dono

```kotlin Main.kt
import kotlinx.coroutines.*

class TelaDoPasseio {
    private val escopo = CoroutineScope(SupervisorJob() + Dispatchers.Default)

    fun abrir() {
        escopo.launch {
            while (true) {
                println("buscando posição do Rex")
                delay(100)
            }
        }
    }

    fun fechar() = escopo.cancel()
}

fun main() = runBlocking {
    val tela = TelaDoPasseio()
    tela.abrir()
    delay(250)
    tela.fechar()
    delay(300)
    println("ninguém mais buscou")
}
```

```text
buscando posição do Rex
buscando posição do Rex
buscando posição do Rex
ninguém mais buscou
```

A busca era um laço **sem fim**. Quando a tela fechou, o escopo foi cancelado, e o laço acabou. Sem isso, o celular ficaria pedindo a posição a tarde toda, gastando bateria por uma tela que não existe.

## No Android, os escopos já vêm prontos

| Escopo | Vive enquanto |
| --- | --- |
| `viewModelScope` | O [ViewModel](/conceitos/viewmodel-em-kotlin) existir |
| `lifecycleScope` | A Activity ou o Fragment existir |
| `rememberCoroutineScope()` | Aquele pedaço da tela do Compose estiver visível |

Você quase nunca vai criar o seu. Vai escolher **qual destes** tem o tempo de vida certo.

## O crachá

O contexto se monta com o sinal de **mais**. Cada peça ocupa um lugar próprio:

```kotlin Main.kt
import kotlinx.coroutines.*

suspend fun cracha() = currentCoroutineContext()[CoroutineName]?.name

fun main() = runBlocking<Unit>(CoroutineName("obra")) {
    println(cracha())
    launch { println("filha: ${cracha()}") }.join()
    launch(CoroutineName("pintura") + Dispatchers.Default) { println("outra: ${cracha()}") }
}
```

```text
obra
filha: obra
outra: pintura
```

- A segunda **herdou** o nome do pai.
- A terceira trocou o nome e a thread, e manteve o resto.

| Peça | Diz |
| --- | --- |
| `Job` | De quem ela é filha, e se ainda está viva |
| `CoroutineDispatcher` | Em que [thread](/conceitos/dispatchers-em-kotlin) trabalha |
| `CoroutineName` | O nome que aparece na depuração |
| `CoroutineExceptionHandler` | O que fazer com um [erro](/conceitos/erros-em-coroutines-em-kotlin) que ninguém tratou |

O **`Job`** é o único que não é herdado igual: cada coroutine ganha o **seu**, ligado ao do pai. É essa ligação que faz o cancelamento descer.

> [!nao] Passar um Job para o launch
>
> `escopo.launch(Job()) { ... }` **corta** a ligação com o pai. O escopo é cancelado, e essa coroutine continua viva, sem dono. Desde a versão 1.11 da biblioteca, o compilador avisa que isso será proibido.

## GlobalScope: a obra sem dono

`GlobalScope.launch` vive até o programa acabar. Ninguém a cancela, ninguém vê os erros dela, e nos testes ela continua rodando no teste seguinte. O compilador pede uma [assinatura de risco](/conceitos/anotacoes-em-kotlin) para usá-la.

Se um trabalho precisa **sobreviver à tela**, como enviar as fotos do passeio, há dois caminhos: um escopo do aplicativo inteiro, criado de propósito e entregue pelo construtor, ou o [WorkManager](/conceitos/workmanager-em-kotlin), que continua até se o aplicativo for fechado.

> [!atencao] CoroutineScope e coroutineScope
>
> Com **C maiúsculo**, cria um escopo que **você** precisa cancelar. Com **c minúsculo**, `coroutineScope { }` é uma função `suspend`: abre um escopo temporário, espera todas as filhas e termina sozinha. Dentro de uma função `suspend`, é sempre a minúscula. Ela é o assunto da [concorrência estruturada](/conceitos/concorrencia-estruturada-em-kotlin).

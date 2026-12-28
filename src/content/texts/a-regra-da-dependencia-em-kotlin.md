> [!definicao]
>
> A **regra da dependência** diz para que lado as setas apontam: o código de **fora** (telas, banco, internet) pode conhecer o de **dentro** (as regras do negócio), e o de dentro **nunca** conhece o de fora. “Conhecer” é usar o nome: um `import` já conta. Essa regra é o centro do que se chama **arquitetura limpa**.

> [!analogia] Os planetas em volta do sol
>
> Os planetas giram em torno do **sol**, e o caminho de cada um depende dele. O sol não muda de lugar porque um planeta esfriou. Se amanhã um deles sumir, o sol continua ali. A regra de negócio é o sol. Tela, banco e servidor são planetas: importantes, visíveis, e **trocáveis**.

```animacao
planetas-e-sol-kt
```

## Dentro e fora

**Quem conhece quem**

```fluxo
Tela conhece o caso de uso
Caso de uso conhece a entidade e a interface do repositório
Repositório de verdade conhece a interface, e também o banco e a rede
```

| Camada | Pode importar | Não pode importar |
| --- | --- | --- |
| Domínio | Kotlin, coroutines | Android, Room, Retrofit, Compose |
| Dados | Domínio, Room, Retrofit | Compose, telas |
| Tela | Domínio, Compose | Room, Retrofit |

Por que o domínio no centro? Porque é o que **menos** muda por moda. “Dois passeios não podem se sobrepor” valia antes do Compose e vai valer depois dele.

## O nó: a regra precisa do banco

`MarcarPasseio` tem de saber o que já está marcado. Se ela chama o banco, a seta aponta para **fora**:

```kotlin Preso.kt
import android.database.sqlite.SQLiteDatabase

class MarcarPasseio(private val banco: SQLiteDatabase) {
    fun temVaga(inicio: Int, fim: Int): Boolean =
        banco.rawQuery(
            "SELECT 1 FROM passeio WHERE inicio < ? AND inicio + minutos > CAST(? AS INTEGER)",
            arrayOf("$fim", "$inicio"),
        ).use { !it.moveToFirst() }
}
```

O primeiro `import` entrega o problema: a regra de negócio só existe onde houver Android e SQLite.

## O giro: a regra pede, os dados cumprem

O domínio declara **o que precisa**, com as palavras dele. A camada de dados se adapta:

```kotlin dominio/MarcarPasseio.kt
data class Passeio(val cao: String, val inicio: Int, val minutos: Int)

/** O que o domínio precisa. Quem cumpre não é problema dele. */
interface Passeios {
    suspend fun haEntre(inicio: Int, fim: Int): Boolean
    suspend fun guardar(passeio: Passeio)
}

class MarcarPasseio(private val passeios: Passeios) {
    suspend operator fun invoke(novo: Passeio): Boolean {
        if (passeios.haEntre(novo.inicio, novo.inicio + novo.minutos)) return false
        passeios.guardar(novo)
        return true
    }
}
```

```kotlin dados/PasseiosRemotos.kt
import java.io.IOException

interface ServidorDeAgenda {
    suspend fun ocupado(de: Int, ate: Int): Boolean
    suspend fun postar(corpo: Map<String, Any>)
}

class PasseiosRemotos(private val servidor: ServidorDeAgenda) : Passeios {
    override suspend fun haEntre(inicio: Int, fim: Int) = servidor.ocupado(inicio, fim)

    override suspend fun guardar(passeio: Passeio) = servidor.postar(
        mapOf("pet_name" to passeio.cao, "start" to passeio.inicio, "len" to passeio.minutos)
    )
}
```

Em tempo de **execução**, a chamada sai da regra e chega ao servidor. No **código**, a seta é a contrária: `dados` importa `dominio`. Isso é **inverter a dependência**.

Note o vocabulário. O servidor diz `pet_name` e `len`. O domínio nunca ouviu essas palavras.

## Alguém precisa juntar as peças

Em algum ponto, `MarcarPasseio` recebe um `PasseiosRemotos` de verdade. Esse lugar é o mais **externo** de todos: a montagem do aplicativo, que conhece todo mundo. À mão, é uma linha:

```kotlin Montagem.kt
import kotlinx.coroutines.runBlocking

object ServidorDeMentira : ServidorDeAgenda {
    override suspend fun ocupado(de: Int, ate: Int) = de < 510 && ate > 480
    override suspend fun postar(corpo: Map<String, Any>) = println("POST $corpo")
}

fun main() = runBlocking {
    val marcar = MarcarPasseio(PasseiosRemotos(ServidorDeMentira))
    println(marcar(Passeio("Rex", inicio = 490, minutos = 30)))
    println(marcar(Passeio("Bia", inicio = 540, minutos = 30)))
}
```

```text
false
POST {pet_name=Bia, start=540, len=30}
true
```

Num projeto grande, o [Hilt](/conceitos/injecao-de-dependencia-com-hilt) escreve essas linhas.

## Como saber se está sendo cumprida

Abra um arquivo do domínio e leia só os `import`. Se há `android.`, `androidx.`, `retrofit2.` ou `room`, a seta está virada. Disciplina não segura isso por anos. Duas coisas seguram:

- Pôr o domínio num [módulo separado](/conceitos/projeto-em-varios-modulos-em-kotlin), de Kotlin puro: o `import` errado **não compila**.
- Um [teste de arquitetura](/conceitos/regras-de-arquitetura-testadas-em-kotlin), que lê os imports.

> [!nao] Interface para tudo
>
> Criar `ICao` e `CaoImpl` para cada classe não é inverter nada. A interface serve na **fronteira**, onde a seta viraria para fora. Dentro da mesma camada, use a classe direto.

> [!atencao] O guia oficial desenha outra seta
>
> A documentação do Android recomenda tela, domínio e dados, com o domínio **dependendo** da camada de dados, e trata o domínio como opcional. A arquitetura limpa inverte essa última seta. As duas funcionam. Com a do guia, há menos interfaces. Com a invertida, a regra é testada e reaproveitada sem levar nada junto. Escolha uma **por projeto** e escreva qual foi.

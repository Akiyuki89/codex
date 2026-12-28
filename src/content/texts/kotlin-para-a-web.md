> [!definicao]
>
> O Kotlin chega ao navegador de dois jeitos. O **Kotlin/JS** vira **JavaScript**, a língua da página. O **Kotlin/Wasm** vira **WebAssembly**, um formato binário que o navegador executa bem perto da velocidade de um programa comum. Nos dois, o código comum do projeto é o mesmo.

> [!analogia] A partitura e a caixinha de música
>
> A mesma melodia pode ir num papel ou numa **caixinha**. A **partitura** qualquer músico da banda lê, muda e toca junto. É o JavaScript. A **caixinha** toca sozinha, perfeita e rápida, mas é fechada: para falar com ela, só pela manivela. É o WebAssembly.

```animacao
partitura-e-caixinha-kt
```

## Qual usar

| | Kotlin/JS | Kotlin/Wasm |
| --- | --- | --- |
| Vira | JavaScript | Binário |
| Conversa com a página e com o React | Fácil | Por uma ponte estreita |
| Bom para | Levar **regras** a um site que já existe | Aplicativo inteiro, com o [Compose](/conceitos/compose-multiplatform) |
| Navegadores | Todos | Os que têm WebAssembly com coletor de lixo |
| Estado | Estável | Estável desde o Kotlin 2.5. A conversa com JavaScript ainda muda |

## Regras para um site que já existe

O site do Passeador é em TypeScript, e a conta do preço está em Kotlin. Vamos entregar uma classe para o JavaScript:

```kotlin jsMain/ParaOJavaScript.kt
@file:OptIn(ExperimentalJsExport::class)

package passeador

@JsExport
class Conta(private val centavosPorMinuto: Int) {
    private val passeios = mutableListOf<Passeio>()

    fun passear(cao: String, minutos: Int) {
        passeios += Passeio(cao, minutos)
    }

    fun total(): String {
        val cobranca = Cobranca(centavosPorMinuto.toLong())
        return reais(passeios.sumOf(cobranca::valor))
    }
}
```

O **`@JsExport`** abre a porta. O que não tem a marca fica de fora, e o compilador pode trocar o nome ou jogar fora se ninguém usar.

```kotlin build.gradle.kts
kotlin {
    js {
        nodejs()
        binaries.library()
        generateTypeScriptDefinitions()
        compilerOptions { target.set("es2015") }
    }
}
```

`./gradlew jsNodeProductionLibraryDistribution` gera uma pasta com os arquivos `.mjs`, um `package.json` e os tipos. O essencial deles:

```ts passeador-web.d.mts
export declare class Conta {
    constructor(centavosPorMinuto: number);
    passear(cao: string, minutos: number): void;
    total(): string;
}
```

Do lado do JavaScript, é um módulo como outro qualquer:

```js usa.mjs
import { Conta } from './passeador-web.mjs';

const conta = new Conta(150);
conta.passear('Rex', 40);
conta.passear('Bia', 25);
console.log(conta.total());
```

```text
R$ 97,50
```

Rodamos com o Node, e o valor é o mesmo dos [outros alvos](/conceitos/kotlin-multiplatform). Uma biblioteca assim serve também ao navegador, pelo empacotador do site. A pasta toda somou 40 KB de JavaScript antes de compactar.

## O que atravessa a fronteira

| Kotlin | No JavaScript |
| --- | --- |
| `String`, `Boolean`, `Int`, `Double` | Igual ou `number` |
| `Array<T>` | `Array` |
| `List<T>` | Um objeto do Kotlin. Exponha `Array` |
| `Long` | `bigint`, e só com o alvo ES2020 e uma opção do compilador |
| Função `suspend` | Função `async`, que devolve uma `Promise` |

Por isso a `Conta` recebe `Int` e devolve `String`, embora por dentro use `Long` e `List`. É a regra das bordas: **poucas funções, tipos simples**.

Cuidado com o `Int`. Em Kotlin, `7 / 2` é 3. Em JavaScript, `7 / 2` é 3.5. Dentro do Kotlin vale a regra do Kotlin, mas um `2.5` que o JavaScript mandar para um `Int` entra sem reclamar. Confira na borda.

## Chamar o JavaScript

A função **`js("...")`** embute um trecho, como fizemos para escrever o dinheiro:

```kotlin jsMain
actual fun reais(centavos: Long): String {
    val valor = centavos.toDouble() / 100
    return js("valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })") as String
}
```

Para bibliotecas do npm, há as declarações **`external`**: você descreve em Kotlin o que existe do lado de lá, e o compilador confere o uso. Ele só não tem como conferir se a **descrição** é verdadeira.

No Wasm, o mesmo `js("...")` só pode ser o corpo inteiro de uma função, e só passam tipos simples.

## Um aplicativo inteiro

Com o Compose Multiplatform, a mesma `TelaDoDia` do celular abre no navegador, pelo alvo `wasmJs`:

```kotlin wasmJsMain/Main.kt
@OptIn(ExperimentalComposeUiApi::class)
fun main() = ComposeViewport { TelaDoDia(passeios) }
```

O `@OptIn` reconhece que essa entrada pela web ainda pode mudar. O Compose desenha tudo numa área da página, sem usar HTML. Serve bem para um painel interno, atrás de login. Serve mal para um blog: a página pesa, o texto não aparece para buscadores, e a busca do navegador não o encontra.

> [!nao] Reescrever o site em Kotlin
>
> A web tem as suas próprias ferramentas, e são boas. O ganho do Kotlin ali é **não duplicar a regra**. Leve a conta do preço, a validação e os formatos. A tela, só se houver um motivo que não seja “é a linguagem que eu sei”.

> [!atencao] Uma função, primeiro
>
> Se o site já existe, publique o pacote num registro interno do npm e troque **uma** função. O time da web só vê mais um pacote, com tipos. Se não der certo, volta em um minuto.

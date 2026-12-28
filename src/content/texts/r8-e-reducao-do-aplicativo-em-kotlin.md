> [!definicao]
>
> O **R8** é a ferramenta que recebe o seu aplicativo já compilado, com todas as bibliotecas, e devolve um **menor e mais rápido**. Ele remove o que ninguém usa, encurta os nomes e reescreve o código. Quando precisa de ajuda, você escreve uma **keep rule**: uma regra do que deve ficar.

> [!analogia] O escultor e o mármore que sobra
>
> O bloco chega com uma tonelada. O escultor olha o **desenho** e tira tudo o que não é a estátua. Fica leve e bonita. Um dia, sobra na estátua um dedo apontando para uma **placa**, e a placa se foi: não estava no desenho. Ele não errou. Faltou alguém escrever “a placa **fica**”.

```animacao
escultor-e-marmore-kt
```

## Ver o corte

Rodamos o R8 num programa de computador bem pequeno. Ele também funciona fora do Android, o que é ótimo para estudar:

```kotlin Agenda.kt
class ExportadorAntigo {
    fun exportar(caes: List<String>) = caes.reversed().toString()
}

class CalculadoraDePreco(private val porMinuto: Int) {
    fun preco(minutos: Int) = minutos * porMinuto
    fun precoComDesconto(minutos: Int) = preco(minutos) * 9 / 10
}

fun main() {
    println("Preço: " + CalculadoraDePreco(porMinuto = 2).preco(minutos = 40))

    val nome = "exemplo.passeador." + "Exportador" + System.getProperty("formato", "Csv")
    val exportador = Class.forName(nome).getDeclaredConstructor().newInstance() as Exportador
    println("Arquivo: " + exportador.exportar(listOf("Rex", "Bia")))
}
```

| | Antes | Depois |
| --- | --- | --- |
| Arquivo final, com a biblioteca do Kotlin | 5,9 MB | 16 KB |
| Classes nossas | 5 | 1 |

O que ele fez foi além de apagar:

- **`ExportadorAntigo`** sumiu, porque ninguém o chama. Isso é o *tree shaking*, sacudir a árvore.
- **`CalculadoraDePreco`** também sumiu, embora fosse usada. O R8 fez a conta **na compilação** e deixou o texto `Preço: 80` pronto no programa.

Num aplicativo de verdade a queda é bem menor, claro. Este quase não usa a biblioteca que carrega.

## E a parte que quebrou

Ao rodar o programa reduzido, saiu isto:

```text Terminal
Preço: 80
Exception in thread "main" java.lang.ClassNotFoundException: exemplo.passeador.ExportadorCsv
```

O programa monta o nome da classe com **textos**, e pede a classe por esse nome. Isso é **reflexão**: olhar o próprio código enquanto roda. O R8 segue chamadas, e não textos. Para ele, ninguém usa `ExportadorCsv`. Jogou fora.

A regra que resolve diz o que manter, e só isso:

```text src/main/keepRules/passeador.keep
-keep class * implements exemplo.passeador.Exportador { <init>(); }
```

Em português: guarde toda classe que implementa `Exportador`, com o nome e o construtor sem parâmetros (`<init>()`). Com ela, o programa voltou a exportar, e o arquivo cresceu 1 KB.

Melhor que a regra, porém, é não precisar dela. Um `when` que cria cada exportador pelo nome é visível para o R8, para o compilador e para quem lê.

## Ligar no Android

A partir do plugin do Android 9.3, é um interruptor só. Ele cuida do código **e** dos recursos, como imagens e textos que ninguém usa:

```kotlin app/build.gradle.kts
android {
    buildTypes {
        release {
            optimization {
                enable = true
            }
        }
    }
}
```

As regras ficam em `src/main/keepRules/`, em arquivos `.keep`. Em versões anteriores, e em muito projeto por aí, você vai encontrar `isMinifyEnabled` e `isShrinkResources`, com um `proguard-rules.pro`. Continuam aceitos. O **ProGuard** era a ferramenta antiga, e a linguagem das regras veio dele.

Activities, serviços e tudo o que está no [manifesto](/conceitos/manifesto-e-permissoes-em-kotlin) já são mantidos sem você pedir. As boas bibliotecas trazem as próprias regras: Room, Retrofit, kotlinx.serialization e Hilt funcionam sem nenhuma linha sua.

## Ler um erro com nomes trocados

Na linha do erro, em vez de `Agenda.kt:22`, veio um código. O R8 grava um arquivo de tradução, o **`mapping.txt`**, e a ferramenta **retrace** desfaz a troca. A mesma linha, antes e depois:

```text Antes e depois do retrace
at exemplo.passeador.AgendaKt.main(r8-map-id-81a997be8e96...:4)
at exemplo.passeador.AgendaKt.main(Agenda.kt:22)
```

Cada versão publicada tem o seu `mapping.txt`. Ele vai junto no pacote enviado à loja, e a Play Console já mostra as falhas traduzidas. Se você usa outro serviço de relatório de falhas, mande para ele também.

## Achar a regra larga demais

O erro comum é resolver no susto:

```text Larga demais
-keep class br.com.passeador.** { *; }
```

O aplicativo para de quebrar porque o R8 **parou de trabalhar** em todo o seu código. O **R8 Configuration Analyzer** aponta essas regras, inclusive as que vieram numa biblioteca:

```bash Terminal
./gradlew :app:analyzeReleaseR8Config
```

O relatório traz notas de quanto do código pôde ser reduzido, otimizado e renomeado. Isso agora pesa na loja: para aplicativos com mais de 10 MB de código, o Google considera ruim **menos de 25%** otimizado, e a visibilidade pode ser afetada a partir de **fevereiro de 2027**.

**Quebrou só na versão final**

```fluxo
Reproduza com o R8 ligado, no seu aparelho
Traduza a pilha com o retrace
Ache a classe ou o campo procurado pelo nome
Escreva a menor regra que o guarde
Rode os testes de tela na versão final
```

> [!nao] O que a ofuscação não faz
>
> Encurtar nomes atrapalha quem for ler o seu código, e só atrapalha. Textos, endereços e chaves continuam lá, inteiros. Veja [chaves que não podem ir no aplicativo](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-em-kotlin).

> [!atencao] Ligar na véspera
>
> Quem liga o R8 no dia da publicação descobre em uma tarde todos os lugares que usam reflexão. Ligue no começo, e publique cedo no canal de teste interno. A versão que você testou com o botão Run **não** é a que a loja entrega.

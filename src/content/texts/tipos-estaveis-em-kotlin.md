> [!definicao]
>
> Um tipo é **estável** quando o Compose pode confiar na comparação: se dois valores são **iguais** agora, continuam iguais depois, e qualquer mudança é avisada. Com um tipo estável, o Compose compara o parâmetro novo com o antigo e **pula** a função quando nada mudou.

> [!analogia] O lacre do pote
>
> No mercado, o pote de geleia vem **lacrado**. Lacre inteiro e mesma etiqueta: é a geleia de sempre, e ninguém abre para conferir. Um pote **sem lacre** pode ter sido mexido, mesmo com a etiqueta igual. Então só há um jeito de confiar: ser **aquele mesmo pote** que você deixou na prateleira. Estabilidade é o lacre.

```animacao
lacre-do-pote-kt
```

## Estável ou não?

```kotlin Tipos.kt
data class Cao(val nome: String, val quilos: Double)   // estável

class Contador { var voltas = 0 }                      // instável
```

| Tipo | Estável? |
| --- | --- |
| Números, `String`, `Boolean`, `enum` | Sim |
| Funções e [lambdas](/conceitos/lambdas-e-funcoes-de-ordem-superior-em-kotlin) | Sim |
| Classe só com `val` de tipos estáveis | Sim |
| Classe com um `var` comum | **Não** |
| Classe com `var` feito com `by mutableStateOf` | Sim. O Compose é avisado |
| `List`, `Set`, `Map` | O compilador não garante |

A lista cai na última linha porque `List` é só a [parte de leitura](/conceitos/colecoes-mutaveis-e-somente-leitura-em-kotlin): por trás dela pode haver uma `MutableList`, que alguém altera.

## O que acontece com cada um

O pai é redesenhado cinco vezes. A cada vez, entrega a cada filho um objeto **novo, com o mesmo conteúdo**:

```kotlin Mede.kt
import androidx.compose.material3.Text
import androidx.compose.runtime.*

data class Cao(val nome: String, val quilos: Double)
class Contador { var voltas = 0 }

val rodou = sortedMapOf<String, Int>()

@Composable fun ComCao(cao: Cao) { SideEffect { rodou.merge("data class  ", 1, Int::plus) }; Text(cao.nome) }
@Composable fun ComLista(l: List<Cao>) { SideEffect { rodou.merge("lista       ", 1, Int::plus) }; Text("${l.size}") }
@Composable fun ComContador(c: Contador) { SideEffect { rodou.merge("var comum   ", 1, Int::plus) }; Text("${c.voltas}") }
@Composable fun ComOMesmo(c: Contador) { SideEffect { rodou.merge("var, o mesmo", 1, Int::plus) }; Text("${c.voltas}") }

val fixo = Contador()
var vez by mutableIntStateOf(0)

@Composable
fun Pai() {
    Text("vez $vez")
    ComCao(Cao("Rex", 12.0))
    ComLista(listOf(Cao("Rex", 12.0)))
    ComContador(Contador())
    ComOMesmo(fixo)
}
```

```text
data class  : 1
lista       : 1
var comum   : 6
var, o mesmo: 1
```

- **`data class`**: rodou só na estreia. Objetos diferentes, mas `equals` diz que são iguais.
- **`var` comum, objeto novo**: rodou sempre. Sem lacre, só vale o mesmo objeto, e ele era outro.
- **`var` comum, o mesmo objeto**: pulou.

Essa regra, em que até o instável pode ser pulado, chama-se **strong skipping**, e vem ligada desde o Kotlin 2.0.20. Artigos mais antigos dizem que um parâmetro instável impede o pulo de vez. Isso já não vale.

> [!atencao] A lista surpreende
>
> A documentação diz que `List` é tratada como instável e comparada por ser o mesmo objeto. Aqui, com o Kotlin 2.5.0, uma lista nova e **igual** foi pulada: a comparação usou `equals`. Não conte com isso no projeto, porque depende da versão do compilador. Conte com o que vale sempre: **não recrie** a lista a cada desenho, e meça.

## O risco do instável

A mesma regra que economiza pode deixar a tela **velha**. Com o mesmo `Contador`, alguém faz `fixo.voltas = 10`. O objeto é o mesmo, a função é pulada, e a tela continua no zero. Por isso, o conselho é o de sempre: `val` e [copy](/conceitos/data-class-em-kotlin).

## @Immutable e @Stable

```kotlin Anota.kt
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue

@Immutable
data class Matilha(val nomes: List<String>)

@Stable
class Filtro {
    var bairro by mutableStateOf("todos")
}
```

**`@Immutable`** promete: depois de criado, nada muda. **`@Stable`** promete: se mudar, o Compose será avisado. As duas são **promessas**. Se você mentir, colocando ali uma lista que muda, a tela mostra dado velho e nenhum erro aparece.

Outra opção é a `ImmutableList`, da biblioteca `kotlinx.collections.immutable`: a garantia passa a ser do tipo. Ela tem um custo escondido: duas listas grandes e diferentes são comparadas **item por item**. Para dez mil itens, a conferência pode sair mais cara que o desenho.

## Quando se preocupar

Quase nunca. A ordem é: a tela **engasgou**, você **mediu** com as ferramentas de [recomposições desnecessárias](/conceitos/recomposicoes-desnecessarias-em-kotlin), e a culpada é uma função que roda sem precisar. Aí, sim:

1. Troque `var` por `val`.
2. Pare de criar o objeto dentro do composable. Crie no [ViewModel](/conceitos/viewmodel-em-kotlin), ou use `remember`.
3. Para classes de outros módulos, sem o Compose ligado, anote ou liste-as no arquivo de configuração de estabilidade.

> [!nao] Anotar tudo por garantia
>
> `@Immutable` em toda classe não deixa o aplicativo mais rápido: a maioria já era estável. E cada anotação é uma promessa que alguém pode quebrar daqui a um ano, sem saber que ela existia.

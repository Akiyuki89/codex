> [!definicao]
>
> **Módulo por funcionalidade** (*feature module*) é aquele que reúne **tudo** de um assunto: as telas, os ViewModels e o que mais for só dele. `:agenda` tem a agenda inteira. A alternativa, um módulo `:telas` com as telas de todos os assuntos, espalha cada mudança por três módulos.

> [!analogia] As lojas do shopping
>
> Cada **loja** tem a sua vitrine, o seu estoque e a sua equipe. A sapataria reforma sem fechar a livraria. As lojas não têm porta de uma para a outra: quem quer ir da sapataria à livraria passa pelo **corredor**. Luz, água e segurança são do **shopping**, e servem a todas. E a administração, que conhece todo mundo, faz o mapa.

```animacao
lojas-do-shopping-kt
```

## O mapa

```arvore
Passeador/
├── app/  # a administração. Conhece todos e liga as rotas
├── funcionalidade/
│   ├── agenda/
│   ├── cao/
│   └── mapa/
└── base/
    ├── tema/  # cores, letras e peças de tela
    ├── dominio/  # Cao, Passeio, interfaces
    ├── dados/  # repositórios, banco, rede
    └── testes/  # fakes usados por todos
```

As setas permitidas:

| De | Para | Pode? |
| --- | --- | --- |
| `app` | Qualquer um | Sim |
| Funcionalidade | Base | Sim |
| Funcionalidade | **Outra funcionalidade** | Não |
| Base | Funcionalidade | Nunca |

## Ir de uma a outra sem se conhecer

Na agenda, a pessoa toca no Rex e deve abrir a ficha, que mora em `:cao`. A agenda não pode importar `:cao`. Então ela **pede**, e quem resolve é o `app`:

```kotlin agenda/EntradaDaAgenda.kt
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.navigation3.runtime.EntryProviderScope
import androidx.navigation3.runtime.NavKey
import kotlinx.serialization.Serializable

@Serializable data object Agenda : NavKey

/** O que a agenda oferece ao aplicativo. O resto do módulo é internal. */
fun EntryProviderScope<NavKey>.entradaDaAgenda(aoAbrirCao: (Int) -> Unit) {
    entry<Agenda> {
        Button(onClick = { aoAbrirCao(7) }) { Text("Ver a ficha do Rex") }
    }
}
```

```kotlin cao/EntradaDoCao.kt
import androidx.compose.material3.Text
import androidx.navigation3.runtime.EntryProviderScope
import androidx.navigation3.runtime.NavKey
import kotlinx.serialization.Serializable

@Serializable data class FichaDoCao(val caoId: Int) : NavKey

fun EntryProviderScope<NavKey>.entradaDoCao() {
    entry<FichaDoCao> { chave -> Text("Ficha do cão ${chave.caoId}") }
}
```

```kotlin app/Passeador.kt
import androidx.compose.runtime.Composable
import androidx.navigation3.runtime.entryProvider
import androidx.navigation3.runtime.rememberNavBackStack
import androidx.navigation3.ui.NavDisplay

@Composable
fun Passeador() {
    val pilha = rememberNavBackStack(Agenda)

    NavDisplay(
        backStack = pilha,
        entryProvider = entryProvider {
            entradaDaAgenda(aoAbrirCao = { id -> pilha.add(FichaDoCao(id)) })
            entradaDoCao()
        },
    )
}
```

```text
abriu: Ver a ficha do Rex
tocou: Ficha do cão 7
```

Uma linha do `app` diz “abrir cão, na agenda, leva à ficha”. É o corredor do shopping. Se a ficha for refeita em outro módulo, a agenda não muda.

## Quando uma precisa saber da outra

Às vezes a agenda precisa mesmo da **chave** `FichaDoCao`, e o repasse por funções começa a cansar. Divida a funcionalidade em duas:

| Módulo | Tem | Quem pode usar |
| --- | --- | --- |
| `:cao:api` | A chave `FichaDoCao` e interfaces públicas | Qualquer funcionalidade |
| `:cao:impl` | Telas, ViewModels, tudo `internal` | Só o `app` |

A vitrine é pequena e muda pouco. O estoque muda todo dia e não recompila ninguém. O preço é o dobro de módulos: faça só nas funcionalidades que **outras** usam.

## Onde pôr os dados?

- Dado que **várias** funcionalidades usam, como os cães, fica na base.
- Dado de **uma só**, como o rascunho do cadastro, fica dentro dela.

Comece dentro da funcionalidade. Mude para a base quando a segunda precisar.

## O que se ganha

- Quem cuida da agenda abre **uma** pasta.
- Dá para montar um aplicativo de teste só com a agenda, que abre em segundos.
- Uma funcionalidade pode ser desligada, ou entregue sob demanda, sem cirurgia.

> [!nao] Fatiar por camada
>
> `:telas`, `:viewmodels`, `:repositorios`. Uma mudança no formulário do cão mexe nos três, e nenhum deles pode ser desligado ou entendido sozinho. É a caixa de costura arrumada por **cor** em vez de por uso.

> [!atencao] O módulo app fica magro
>
> Ele tem a `Application`, a Activity, a montagem das rotas e a injeção. Se há regra ou tela no `app`, alguma funcionalidade ainda não ganhou a sua casa. Um bom sinal é o `app` ter menos de vinte arquivos.

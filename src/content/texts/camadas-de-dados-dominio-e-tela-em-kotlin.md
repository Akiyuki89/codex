> [!definicao]
>
> Um aplicativo Android se organiza em **três camadas**. A de **dados** busca e guarda. A de **domínio** tem as regras do negócio. A de **tela** (*UI layer*) mostra o estado e recebe os toques. Este artigo é o mapa: o que mora em cada uma e como uma informação atravessa as três.

> [!analogia] O moinho, o padeiro e o balcão
>
> O **moinho** transforma grão em farinha, sem saber que pão será feito. O **padeiro** conhece a receita, e não quer saber de qual fazenda veio o trigo. O **balcão** mostra o pão e anota o pedido. O pão vai do moinho ao balcão, e o pedido volta do balcão ao moinho. Quem pula etapa, vendendo farinha no balcão, atende mal.

```animacao
moinho-e-balcao-kt
```

## O que mora onde

| Camada | Peças | Conhece |
| --- | --- | --- |
| **Tela** | Composables, [ViewModel](/conceitos/viewmodel-em-kotlin), estado da tela | O domínio |
| **Domínio** | [Entidades e casos de uso](/conceitos/entidades-e-casos-de-uso-em-kotlin), interfaces de repositório | Só Kotlin |
| **Dados** | [Repositórios](/conceitos/repositorios-e-fontes-de-dados-em-kotlin), banco, rede, conversões | O domínio e as bibliotecas |

## Uma fatia inteira

A tela “Agenda de hoje”, de ponta a ponta. Comece pelo centro.

**Domínio**: a coisa, a promessa e a regra.

```kotlin agenda/dominio/Agenda.kt
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

data class Passeio(val id: Int, val cao: String, val inicio: Int, val minutos: Int, val feito: Boolean)

interface Passeios {
    fun deHoje(): Flow<List<Passeio>>
    suspend fun marcarFeito(id: Int)
}

/** O que falta, do mais cedo para o mais tarde. */
class PendentesDeHoje(private val passeios: Passeios) {
    operator fun invoke(): Flow<List<Passeio>> = passeios.deHoje().map { lista ->
        lista.filterNot { it.feito }.sortedBy { it.inicio }
    }
}
```

**Dados**: cumpre a promessa. Aqui a fonte é um mapa na memória, para o exemplo caber. No aplicativo, é o [Room](/conceitos/room).

```kotlin agenda/dados/PasseiosNaMemoria.kt
import kotlinx.coroutines.flow.*

class PasseiosNaMemoria : Passeios {
    private val linhas = MutableStateFlow(
        listOf(
            Passeio(1, "Rex", inicio = 540, minutos = 30, feito = false),
            Passeio(2, "Bia", inicio = 480, minutos = 45, feito = false),
        )
    )

    override fun deHoje(): Flow<List<Passeio>> = linhas

    override suspend fun marcarFeito(id: Int) {
        linhas.update { atual -> atual.map { if (it.id == id) it.copy(feito = true) else it } }
    }
}
```

**Tela**: o ViewModel traduz para o que se mostra, e o composable desenha.

```kotlin agenda/tela/AgendaViewModel.kt
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch

data class LinhaDaAgenda(val id: Int, val texto: String)

class AgendaViewModel(
    pendentes: PendentesDeHoje,
    private val passeios: Passeios,
) : ViewModel() {
    val linhas: StateFlow<List<LinhaDaAgenda>> = pendentes()
        .map { lista -> lista.map { LinhaDaAgenda(it.id, "${hora(it.inicio)} ${it.cao}") } }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    fun aoConcluir(id: Int) {
        viewModelScope.launch { passeios.marcarFeito(id) }
    }

    private fun hora(minutos: Int) = "%02d:%02d".format(minutos / 60, minutos % 60)
}
```

```kotlin agenda/tela/TelaAgenda.kt
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.lifecycle.compose.collectAsStateWithLifecycle

@Composable
fun RotaAgenda(vm: AgendaViewModel) {
    val linhas by vm.linhas.collectAsStateWithLifecycle()
    TelaAgenda(linhas, aoConcluir = vm::aoConcluir)
}

@Composable
fun TelaAgenda(linhas: List<LinhaDaAgenda>, aoConcluir: (Int) -> Unit) {
    Column {
        if (linhas.isEmpty()) Text("Tudo feito por hoje")
        for (linha in linhas) {
            Button(onClick = { aoConcluir(linha.id) }) { Text(linha.texto) }
        }
    }
}
```

```text
ao abrir     : 08:00 Bia | 09:00 Rex
concluiu Bia : 09:00 Rex
concluiu Rex : Tudo feito por hoje
```

## O caminho de um toque

**Para baixo vai o pedido, para cima volta o dado**

```fluxo
O dedo toca em Bia, na tela
O ViewModel chama marcarFeito(2)
O repositório grava
A fonte de dados emite a lista nova
O caso de uso tira os feitos e ordena
O ViewModel monta os textos, e a tela se redesenha
```

Ninguém mandou a tela “tirar a Bia da lista”. Ela **sumiu** porque a fonte mudou. Se outra tela, o widget ou o servidor marcar o passeio, acontece o mesmo.

## As pastas

Separe primeiro por **assunto**, e só dentro dele por camada:

```arvore
br/com/passeador/
├── agenda/
│   ├── dados/  # PasseiosNoBanco, PasseioDao, conversões
│   ├── dominio/  # Passeio, Passeios, PendentesDeHoje
│   └── tela/  # AgendaViewModel, TelaAgenda
├── cao/
│   ├── dados/
│   ├── dominio/
│   └── tela/
└── comum/  # tema, formatação de hora
```

O contrário, uma pasta `viewmodels/` com quarenta arquivos, espalha cada mudança por seis lugares. E, quando o projeto crescer, cada assunto vira um [módulo](/conceitos/modulos-por-funcionalidade-em-kotlin).

## Quanto disso eu preciso?

| Aplicativo | Comece com |
| --- | --- |
| Uma ou duas telas | Tela com ViewModel, e um repositório |
| Regras que se repetem em telas | Mais o domínio, só para elas |
| Várias equipes, anos de vida | As três, com módulos e testes de arquitetura |

> [!nao] Pular do composable para o banco
>
> `val dao = LocalBanco.current.passeioDao()` dentro de uma tela economiza três arquivos hoje. Amanhã o dado vem também do servidor, e **cada tela** precisa saber disso. O repositório existe para essa mudança caber num lugar.

> [!atencao] Rota e tela, dois composables
>
> `RotaAgenda` conhece o ViewModel, e `TelaAgenda` recebe dados prontos. Só a segunda é usada na [Preview](/conceitos/previews-em-kotlin) e na maioria dos testes. É uma separação de cinco linhas que evita metade das dores.

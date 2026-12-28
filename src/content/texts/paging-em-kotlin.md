> [!definicao]
>
> O **Paging** é a biblioteca que carrega uma lista **por páginas**. Você ensina a buscar **uma** (o **`PagingSource`**), e o **`Pager`** cuida do resto: pedir a próxima na hora certa, não pedir duas vezes, avisar que está carregando e tentar de novo se falhar.

> [!analogia] A coleção em fascículos
>
> A enciclopédia sai em **fascículos**. Você não paga nem carrega os cem de uma vez: recebe o primeiro e vai lendo. Quando está **chegando ao fim** dele, o jornaleiro já deixou o próximo na porta, e você nem percebe a troca. Parou de ler no terceiro? Os outros noventa e sete nunca precisaram vir.

```animacao
colecao-em-fasciculos-kt
```

## Ensinar a buscar uma página

A biblioteca é a `androidx.paging:paging-compose:3.5.3`, que já traz o resto do Paging.

```kotlin PasseiosPorPagina.kt
import androidx.paging.PagingSource
import androidx.paging.PagingState
import java.io.IOException

data class Passeio(val id: Int, val cao: String)

fun interface PasseiosApi {
    suspend fun pagina(numero: Int, quantos: Int): List<Passeio>
}

class PasseiosPorPagina(private val api: PasseiosApi) : PagingSource<Int, Passeio>() {

    override suspend fun load(params: LoadParams<Int>): LoadResult<Int, Passeio> {
        val pagina = params.key ?: 1
        return try {
            val itens = api.pagina(pagina, params.loadSize)
            LoadResult.Page(
                data = itens,
                prevKey = if (pagina == 1) null else pagina - 1,
                nextKey = if (itens.isEmpty()) null else pagina + 1,
            )
        } catch (e: IOException) {
            LoadResult.Error(e)
        }
    }

    override fun getRefreshKey(state: PagingState<Int, Passeio>): Int? =
        state.anchorPosition?.let { posicao ->
            val perto = state.closestPageToPosition(posicao)
            perto?.prevKey?.plus(1) ?: perto?.nextKey?.minus(1)
        }
}
```

- `params.key` é a página pedida. Na primeira vez, vem `null`.
- `nextKey = null` quer dizer **acabou**.
- `getRefreshKey` responde: ao atualizar, de qual página recomeço, para a pessoa não voltar ao topo?

## Ligar o Pager

```kotlin PasseiosViewModel.kt
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import androidx.paging.Pager
import androidx.paging.PagingConfig
import androidx.paging.cachedIn

class PasseiosViewModel(api: PasseiosApi) : ViewModel() {
    val passeios = Pager(
        config = PagingConfig(pageSize = 30, initialLoadSize = 30, prefetchDistance = 5),
        pagingSourceFactory = { PasseiosPorPagina(api) },
    ).flow.cachedIn(viewModelScope)
}
```

| Ajuste | Decide |
| --- | --- |
| `pageSize` | Quantos itens por página |
| `prefetchDistance` | A quantos itens do fim já pede a próxima |
| `initialLoadSize` | O tamanho do primeiro pedido. O padrão é o **triplo** da página |

Repare no padrão do último. Com páginas **numeradas**, um primeiro pedido de 90 itens seguido de “página 2 de 30” traz itens repetidos. Por isso o deixamos igual ao `pageSize`.

**`cachedIn`** guarda o que já veio. Sem ele, girar o aparelho recomeça da página 1.

## Mostrar

```kotlin TelaPasseios.kt
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.paging.LoadState
import androidx.paging.compose.LazyPagingItems
import androidx.paging.compose.itemKey

@Composable
fun ListaDePasseios(passeios: LazyPagingItems<Passeio>) {
    LazyColumn(Modifier.fillMaxSize()) {
        items(passeios.itemCount, key = passeios.itemKey { it.id }) { i ->
            passeios[i]?.let { ListItem { Text("${it.id}: ${it.cao}") } }
        }
        when (passeios.loadState.append) {
            is LoadState.Loading -> item { CircularProgressIndicator() }
            is LoadState.Error -> item {
                TextButton(onClick = { passeios.retry() }) { Text("Tentar de novo") }
            }
            is LoadState.NotLoading -> Unit
        }
    }
}
```

A tela chama `ListaDePasseios(viewModel.passeios.collectAsLazyPagingItems())`. **Ler** `passeios[i]` é o que avisa o Paging de que a pessoa chegou ali. O `loadState` tem três partes: `refresh`, a carga inicial, `append`, no fim, e `prepend`, no começo.


Rolamos a lista num teste, com um servidor que falha na primeira vez que lhe pedem a página 3:

```text
  servidor: página 1, 30 itens
abriu a tela
  servidor: página 2, 30 itens
rolou até o 13º
  servidor: página 3, 30 itens
rolou até o fim, e apareceu Tentar de novo
  servidor: página 3, 30 itens
tocou em Tentar de novo
```

A página 2 foi pedida quando o fim da primeira ainda nem aparecia. E a falha não apagou a lista: o botão surgiu no pé dela, e só a página 3 foi refeita.

## Do banco, com a rede por trás

O Room sabe fabricar um `PagingSource` a partir de uma consulta. Na versão 3, isso pede a biblioteca `room3-paging` e o conversor dela, declarado no DAO:

```kotlin PasseioDao.kt
import androidx.paging.PagingSource
import androidx.room3.*
import androidx.room3.paging.PagingSourceDaoReturnTypeConverter

@Entity(tableName = "passeios")
data class PasseioEntity(@PrimaryKey val id: Int, val cao: String)

@Dao
@DaoReturnTypeConverters(PagingSourceDaoReturnTypeConverter::class)
interface PasseioDao {
    @Query("SELECT * FROM passeios ORDER BY id DESC")
    fun paginas(): PagingSource<Int, PasseioEntity>
}

@Database(entities = [PasseioEntity::class], version = 1, exportSchema = false)
abstract class Banco : RoomDatabase() {
    abstract fun passeios(): PasseioDao
}
```

A lista passa a ler do **banco**, e um **`RemoteMediator`** é chamado quando as linhas acabam, para buscar mais no servidor e **gravar**:

**Quem fala com quem**

```fluxo
A pessoa rola
O Paging lê do Room
Acabaram as linhas: chama o RemoteMediator
Ele busca no servidor e grava no Room
O Room avisa, e a lista cresce
```

É o que se usa em aplicativo que [funciona sem internet](/conceitos/aplicativo-offline-primeiro-em-kotlin). O `RemoteMediator` ainda é marcado como **experimental**: exige `@OptIn(ExperimentalPagingApi::class)`.

## Número da página ou “depois deste”?

Se um passeio novo entra no topo enquanto a pessoa lê a página 1, tudo anda uma casa, e a página 2 começa com um item **repetido**. A saída é o servidor aceitar “vinte itens **depois do 4031**”, o *cursor*. A chave do `PagingSource` passa a ser esse código, e nada se repete.

Com chaves duplicadas na `LazyColumn`, o aplicativo **fecha**. Se o servidor só sabe de página numerada, tire as repetidas com cuidado, ou grave no banco, onde o `@Upsert` resolve.

## Precisa mesmo?

| Tamanho | Use |
| --- | --- |
| Até algumas centenas, no banco | `Flow<List<Passeio>>` e `LazyColumn` |
| Milhares no banco | Paging com Room |
| Lista sem fim no servidor | Paging, com ou sem banco |

> [!nao] PagingData dentro do estado
>
> Pôr o `PagingData` num campo do `TelaState` faz a lista recomeçar a cada mudança de qualquer outro campo. Deixe-o num `Flow` separado, como no exemplo.

> [!atencao] Pagine no servidor também
>
> Paging com um servidor que devolve os dez mil itens e deixa o aplicativo cortar não ganha nada: o caro já aconteceu. O pedido tem de levar o limite, e o banco do servidor também.

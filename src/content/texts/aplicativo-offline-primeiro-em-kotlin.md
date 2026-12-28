> [!definicao]
>
> **Offline primeiro** é um modo de projetar em que o banco **do aparelho** é a fonte da verdade para a tela. A rede fica por trás: traz novidades para o banco e leva o que a pessoa fez. Com sinal ou sem, a tela é a **mesma**, e abre na hora.

> [!analogia] A caderneta do vendedor
>
> O **vendedor viajante** não telefona ao depósito a cada pergunta do cliente. Ele abre a **caderneta**: preços de ontem, pedidos anotados. Fecha a venda ali, na estrada, e **anota**. À noite, no hotel com telefone, passa os pedidos do dia e copia os preços novos. O cliente foi atendido na hora, e a caderneta diz, na capa, “preços de terça”.

```animacao
caderneta-do-vendedor-kt
```

## Quem fala com quem

**A tela não conhece a rede**

```fluxo
A tela observa o banco
O repositório busca no servidor e grava no banco
O banco avisa a tela
```

Compare com o jeito comum: tela pede, espera a rede e mostra. Sem rede, girinho e erro. Aqui, a falta de rede só quer dizer que a novidade demora.

## Montar

Cada passeio guarda se ainda **falta enviar**:

```kotlin Banco.kt
import androidx.room3.*
import kotlinx.coroutines.flow.Flow

@Entity(tableName = "passeios")
data class PasseioEntity(
    @PrimaryKey val id: String,
    val cao: String,
    val minutos: Int,
    val pendente: Boolean = false,
)

@Dao
interface PasseioDao {
    @Query("SELECT * FROM passeios ORDER BY cao") fun todos(): Flow<List<PasseioEntity>>
    @Query("SELECT * FROM passeios WHERE pendente = 1") suspend fun pendentes(): List<PasseioEntity>
    @Upsert suspend fun salvar(passeio: PasseioEntity)
    @Upsert suspend fun salvar(passeios: List<PasseioEntity>)
}

@Database(entities = [PasseioEntity::class], version = 1, exportSchema = false)
abstract class Banco : RoomDatabase() { abstract fun passeios(): PasseioDao }
```

```kotlin PasseiosRepository.kt
import java.util.UUID

interface PasseiosApi {
    suspend fun baixar(): List<PasseioEntity>
    suspend fun enviar(passeio: PasseioEntity)
}

class PasseiosRepository(private val dao: PasseioDao, private val api: PasseiosApi) {

    val passeios = dao.todos()

    suspend fun marcar(cao: String, minutos: Int) {
        dao.salvar(PasseioEntity(UUID.randomUUID().toString(), cao, minutos, pendente = true))
    }

    suspend fun sincronizar() {
        dao.pendentes().forEach { passeio ->
            api.enviar(passeio)
            dao.salvar(passeio.copy(pendente = false))
        }
        dao.salvar(api.baixar())
    }
}
```

- `passeios` é só o banco. Não há `if` de internet em lugar nenhum.
- `marcar` grava e termina. Não espera ninguém.
- `sincronizar` primeiro **envia**, depois **baixa**. Na ordem inversa, a cópia velha do servidor passaria por cima do que a pessoa acabou de mudar.
- O código do passeio nasce **no aparelho**, com um [UUID](/conceitos/novas-tentativas-e-tempo-limite-em-kotlin). Esperar o servidor dar o número impediria de criar sem internet. E enviar duas vezes o mesmo não cria dois.

Se o aplicativo deixa **editar**, falta um cuidado: a pessoa pode mudar o passeio **enquanto** ele é enviado, e marcar “enviado” esconderia essa segunda mudança. Um número de versão na linha resolve, como em [sincronização e conflitos](/conceitos/sincronizacao-e-conflitos-em-kotlin).

## Um dia no túnel

```kotlin Dia.kt
import android.content.Context
import androidx.room3.Room
import androidx.sqlite.driver.AndroidSQLiteDriver
import androidx.test.core.app.ApplicationProvider
import java.io.IOException
import kotlinx.coroutines.*

class ServidorDeTeste : PasseiosApi {
    var temSinal = true
    private val dados = mutableMapOf("s1" to PasseioEntity("s1", "Bia", 45))

    override suspend fun baixar(): List<PasseioEntity> {
        if (!temSinal) throw IOException("sem sinal")
        return dados.values.toList()
    }
    override suspend fun enviar(passeio: PasseioEntity) {
        if (!temSinal) throw IOException("sem sinal")
        dados[passeio.id] = passeio.copy(pendente = false)
    }
}

fun main() = runBlocking {
    val context: Context = ApplicationProvider.getApplicationContext()
    val banco = Room.inMemoryDatabaseBuilder<Banco>(context).setDriver(AndroidSQLiteDriver()).build()
    val servidor = ServidorDeTeste()
    val repo = PasseiosRepository(banco.passeios(), servidor)
    suspend fun tentar() = try { repo.sincronizar() } catch (e: IOException) { println("(${e.message})") }

    val tela = launch {
        repo.passeios.collect { l ->
            println("tela: " + l.joinToString { "${it.cao} ${it.minutos}" + if (it.pendente) " (a enviar)" else "" })
        }
    }
    delay(200); println("com sinal"); tentar()
    delay(200); println("entrou no túnel"); servidor.temSinal = false
    repo.marcar("Rex", 30)
    delay(200); tentar()
    delay(200); println("saiu do túnel"); servidor.temSinal = true; tentar()
    delay(200); tela.cancel(); banco.close()
}
```

```text
tela: 
com sinal
tela: Bia 45
entrou no túnel
tela: Bia 45, Rex 30 (a enviar)
(sem sinal)
saiu do túnel
tela: Bia 45, Rex 30
tela: Bia 45, Rex 30
```

No túnel, o Rex apareceu na mesma hora, com um aviso de que falta enviar. Nada travou, nada se perdeu.

## Quando sincronizar

| Momento | Como |
| --- | --- |
| Ao abrir a tela | O ViewModel chama `sincronizar()` |
| Ao puxar a lista | O mesmo |
| Depois de a pessoa gravar | [WorkManager](/conceitos/workmanager-em-kotlin), que espera o sinal |
| De tempos em tempos | WorkManager periódico |
| Quando algo muda no servidor | [Push](/conceitos/notificacoes-push-com-firebase-em-kotlin), que manda sincronizar |

O WorkManager é o que faz a fila andar mesmo se a pessoa **fechou** o aplicativo dentro do túnel.

## Contar a verdade à pessoa

- **De quando são os dados.** “Atualizado às 14h10” evita decisão com informação velha.
- **O que falta enviar.** Um ícone de relógio no item já basta.
- **O que não deu.** Se o servidor recusar de vez, diga, e deixe corrigir. Não apague calado.

## O que não dá para fazer offline

Pagar, reservar o último horário, entrar na conta. São ações em que só o servidor sabe a resposta. Nelas, seja claro: “isto precisa de internet”, com o botão desligado. Pôr na fila e recusar duas horas depois é pior.

E pense no que baixar. Os passeios de hoje e da semana, sim. Os de cinco anos, só se pedirem.

> [!nao] Perguntar se há internet antes
>
> `if (temInternet) buscar() else lerDoBanco()` parece sensato, e falha: o aparelho diz que há rede num Wi-Fi de hotel que não deixa sair. E ainda cria dois caminhos para testar. Leia sempre do banco, **tente** a rede e trate a falha.

> [!atencao] Comece pela leitura
>
> Não precisa fazer tudo de uma vez. Só ler do banco e atualizar por trás já dá a sensação de aplicativo rápido, com um décimo do trabalho. A fila de envio vem depois, e só para as ações que a pessoa faz na rua. O que acontece quando dois aparelhos mudam o mesmo item está em [sincronização e conflitos](/conceitos/sincronizacao-e-conflitos-em-kotlin).

> [!definicao]
>
> Nem tudo o que **pode** ser compartilhado **deve** ser. O critério é simples: o que precisa ser **igual** nos dois aplicativos vai para o código comum. O que o usuário espera que seja **diferente** em cada aparelho fica em cada lado.

> [!analogia] Morar junto
>
> Duas amigas dividem o apartamento. **Um** sofá, uma geladeira, uma internet: comprar dois seria bobagem. Mas são **duas** escovas de dente, e ninguém discute. E há o caso do meio, a **panela de pressão**: dividem, até o dia em que uma vira vegetariana, e aí cada uma compra a sua, sem briga.

```animacao
sofa-e-escovas-kt
```

## A pergunta que decide

> Se isto mudar amanhã, tem de mudar nos dois ao mesmo tempo?

Se **sim**, é o sofá: um só. O preço do passeio, o limite de 180 minutos, o jeito de arredondar. Se **não**, é a escova: a posição do botão de voltar, o texto do pedido de permissão.

## Camada por camada

| Camada | Compartilhar? | Por quê |
| --- | --- | --- |
| Regras e validação | **Sim**, sempre | Diferença aqui é defeito |
| Modelos e formato do JSON | **Sim** | O servidor é um só |
| Rede, banco e sincronização | **Quase sempre** | Muito código, pouca diferença |
| Estado da tela | **Depende** | Ótimo se as telas têm o mesmo fluxo |
| Telas | **Depende** | Veja abaixo |
| Permissões, câmera, notificações, loja | **Não** | Cada sistema tem o seu jeito |

De cima para baixo, o ganho cai e o atrito sobe. Pare onde deixar de compensar.

## O estado da tela

É a parte que mais divide opiniões. A tela muda de cara, e a **sequência** costuma ser a mesma: carregando, lista, erro, tentar de novo. Ela pode morar no comum, sem saber de Compose nem de SwiftUI:

```kotlin commonMain/TelaDeHoje.kt
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow

sealed interface Estado {
    data object Carregando : Estado
    data class Lista(val linhas: List<String>, val podeEncerrar: Boolean) : Estado
    data class Erro(val podeTentarDeNovo: Boolean) : Estado
}

class TelaDeHoje(private val buscar: suspend () -> List<Pair<String, Int>>) {
    private val _estado = MutableStateFlow<Estado>(Estado.Carregando)
    val estado = _estado.asStateFlow()
    private var falhas = 0

    suspend fun abrir() {
        _estado.value = Estado.Carregando
        _estado.value = try {
            val passeios = buscar()
            falhas = 0
            Estado.Lista(passeios.map { (cao, min) -> "$cao, $min min" }, podeEncerrar = passeios.isEmpty())
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Estado.Erro(podeTentarDeNovo = ++falhas < 3)
        }
    }
}
```

```kotlin Teste.kt
import kotlinx.coroutines.runBlocking

fun main() = runBlocking {
    var rede = false
    val tela = TelaDeHoje { if (rede) listOf("Rex" to 40, "Bia" to 25) else error("sem rede") }

    tela.abrir()
    println(tela.estado.value)
    rede = true
    tela.abrir()
    println(tela.estado.value)
}
```

```text
Erro(podeTentarDeNovo=true)
Lista(linhas=[Rex, 40 min, Bia, 25 min], podeEncerrar=false)
```

Quando desistir, quando pode encerrar, o que mostrar no erro: isso é decisão do **produto**, e foi testado sem aparelho nenhum. Compose e SwiftUI só desenham.

O texto `"Rex, 40 min"` já está no limite. Se o aplicativo for traduzido, mande os **dados** (`"Rex"`, `40`) e deixe cada tela montar a frase.

## As telas

| O seu caso | Um bom começo |
| --- | --- |
| Aplicativo interno ou de cadastro, com muitas telas iguais | Compose nos dois |
| Aplicativo de loja, com capricho visual | Uma tela de teste em Compose no iPhone, antes de decidir |
| Cada um segue os costumes do seu sistema | Compose no Android e SwiftUI no iPhone, com a lógica comum |

Pese também o time. Duas pessoas que só sabem Kotlin vão mais longe com Compose nos dois. Um time que já tem especialistas em iPhone perde qualidade se eles forem deixados de fora.

## O custo que não aparece na conta

- **Um conserto passa a mexer em dois aplicativos.** O teste também dobra.
- **Alguém do iPhone precisa ler Kotlin**, ou vai esperar por quem lê a cada defeito.
- **As versões se prendem.** Mudou o comum, os dois aplicativos precisam acompanhar.
- **Depurar atravessa a fronteira.** No Xcode, seguir um erro até dentro do Kotlin dá mais trabalho.

São custos fixos. Compensam numa regra grande e que muda bastante. Não compensam para três funções.

## Quando separar de novo

A panela de pressão também se separa. Sinais de que uma parte comum deve virar duas:

- Aparecem `if` de plataforma no meio do código comum.
- A mesma função ganhou parâmetros que só um lado usa.
- Toda mudança de um lado pede desculpas ao outro.

Copie para os dois lados, tire do comum e siga. Isso não é fracasso: as duas coisas **deixaram** de ser a mesma.

> [!nao] Meta de porcentagem
>
> “Vamos compartilhar 90% do código” empurra para o comum o que devia ficar separado. Conte outra coisa: quantas vezes a mesma regra saiu **diferente** nos dois aplicativos neste ano. É esse número que o código comum derruba.

> [!atencao] A ordem que funciona
>
> Modelos e validação, depois rede, depois banco, depois estado da tela. Pare depois de cada passo, publique e veja se o time do iPhone está **confortável**. Se está usando porque quer, siga. Se está usando porque foi mandado, converse antes do próximo passo.

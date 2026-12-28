> [!definicao]
>
> Um **relatório de falhas** reúne o que aconteceu quando o aplicativo **caiu** no celular de alguém: a linha do código, o aparelho, a versão e os **últimos passos**. Uma biblioteca grava tudo no instante da queda e envia **na próxima vez** que a pessoa abrir.

> [!analogia] A caixa-preta do avião
>
> Durante o voo inteiro, a caixa grava em círculo: altitude, velocidade, os últimos trinta minutos de conversa. Ninguém ouve aquilo num voo normal. Depois de um acidente, os peritos a recolhem e sabem **o que veio antes**. Repare no que ela não grava: o nome dos passageiros, o que comeram. Só o que ajuda a entender a queda.

```animacao
caixa-preta-do-aviao-kt
```

## Como funciona por dentro

O Java deixa você ouvir a queda antes de o programa morrer. Uma caixa-preta completa cabe em poucas linhas:

```kotlin CaixaPreta.kt
import java.io.File

class CaixaPreta(private val arquivo: File, private val versao: String) {
    private val passos = ArrayDeque<String>()

    @Synchronized
    fun passo(texto: String) {
        if (passos.size == 3) passos.removeFirst() // só os últimos
        passos.addLast(texto)
    }

    fun ligar() {
        val anterior = Thread.getDefaultUncaughtExceptionHandler()
        Thread.setDefaultUncaughtExceptionHandler { thread, erro ->
            arquivo.writeText(
                buildString {
                    appendLine("versão $versao, thread ${thread.name}")
                    appendLine("${erro::class.simpleName}: ${erro.message}")
                    passos.forEach { appendLine("  passo: $it") }
                }
            )
            anterior?.uncaughtException(thread, erro) // deixa o sistema seguir
        }
    }

    /** Na abertura seguinte: há algo para enviar? */
    fun recolher(): String? = arquivo.takeIf { it.exists() }?.readText()?.also { arquivo.delete() }
}

fun main() {
    val arquivo = File.createTempFile("queda", ".txt").apply { delete() }

    val hoje = CaixaPreta(arquivo, "2.4.0").apply { ligar() }
    Thread({
        listOf("abriu a agenda", "tocou em Rex", "tocou em Marcar", "escolheu 9h").forEach(hoje::passo)
        error("horário sem passeador")
    }, "main").apply { start(); join() }

    println("--- na próxima abertura ---")
    print(CaixaPreta(arquivo, "2.4.0").recolher())
}
```

```text
--- na próxima abertura ---
versão 2.4.0, thread main
IllegalStateException: horário sem passeador
  passo: tocou em Rex
  passo: tocou em Marcar
  passo: escolheu 9h
```

Por que não enviar na hora? O processo está morrendo, e uma ida à internet não caberia. Gravar um arquivo pequeno cabe.

Duas partes da versão real não aparecem aqui: ela também pega quedas no código **nativo** e os [travamentos](/conceitos/anr-quando-o-aplicativo-trava-em-kotlin), que o sistema conta na abertura seguinte. Por isso, em produção, use uma pronta.

## Uma biblioteca, atrás de uma porta sua

As mais usadas no Android são o **Firebase Crashlytics**, do Google, e o **Sentry**, de código aberto. O aplicativo inteiro fala com uma interface **sua**:

```kotlin Relator.kt
import com.google.firebase.Firebase
import com.google.firebase.crashlytics.crashlytics
import com.google.firebase.crashlytics.recordException
import com.google.firebase.crashlytics.setCustomKeys

interface Relator {
    fun passo(texto: String)
    fun situacao(rede: String, passeioAtivo: Boolean)
    fun contornado(erro: Throwable, onde: String)
}

class RelatorCrashlytics : Relator {
    private val servico = Firebase.crashlytics

    override fun passo(texto: String) = servico.log(texto)

    override fun situacao(rede: String, passeioAtivo: Boolean) = servico.setCustomKeys {
        key("rede", rede)
        key("passeio_ativo", passeioAtivo)
    }

    override fun contornado(erro: Throwable, onde: String) = servico.recordException(erro) { key("onde", onde) }
}
```

Nos testes, o `Relator` é um [fake](/conceitos/fakes-ou-mocks-em-kotlin) que guarda uma lista. Se um dia trocar de serviço, muda **um** arquivo.

| Recurso do Crashlytics | Limite da documentação |
| --- | --- |
| Chaves (`key`) | 64, de até 1 KB cada |
| Passos (`log`) | 64 KB; os mais velhos saem |
| Erros contornados (`recordException`) | Só os 8 últimos até o envio |

## O que anotar

- **Passos**, com verbos: “abriu a agenda”, “tocou em Marcar”. Contam a história.
- **Chaves** que respondem “só acontece quando...?”: tipo de rede, passeio ativo, quantos cães.
- **O erro que você contornou.** O mapa falhou e você mostrou a lista no lugar. Ninguém reclama, e ninguém fica sabendo. É para isso o `contornado`.

Mensagem de erro **sem valor variável**: `passeio não encontrado`, com o número numa chave. Se ele for no texto, cada queda vira um problema diferente na lista.

E o que **não** anotar: nome, e-mail, telefone, endereço, o trajeto. O relatório vai para outra empresa. Para reconhecer a pessoa que ligou reclamando, use um código sem significado. E declare a coleta na [segurança dos dados](/conceitos/google-play-console-em-kotlin) da loja.

## Ler o que chega

O [R8](/conceitos/r8-e-reducao-do-aplicativo-em-kotlin) troca os nomes por letras. Sem o dicionário daquela versão, a pilha chega assim, e não diz nada:

```text
java.lang.IllegalStateException: horário sem passeador
    at b3.a.c(SourceFile:12)
```

O plugin do Crashlytics envia o `mapping.txt` a cada montagem da release. Guarde uma cópia também no [servidor](/conceitos/ci-cd-para-android): cada versão tem o seu, e o da 2.4.0 não serve para a 2.4.1.

## Que número olhar

**Pessoas sem quedas** (*crash-free users*) é a parte das pessoas que passou o período sem nenhuma. **Sessões sem quedas** conta usos. As duas contam histórias diferentes:

```kotlin SemQuedas.kt
data class Uso(val pessoa: String, val caiu: Boolean)

fun main() {
    // Ana abre 20 vezes e cai em 1. Beto abre 1 vez e cai. Mais 8 pessoas usam 2 vezes, sem cair.
    val usos = List(20) { Uso("Ana", caiu = it == 7) } + Uso("Beto", true) +
        (1..8).flatMap { n -> List(2) { Uso("pessoa $n", false) } }

    val pessoas = usos.groupBy { it.pessoa }
    val pessoasBem = pessoas.count { (_, seus) -> seus.none { it.caiu } }
    println("pessoas sem quedas: %d de %d, %.1f%%".format(pessoasBem, pessoas.size, 100.0 * pessoasBem / pessoas.size))
    println("sessões sem quedas: %.1f%%".format(100.0 * usos.count { !it.caiu } / usos.size))
}
```

```text
pessoas sem quedas: 8 de 10, 80,0%
sessões sem quedas: 94,6%
```

“94,6% das sessões” soa bem, e duas em cada dez pessoas viram o aplicativo fechar. O [Android vitals](/conceitos/android-vitals) faz uma terceira conta, por pessoa e por dia, e inclui só quem aceitou compartilhar dados. Não espere que os painéis batam. Acompanhe **um** e olhe a tendência.

## Por onde começar

**Segunda-feira de manhã**

```fluxo
Só a versão nova | Um problema que nasceu nela é seu e está fresco.
Ordene por pessoas | 300 pessoas com 1 queda pesam mais que 1 com 300.
Olhe o que há em comum | Um modelo? Uma versão do Android? Sem rede?
Escreva o teste que falha | Depois conserte, e publique aos poucos.
```

> [!nao] `catch` que cala
>
> `catch (e: Exception) {}` faz a queda sumir do painel, e o defeito continua. A pessoa vê uma tela que não responde. Se contornou, **registre**. Se não sabe o que fazer com o erro, deixe cair: ao menos você saberá.

> [!atencao] Provoque uma queda antes de precisar
>
> Uma tela escondida de testes, com um botão que lança um erro, prova o caminho inteiro. Caia, abra de novo e veja a queda chegar **com nomes legíveis**. Descobrir no dia do acidente que a caixa-preta estava desligada é tarde.

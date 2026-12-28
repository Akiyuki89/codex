> [!definicao]
>
> Quem [trabalha sem internet](/conceitos/aplicativo-offline-primeiro-em-kotlin) muda uma **cópia** dos dados. Se outro aparelho mudou a cópia dele também, há um **conflito** na hora de juntar. Sincronizar é levar e trazer mudanças, e, principalmente, ter uma **regra** para esse caso.

> [!analogia] A lista a quatro mãos
>
> Você e sua irmã copiaram a mesma **lista de compras**. No mercado, você riscou o leite. Em casa, ela trocou “2 pães” por “6”. À noite, comparam. Se vale a lista **de quem chegou por último**, uma das mudanças some. Se olham **item por item**, as duas ficam. E o item que você **arrancou** do papel? Ela ainda o tem, e acha que você esqueceu: por isso se **risca**, e não se arranca.

```animacao
lista-a-quatro-maos-kt
```

## O problema, num caso

O passeio do Rex estava com 30 minutos e sem nota. Sem sinal, a Ana, no celular, mudou para **60 minutos**. O Beto, no tablet, escreveu a nota **“puxa a guia”**. Os dois voltam a ter internet.

```kotlin Passeio.kt
data class Passeio(val minutos: Int, val nota: String, val versao: Int = 1)
```

## Regra 1: vence o último

```kotlin UltimoVence.kt
fun main() {
    var servidor = Passeio(30, "")
    val ana = servidor.copy(minutos = 60)
    val beto = servidor.copy(nota = "puxa a guia")

    servidor = ana
    servidor = beto
    println(servidor)
}
```

```text
Passeio(minutos=30, nota=puxa a guia, versao=1)
```

Os 60 minutos da Ana **sumiram**, e ninguém foi avisado. A regra se chama *last write wins*. Serve para o que tem pouca importância, ou um dono só: a cor do tema, a posição da lista.

## Regra 2: perceber

Cada gravação soma um à **versão**. Quem envia diz de qual versão partiu. O servidor recusa se já andou:

```kotlin Servidor.kt
sealed interface Resposta {
    data class Aceito(val novo: Passeio) : Resposta
    data class Conflito(val atual: Passeio) : Resposta
}

class Servidor(var atual: Passeio) {
    fun gravar(envio: Passeio): Resposta =
        if (envio.versao == atual.versao) {
            atual = envio.copy(versao = atual.versao + 1)
            Resposta.Aceito(atual)
        } else {
            Resposta.Conflito(atual)
        }
}
```

```kotlin Percebe.kt
fun main() {
    val base = Passeio(30, "")
    val servidor = Servidor(base)
    println("Ana:  " + servidor.gravar(base.copy(minutos = 60)))
    println("Beto: " + servidor.gravar(base.copy(nota = "puxa a guia")))
}
```

```text
Ana:  Aceito(novo=Passeio(minutos=60, nota=, versao=2))
Beto: Conflito(atual=Passeio(minutos=60, nota=, versao=2))
```

Nada se perdeu: o Beto **soube**, e recebeu o que há lá. Em HTTP, isso costuma ser o código **409** ou **412**. A ideia se chama controle **otimista**: em vez de trancar o registro, deixa-se todos trabalharem e confere-se no fim.

Agora falta decidir o que fazer com o conflito.

## Regra 3: juntar

Com **três** cópias dá para saber quem mudou o quê: a **base**, de onde os dois partiram, a **minha** e a **do servidor**. O campo que só um mudou fica com a mudança:

```kotlin Juntar.kt
fun <T> juntar(base: T, meu: T, deles: T): T = when {
    meu == deles -> meu
    meu == base -> deles
    deles == base -> meu
    else -> deles
}

fun juntar(base: Passeio, meu: Passeio, deles: Passeio) = Passeio(
    minutos = juntar(base.minutos, meu.minutos, deles.minutos),
    nota = juntar(base.nota, meu.nota, deles.nota),
    versao = deles.versao,
)

fun main() {
    val base = Passeio(30, "")
    val servidor = Servidor(base)
    servidor.gravar(base.copy(minutos = 60))

    val beto = base.copy(nota = "puxa a guia")
    val resposta = servidor.gravar(beto)
    if (resposta is Resposta.Conflito) {
        println(servidor.gravar(juntar(base, beto, resposta.atual)))
    }
}
```

```text
Aceito(novo=Passeio(minutos=60, nota=puxa a guia, versao=3))
```

Sessenta minutos **e** a nota. É a mesma ideia do *merge* do Git. Sobra o `else`: os dois mudaram o **mesmo** campo. Aí, ou o servidor vence, ou você mostra os dois e a pessoa escolhe. Para isso, o aparelho precisa guardar a **base**, e não só a versão mudada.

| Dado | Regra que costuma servir |
| --- | --- |
| Preferências | Vence o último |
| Ficha com vários campos | Juntar por campo |
| Texto longo | Mostrar os dois |
| Lista de itens | Juntar item a item, pelo código |
| Saldo, estoque, vaga | O **servidor** decide. Envie a ação, e não o resultado |

A última linha merece um exemplo. Enviar “o saldo é 80” de dois aparelhos perde uma compra. Enviar “gastei 20” dos dois dá o certo, em qualquer ordem.

## Apagar

A Ana apagou o passeio 31. O celular dela não o tem mais, então não tem o que enviar. Na próxima baixa, o servidor o manda de volta, e ele **ressuscita**.

A saída é não apagar: marque `apagado = true`, esconda da tela e envie a marca, chamada de *tombstone*, a lápide. Depois que o servidor confirmar, a linha pode sair do aparelho.

## Baixar só o que mudou

Com dez mil passeios, baixar tudo a cada vez é impossível. O servidor dá um **marcador** ao fim de cada resposta, e o aplicativo o devolve na próxima: `GET /mudancas?desde=8812`. Grave o marcador **na mesma transação** dos dados. Se gravar antes e o aplicativo fechar, aquelas mudanças nunca mais vêm.

> [!nao] Confiar no relógio do aparelho
>
> Decidir quem é o último pela hora do celular dá a vitória a quem está com o relógio **adiantado**. Há quem adiante de propósito, por causa de jogos. Use a versão ou a hora **do servidor**.

> [!atencao] Fuja do conflito primeiro
>
> O melhor conflito é o que não existe. Um registro novo por ação, em vez de editar o mesmo, quase nunca bate: cada passeio é uma linha, e o total é uma soma. Se dois mexem ao mesmo tempo no mesmo texto, como num documento a várias mãos, procure uma biblioteca pronta de CRDT. Não escreva a sua.

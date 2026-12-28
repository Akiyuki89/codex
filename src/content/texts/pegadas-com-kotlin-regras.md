> [!definicao]
>
> O **domínio** é o que existiria mesmo sem celular: quanto o cão andou, quanto custa, que desenho o caminho faz. Aqui são quatro arquivos. Nenhum abre banco, rede ou tela. Entram pontos, saem respostas.

> [!analogia] A altura no batente da porta
>
> A avó risca a altura da neta no batente da porta. A menina não para: fica na ponta do pé, pula, se abaixa. A avó espera. Se a cabeça **tremeu um tantinho**, não risca nada. Se a menina **pulou** e a mão foi parar lá em cima, também não. Só risca o que se manteve. No fim do ano, os riscos contam o crescimento, e não os pulos.

```animacao
risco-no-batente-kt
```

## O ponto

```kotlin dominio/src/main/kotlin/Ponto.kt
package br.com.passeador.dominio

/**
 * Um ponto do GPS. A posição vem em milionésimos de grau (cada um tem uns 11 cm),
 * a hora em milissegundos e a precisão em metros.
 */
data class Ponto(val quando: Long, val lat: Int, val lon: Int, val precisao: Int)

private const val METROS_POR_MILIONESIMO = 0.111_195_08

/** Diferença entre dois pontos num plano, em metros. Vale para distâncias curtas. */
internal fun Ponto.ate(outro: Ponto): Pair<Double, Double> {
    val norte = (outro.lat - lat) * METROS_POR_MILIONESIMO
    // StrictMath dá o mesmo resultado, bit a bit, no celular e no servidor
    val leste = (outro.lon - lon) * METROS_POR_MILIONESIMO * StrictMath.cos(StrictMath.toRadians(lat / 1e6))
    return leste to norte
}

fun centimetrosEntre(a: Ponto, b: Ponto): Long {
    val (leste, norte) = a.ate(b)
    return Math.round(StrictMath.sqrt(leste * leste + norte * norte) * 100)
}
```

O que olhar:

- **`lat` e `lon` são inteiros**, em milionésimos de grau. Um passo para o lado vale uns 11 centímetros, bem menos que o erro do GPS. Inteiro não arredonda diferente em cada aparelho.
- **`precisao`** é a margem que o próprio GPS informa. “Oito” quer dizer: devo estar a uns oito metros daqui.
- **A Terra vira um plano.** Entre dois pontos vizinhos, a curva não faz falta. O cosseno corrige os graus de longitude, que encolhem longe do equador.
- **`StrictMath`** promete o mesmo resultado, até o último bit, em qualquer máquina. O `Math` comum pode variar um pouco.

## O andamento

Aqui mora o filtro. Some 7.200 pontos crus e o passeio de sete quilômetros vira **vinte e seis**. O GPS treme mesmo com o cão parado, e de vez em quando salta trezentos metros para o lado. Tudo isso entra na soma.

```kotlin dominio/src/main/kotlin/Andamento.kt
package br.com.passeador.dominio

const val PRECISAO_MAXIMA = 30          // metros
const val PASSO_MINIMO = 500L           // centímetros: menos que isso é tremor do GPS
const val VELOCIDADE_MAXIMA = 800L      // centímetros por segundo, um cão correndo com folga
const val SALTOS_PARA_RECOMECAR = 5

/**
 * O resumo de tudo o que já aconteceu no passeio. Somar um ponto cria outro resumo,
 * sem olhar para trás: o ponto 7.000 custa o mesmo que o segundo.
 */
data class Andamento(
    val ancora: Ponto? = null,          // de onde a próxima distância é medida
    val visto: Long = 0,                // a última hora em que o cão estava na âncora
    val inicio: Long = 0,
    val centimetros: Long = 0,
    val recusados: Int = 0,
    val saltos: Int = 0,                // recusas seguidas por velocidade
) {
    val metros get() = (centimetros / 100).toInt()
    val segundos get() = (visto - inicio) / 1_000

    operator fun plus(p: Ponto): Andamento {
        val de = ancora
        return when {
            p.precisao > PRECISAO_MAXIMA -> copy(recusados = recusados + 1)
            de == null -> copy(ancora = p, visto = p.quando, inicio = p.quando)
            p.quando <= visto -> copy(recusados = recusados + 1)
            else -> andar(de, p)
        }
    }

    private fun andar(de: Ponto, p: Ponto): Andamento {
        val distancia = centimetrosEntre(de, p)
        val milissegundos = p.quando - visto
        return when {
            distancia < PASSO_MINIMO -> copy(visto = p.quando, saltos = 0)
            distancia * 1_000 <= VELOCIDADE_MAXIMA * milissegundos ->
                copy(ancora = p, visto = p.quando, centimetros = centimetros + distancia, saltos = 0)
            saltos + 1 < SALTOS_PARA_RECOMECAR -> copy(recusados = recusados + 1, saltos = saltos + 1)
            // insistiu no lugar novo: é verdade, mas ninguém andou o caminho entre os dois
            else -> copy(ancora = p, visto = p.quando, saltos = 0)
        }
    }
}

data class Conta(val metros: Int, val minutos: Int, val centavos: Int)

/** R$ 35 pela primeira meia hora, mais R$ 10 a cada quinze minutos começados. */
fun Andamento.conta(): Conta {
    if (ancora == null) return Conta(0, 0, 0) // nenhum ponto bom: não há passeio para cobrar
    val minutos = ((segundos + 59) / 60).toInt()
    val extra = (minutos - 30).coerceAtLeast(0)
    return Conta(metros, minutos, 3_500 + (extra + 14) / 15 * 1_000)
}
```

A **âncora** é o último lugar em que acreditamos. Cada ponto novo é comparado com ela:

```ramos
Chegou um ponto
> borrado | Margem acima de 30 metros: recusa
> atrasado ou repetido | A hora não avançou: recusa
> a menos de 5 metros | É tremor: a âncora fica, o relógio anda
> rápido demais | Mais de 8 metros por segundo: recusa, por enquanto
> passo de verdade | Soma a distância, e a âncora muda de lugar
```

O “por enquanto” salva um caso real. O GPS acabou de ligar, e o primeiro ponto saiu a meio quilômetro dali. A âncora ficou lá, e daí em diante tudo parece um salto. Se **cinco pontos seguidos** insistem no lugar novo, ele é verdade. A âncora muda, e o salto **não** é cobrado.

O operador **`plus`** permite escrever `andamento + ponto`. Como o resumo não olha para trás, uma lista inteira se soma com `pontos.fold(Andamento(), Andamento::plus)`. É essa linha que o servidor usa para conferir a conta.

O dinheiro é um `Int` de **centavos**, como sempre.

## O desenho

Uma rua reta com duzentos pontos é igual a uma rua reta com dois. O algoritmo de **Douglas-Peucker** descobre quais pontos fazem falta: liga o primeiro ao último, procura o mais distante dessa linha e, se ele se afasta mais que a tolerância, divide ali e repete.

```kotlin dominio/src/main/kotlin/Traco.kt
package br.com.passeador.dominio

/** Tira os pontos que não mudam o desenho em mais de [tolerancia] metros (Douglas-Peucker). */
fun simplificar(pontos: List<Ponto>, tolerancia: Double = 3.0): List<Ponto> {
    if (pontos.size < 3) return pontos.toList()
    val fica = BooleanArray(pontos.size)
    fica[0] = true
    fica[pontos.lastIndex] = true
    val trechos = ArrayDeque(listOf(0 to pontos.lastIndex)) // uma pilha, para não estourar a de chamadas
    while (trechos.isNotEmpty()) {
        val (a, b) = trechos.removeLast()
        var longe = tolerancia
        var qual = -1
        for (i in a + 1 until b) {
            val d = desvio(pontos[a], pontos[b], pontos[i])
            if (d > longe) { longe = d; qual = i }
        }
        if (qual < 0) continue
        fica[qual] = true
        trechos.addLast(a to qual)
        trechos.addLast(qual to b)
    }
    return pontos.filterIndexed { i, _ -> fica[i] }
}

/** Distância de [p] até o trecho entre [a] e [b], em metros. */
private fun desvio(a: Ponto, b: Ponto, p: Ponto): Double {
    val (bx, by) = a.ate(b)
    val (px, py) = a.ate(p)
    val tamanho = bx * bx + by * by
    val t = if (tamanho == 0.0) 0.0 else ((px * bx + py * by) / tamanho).coerceIn(0.0, 1.0)
    return StrictMath.hypot(px - t * bx, py - t * by)
}

/** O desenho do passeio que está acontecendo: o começo já simplificado e uma ponta crua. */
class TracoVivo(private val trecho: Int = 64) {
    private val firme = ArrayList<Ponto>()
    private val ponta = ArrayList<Ponto>()

    fun mais(p: Ponto) {
        ponta += p
        if (ponta.size < trecho) return
        val menos = simplificar(ponta)
        ponta.clear()
        ponta += menos.last()
        firme += menos.dropLast(1)
    }

    fun pontos(): List<Ponto> = firme + ponta
}
```

- **`simplificar`** usa uma pilha própria, e não uma função que chama a si mesma. Com um trajeto muito longo, a [recursão](/conceitos/recursao-e-tailrec-em-kotlin) poderia estourar a pilha.
- **`TracoVivo`** resolve o ao vivo. O começo do caminho não muda mais, então fica simplificado. Só a **ponta**, com menos de 64 pontos, é crua.

## Menos bytes

Um ponto se parece muito com o anterior: passou um segundo, andou um metro. Guardar só a **diferença** dá números pequenos, e número pequeno cabe em um byte:

```kotlin dominio/src/main/kotlin/Compacto.kt
package br.com.passeador.dominio

import java.io.ByteArrayOutputStream

/** Guarda só a diferença para o ponto anterior. Números pequenos ocupam um byte. */
fun List<Ponto>.compactar(): ByteArray {
    val saida = ByteArrayOutputStream(size * 6 + 16)
    var antes = Ponto(0, 0, 0, 0)
    for (p in this) {
        saida.numero(p.quando - antes.quando)
        saida.numero(p.lat.toLong() - antes.lat)
        saida.numero(p.lon.toLong() - antes.lon)
        saida.numero(p.precisao.toLong())
        antes = p
    }
    return saida.toByteArray()
}

/** O caminho de volta. Os bytes vêm da internet: qualquer estranheza vira [IllegalArgumentException]. */
fun ByteArray.descompactar(maximo: Int): List<Ponto> {
    val pontos = ArrayList<Ponto>()
    val leitor = Leitor(this)
    var antes = Ponto(0, 0, 0, 0)
    while (leitor.temMais()) {
        require(pontos.size < maximo) { "mais de $maximo pontos" }
        antes = Ponto(
            quando = antes.quando + leitor.numero(),
            lat = dentro(antes.lat + leitor.numero(), 90_000_000),
            lon = dentro(antes.lon + leitor.numero(), 180_000_000),
            precisao = dentro(leitor.numero(), 100_000),
        )
        pontos += antes
    }
    return pontos
}

private fun dentro(valor: Long, limite: Int): Int {
    require(valor in -limite.toLong()..limite.toLong()) { "valor fora da faixa: $valor" }
    return valor.toInt()
}

/** Sete bits por byte; o oitavo avisa que o número continua. O sinal vai no último bit. */
private fun ByteArrayOutputStream.numero(n: Long) {
    var resto = (n shl 1) xor (n shr 63)
    while (resto and 0x7F.inv() != 0L) {
        write((resto and 0x7F or 0x80).toInt())
        resto = resto ushr 7
    }
    write(resto.toInt())
}

private class Leitor(private val bytes: ByteArray) {
    private var aqui = 0
    fun temMais() = aqui < bytes.size

    fun numero(): Long {
        var junto = 0L
        var casa = 0
        while (true) {
            require(aqui < bytes.size && casa < 64) { "bytes cortados no meio" }
            val byte = bytes[aqui++].toLong()
            junto = junto or ((byte and 0x7F) shl casa)
            if (byte >= 0) return (junto ushr 1) xor -(junto and 1)
            casa += 7
        }
    }
}
```

- Cada byte leva **sete bits** do número. O oitavo avisa: “tem mais”.
- O **sinal** vai para o último bit. Sem isso, o −1 ocuparia dez bytes.
- **`descompactar` desconfia de tudo.** Os bytes vêm da internet. Cortados, enormes ou fora da faixa, viram um erro só, que o servidor sabe tratar.

## Os testes

```kotlin dominio/src/test/kotlin/AndamentoTest.kt
private fun p(segundo: Int, metrosAoNorte: Int, precisao: Int = 8) =
    Ponto(segundo * 1_000L, -23_550_000 + metrosAoNorte * 9, -46_633_000, precisao)

private fun somar(vararg pontos: Ponto) = pontos.fold(Andamento(), Andamento::plus)

@Test
fun `parado, o tremor do GPS não vira distância`() {
    val parado = (0..600).map { p(it, if (it % 2 == 0) 0 else 3) }
    val fim = somar(*parado.toTypedArray())
    assertEquals(0, fim.metros)
    assertEquals(600, fim.segundos)
}

@Test
fun `um salto impossível é recusado, e a volta não conta`() {
    assertEquals(20, somar(p(0, 0), p(10, 10), p(11, 900), p(20, 20)).metros)
}

@Test
fun `cinco pontos no lugar novo valem como recomeço, sem somar o salto`() {
    val novos = (0 until 6).map { p(11 + it, 900 + it * 6) }
    assertEquals(10 + 6, somar(p(0, 0), p(10, 10), *novos.toTypedArray()).metros)
}

@Test
fun `ponto borrado, repetido ou atrasado não muda a distância`() {
    val fim = somar(p(0, 0), p(10, 10), p(12, 40, precisao = 80), p(10, 10), p(5, 5), p(20, 20))
    assertEquals(20, fim.metros)
    assertEquals(3, fim.recusados)
}

@Test
fun `o preço muda no minuto certo`() {
    fun centavos(segundos: Int) = somar(p(0, 0), p(segundos, 0)).conta().centavos
    assertEquals(3_500, centavos(30 * 60))
    assertEquals(4_500, centavos(30 * 60 + 1))
    assertEquals(4_500, centavos(45 * 60))
    assertEquals(5_500, centavos(45 * 60 + 1))
}
```

O `p` cria um ponto dizendo o segundo e quantos metros ao norte. Com ele, cada teste vira uma frase curta sobre o passeio.

Para os bytes, o teste estraga a mensagem vinte mil vezes e só aceita dois finais: funcionar ou recusar com educação.

```kotlin dominio/src/test/kotlin/TracoECompactoTest.kt
fun `bytes estragados nunca passam calados nem derrubam o programa`() {
    val bons = passeio(50).compactar()
    val sorte = Random(1)
    repeat(20_000) {
        val ruins = bons.copyOf(sorte.nextInt(1, bons.size)) // cortada em qualquer lugar
        ruins[sorte.nextInt(ruins.size)] = sorte.nextInt().toByte() // e com um byte trocado
        try {
            ruins.descompactar(maximo = 50)
        } catch (_: IllegalArgumentException) {
            // recusado com educação: é o único erro aceito
        }
    }
    assertFailsWith<IllegalArgumentException> { bons.descompactar(maximo = 49) }
}
```

Os nove testes do módulo não ligam nada. São só funções.

> [!nao] Arredondar na tela e cobrar pelo cru
>
> A tela mostra “2,1 km”, o servidor soma 2.149 metros por outro caminho, e a família pergunta quem errou. Uma regra, um arquivo, dois lugares que o **usam**.

> [!atencao] Os limites são escolhas
>
> Cinco metros, trinta metros, oito metros por segundo. Servem para um cão a pé. No nosso passeio inventado, a distância ainda saiu 9% maior que a verdadeira. Antes de cobrar **por metro**, grave passeios reais, compare com um caminho medido e ajuste.

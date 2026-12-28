> [!definicao]
>
> Um **teste automatizado** é um programa que usa o seu código e confere o resultado. A **estratégia de testes** é decidir o que conferir em cada camada: a regra, os dados, a tela e o aplicativo inteiro. O teste bom é o **menor** que ainda pegaria o defeito.

> [!analogia] O ensaio do coral
>
> O maestro não junta sessenta pessoas para descobrir que **uma** desafina. Primeiro cada um canta sozinho, e o erro aparece em segundos. Depois ensaiam os **naipes**: só os tenores, para ver se combinam. Por último, uma ou duas vezes, o coral **inteiro**, com a orquestra. Se ele só fizesse o ensaio geral, ouviria algo errado e passaria a noite perguntando quem foi.

```animacao
ensaio-do-coral-kt
```

## Uma regra e uma beirada

O Passeador cobra R$ 35 pela primeira meia hora, mais R$ 10 a cada quinze minutos **começados**. A conta foi escrita assim, em centavos:

```kotlin Preco.kt
fun preco(minutos: Int): Int {
    require(minutos > 0) { "o passeio precisa ter duração" }
    val extra = (minutos - 30).coerceAtLeast(0)
    return 3_500 + extra / 15 * 1_000
}
```

Quem escreveu testou com uma hora e achou certo. Os testes contam o resto:

```kotlin PrecoTest.kt
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

class PrecoTest {
    @Test
    fun `uma hora custa 55 reais`() = assertEquals(5_500, preco(60))

    @Test
    fun `meia hora exata não paga extra`() = assertEquals(3_500, preco(30))

    @Test
    fun `um minuto a mais já paga o primeiro bloco`() = assertEquals(4_500, preco(31))

    @Test
    fun `passeio sem duração é recusado`() {
        assertFailsWith<IllegalArgumentException> { preco(0) }
    }
}
```

```text
PrecoTest
  ✔ uma hora custa 55 reais
  ✔ meia hora exata não paga extra
  ✘ um minuto a mais já paga o primeiro bloco
      expected:<4500> but was:<3500> (PrecoTest.kt:13)
  ✔ passeio sem duração é recusado
4 testes, 1 falha
```

Aos 31 minutos, `1 / 15` dá zero, e o passeador trabalha de graça. O conserto é arredondar para cima, `(extra + 14) / 15`. E note **onde** o defeito estava: na beirada, um minuto depois do limite. O caso do meio, uma hora, passava.

Para toda regra com limite, teste quatro pontos: o que é inválido, o limite, um antes e um depois.

## Uma pergunta por camada

| Camada | O que perguntar | Onde roda |
| --- | --- | --- |
| [Domínio](/conceitos/entidades-e-casos-de-uso-em-kotlin) | A conta está certa? O que é proibido é recusado? | Computador |
| [Dados](/conceitos/repositorios-e-fontes-de-dados-em-kotlin) | Sem rede, vem o que está guardado? O SQL traz as linhas certas? | Computador |
| [ViewModel](/conceitos/viewmodel-em-kotlin) | Cada ação leva ao estado certo? O erro vira aviso? | Computador |
| Tela | O botão aparece, reage e fica inativo quando deve? | Computador, com o [Robolectric](/conceitos/testes-com-robolectric-em-kotlin), ou aparelho |
| Aparência | Mudou algum pixel sem querer? | Computador, com [imagens](/conceitos/testes-de-imagem-da-tela-em-kotlin) |
| Aplicativo inteiro | Dá para entrar, marcar e pagar na versão final? | [Aparelho ou emulador](/conceitos/testes-em-varios-aparelhos-em-kotlin) |

Repare quantas linhas dizem “computador”. É o prêmio por ter [separado em camadas](/conceitos/por-que-separar-em-camadas-em-kotlin): uma regra em Kotlin puro não precisa de Android nenhum para ser conferida.

O Android dá nome aos dois lugares, em pastas:

```arvore
app/
└── src/
    ├── main/  # o aplicativo
    ├── test/  # testes locais, no computador
    └── androidTest/  # testes instrumentados, no aparelho
```

**Instrumentado** quer dizer que o teste é instalado no aparelho, ao lado do aplicativo, e o comanda de lá. É o mais fiel, e o mais caro: precisa montar, instalar e esperar.

## Muitos pequenos, poucos grandes

A imagem conhecida é a **pirâmide**: muitos testes pequenos embaixo, poucos grandes no topo. O motivo é o preço do defeito:

| | Teste pequeno | Teste do aplicativo inteiro |
| --- | --- | --- |
| Tempo | Milissegundos | Segundos ou minutos |
| Quando falha, aponta | A função | “Algo entre a tela e o banco” |
| Falha sem motivo | Quase nunca | Às vezes: animação, rede, aparelho lento |

O teste que falha **às vezes**, sem o código ter mudado, tem nome: *flaky*, instável. Ele é pior que nenhum, porque ensina o time a ignorar o vermelho.

Isso não elimina o topo. Os pequenos provam que cada peça funciona, e não que alguém as **ligou**. Ter dois ou três caminhos completos, os que pagam as contas, cobre isso.

```ramos
Onde eu testo isto?
> É conta ou decisão | Teste de unidade, sem Android
> É SQL, JSON ou arquivo | Teste com a peça de verdade, no computador
> É “tocou, apareceu” | Teste da tela sozinha
> É “do ícone até o recibo” | Teste do aplicativo inteiro, um ou dois
```

## O que deixar de fora

- **O trabalho dos outros.** Não confira se o Room grava ou se o `Button` recebe toque. Confira o **seu** SQL e a **sua** reação.
- **Código que só repassa.** Uma função de uma linha que chama outra não tem o que errar.
- **Activity e Service.** Se eles têm regra dentro, o problema é a regra estar ali. Tire-a e teste fora.

> [!nao] Perseguir 100% de cobertura
>
> A **cobertura** mede quais linhas os testes visitaram, e não o que eles **conferiram**. Um teste sem nenhum `assert` visita tudo e não prova nada. Use a cobertura para achar regra importante esquecida, e não como nota.

> [!atencao] O defeito volta como teste
>
> Chegou uma reclamação: “31 minutos cobrou meia hora”. Antes de consertar, escreva o teste que **falha** com 31. Ele prova que você entendeu, prova que consertou e fica de guarda para o defeito não voltar.

> [!definicao]
>
> **Compilar** é traduzir o texto que você escreveu para instruções que o processador executa. No Swift, quem faz isso é o **`swiftc`**, o compilador. Ele trabalha **antes** de o aplicativo ser instalado, uma vez só.

> [!analogia] A partitura e a gravação
>
> O compositor escreve a **partitura**. A banda ensaia, corrige as notas erradas e combina a melhor forma de tocar. No fim, sai a **gravação**. Quem compra o disco não precisa saber ler partitura nem conhecer a banda: aperta o botão e ouve. O seu código é a partitura. O ensaio é a compilação. O aplicativo na loja é a gravação.

```animacao
partitura-e-gravacao-sw
```

## O caminho inteiro

**De texto a programa**

```fluxo
main.swift, o texto que você escreveu
Análise: as palavras formam frases válidas?
Tipos: cada valor combina com o lugar onde foi posto?
SIL: uma linguagem só do Swift, onde ele confere e otimiza
LLVM: um tradutor usado por várias linguagens, que gera instruções do processador
Ligação: junta os pedaços e as bibliotecas em um arquivo só
```

Os erros que você vê no dia a dia aparecem nas três primeiras paradas depois do texto. Se passou delas, há programa.

## Fazendo na mão

O Xcode aperta esses botões por você. No terminal, dá para ver cada um:

```swift main.swift
let planta = "Manjericão"
print("Oi, \(planta)!")
```

```text
Oi, Manjericão!
```

```bash
swiftc main.swift -o horta
./horta
```

A primeira linha cria o arquivo `horta`. A segunda o executa. O `main.swift` já não é necessário: você poderia apagá-lo, e o programa continuaria funcionando.

Para um teste rápido, `swift main.swift` compila na memória e executa em seguida, sem deixar arquivo.

## Espiando a SIL

SIL quer dizer *Swift Intermediate Language*, linguagem intermediária do Swift. Ninguém escreve nela, mas olhar uma vez tira o mistério. Esta função multiplica os copos por 200 ml:

```swift soma.swift
func regar(_ copos: Int) -> Int {
    copos * 200
}
```

```bash
swiftc -emit-sil soma.swift
```

```text Trecho da saída, sem os comentários
sil hidden @$s4soma5regaryS2iF : $@convention(thin) (Int) -> Int {
bb0(%0 : $Int):
  %2 = integer_literal $Builtin.Int64, 200
  %3 = struct_extract %0, #Int._value
  %5 = builtin "smul_with_overflow_Int64"(%3, %2, %4)
  %7 = tuple_extract %5, 1
  cond_fail %7, "arithmetic overflow"
```

Olhe a última linha. Você só pediu uma multiplicação. O compilador acrescentou uma **conferência**: se o resultado não couber em um `Int`, o programa para, em vez de seguir com um número errado. É a segurança do Swift, escrita por ele.

## Dois jeitos de ensaiar

| | Desenvolvimento (*debug*) | Publicação (*release*) |
| --- | --- | --- |
| Opção do compilador | `-Onone` | `-O` |
| Quando | Enquanto você programa | Antes de ir para a loja |
| Tempo de compilação | Menor | Maior |
| Programa que sai | Mais lento, fácil de investigar | Mais rápido, com código rearrumado |

O Xcode troca de um para o outro sozinho: o botão de rodar usa o primeiro, e o de arquivar para a loja usa o segundo.

> [!nao] Não meça velocidade no modo de desenvolvimento
>
> O número sai pior do que o real, e às vezes por muito. Veja [medir em modo release](/conceitos/medir-em-aparelho-antigo-e-em-modo-release-em-swift).

## O que muda no iPhone

O começo é igual. No fim, o Xcode embrulha o programa com imagens, textos traduzidos e ícone em uma pasta com nome terminado em **`.app`**. Depois **assina** o pacote: uma marca digital que prova quem fez e que ninguém mexeu. Sem assinatura, o iPhone se recusa a abrir.

E a biblioteca do Swift, que tem o `print`, o `Array` e o resto? Desde o iOS 12.2, ela **já mora no sistema**. O aplicativo não a carrega junto, e fica menor.

> [!atencao] O arquivo pequeno engana
>
> No Linux, o `horta` deste artigo tem cerca de 19 KB, porque procura a biblioteca do Swift instalada na máquina. Leve só ele para outro computador, e ele não abre. Com a opção `-static-stdlib`, a biblioteca vai junto: aqui, o mesmo programa passou de **9 MB**. É a troca clássica entre arquivo pequeno e arquivo que funciona sozinho.

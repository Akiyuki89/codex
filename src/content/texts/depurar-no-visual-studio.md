> [!definicao]
>
> O **Visual Studio** traz um depurador com janelas: o código parado de um lado, as variáveis e a pilha do outro. É o mais usado em jogos para Windows, e o da maioria das equipes de Unreal. Os conceitos são os mesmos do [GDB](/conceitos/gdb-e-lldb-em-cpp), com o mouse no lugar dos comandos.

> [!analogia] O consultório com tudo à mão
>
> O médico do posto pergunta, apalpa e anota em um papel. No consultório equipado, o paciente deita, e ao redor há um monitor para o coração, outro para a pressão, a ficha antiga na tela e a radiografia no painel. A doença é a mesma. O que muda é **ver tudo ao mesmo tempo**, sem perguntar uma coisa por vez.

```animacao
consultorio-com-tudo-cpp
```

Este artigo segue a documentação da Microsoft. Os passos são para o seu computador com Windows, e por isso não há saída para mostrar.

## As teclas

| Tecla | O que faz |
| --- | --- |
| F9 | Põe ou tira uma parada na linha |
| F5 | Roda com o depurador, ou continua |
| F10 | Executa a linha, sem entrar nas funções |
| F11 | Entra na função |
| Shift+F11 | Sai da função atual |
| Ctrl+F10 | Roda até onde está o cursor |
| Ctrl+Shift+F5 | Recomeça |
| Shift+F5 | Encerra |

Antes, confira no alto da janela a configuração **Debug**. Em Release, o depurador abre, e mostra menos.

## As janelas

| Janela | Responde |
| --- | --- |
| Autos | O que há nas variáveis desta linha e da anterior? |
| Locals | E em todas desta função? |
| Watch | E nesta conta que eu escrevi? |
| Call Stack | Como cheguei aqui? Dois cliques voltam a quem chamou |
| Parallel Stacks | Onde está cada thread? |
| Memory | O que há nestes bytes? |
| Diagnostic Tools | Quanto de memória e processador até aqui? |

Na Watch valem truques. `inimigos[3].vida` funciona. `ponteiro,10` mostra dez itens a partir do ponteiro. `numero,x` mostra em hexadecimal. E `@err,hr` diz o último erro do Windows, por extenso.

## Três recursos que poupam horas

**Arrastar a seta amarela.** Ela marca a próxima linha. Puxe-a para cima e o trecho roda de novo. Passou do ponto? Volte, entre com F11 e olhe. Só não desfaz o que já aconteceu: quem já perdeu vida continua sem ela.

**Editar com o jogo aberto.** Com o **Hot Reload**, você muda uma função, aperta o botão da chama, e o jogo segue com o código novo. Ótimo para ajustar um pulo. Não serve para tudo: mudar os campos de uma classe costuma pedir reinício.

**Ver a função devolver.** Depois de um F10 sobre uma linha com chamada, a Autos mostra o que cada função **retornou**, mesmo sem variável para guardar.

## Ensinar os seus tipos

Um vetor de posição aparece como uma estrutura para abrir e abrir. Com um arquivo **Natvis**, aparece como você quiser:

```cpp tipos.h
struct Vetor { float x, y; };
struct Inimigo { const char* nome; Vetor pos; int vida, vidaMaxima; };
```

```xml faisca.natvis
<?xml version="1.0" encoding="utf-8"?>
<AutoVisualizer xmlns="http://schemas.microsoft.com/vstudio/debugger/natvis/2010">
  <Type Name="Vetor">
    <DisplayString>({x}, {y})</DisplayString>
  </Type>
  <Type Name="Inimigo">
    <DisplayString Condition="vida == 0">{nome,sb} morto</DisplayString>
    <DisplayString>{nome,sb} em {pos}, {vida}/{vidaMaxima}</DisplayString>
  </Type>
</AutoVisualizer>
```

Acrescente o arquivo ao projeto, e a lista de inimigos passa a dizer "aspirador em (120, 48), 30/50". O `sb` mostra o texto sem aspas. Bibliotecas como a nlohmann/json e a própria Unreal já trazem os seus.

## Números que são recados

Na versão Debug, a biblioteca da Microsoft **pinta** a memória, para o erro ficar visível:

| Valor | Quer dizer |
| --- | --- |
| `0xCCCCCCCC` | Variável local sem valor inicial |
| `0xCDCDCDCD` | Memória do `new` que ninguém preencheu |
| `0xDDDDDDDD` | Memória já devolvida com `delete` |
| `0xFDFDFDFD` | A cerca em volta de um bloco: alguém passou do limite |
| `0x00000000` | Ponteiro nulo |

Viu um ponteiro valendo `0xDDDDDDDD`? Não procure quem o usou agora. Procure quem o **apagou** antes.

## Parar quando o erro nasce

Em *Debug > Windows > Exception Settings*, marque **C++ Exceptions**. O programa para no `throw`, com a pilha inteira, em vez de parar no `catch`, lá longe, onde já não há pista.

Para parar por código, escreva `__debugbreak();`. É útil dentro do seu [assert](/conceitos/asserts-e-static-assert-em-cpp): a parada acontece na linha do problema.

## Fora do Windows

Ele depura também programas no Linux, por WSL ou por rede, e consoles, com a extensão do fabricante. Quem está no Linux ou no macOS tem caminhos parecidos no VS Code, no CLion e no Xcode.

> [!atencao] Passo a passo desde o começo
>
> Apertar F10 duzentas vezes até chegar perto do erro cansa e, no fim, você passa direto. Pense primeiro: "onde o valor já está errado?". Ponha **uma** parada ali, olhe a pilha e recue. Um depurador responde perguntas; quem as faz é você.

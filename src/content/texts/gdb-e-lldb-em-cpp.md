> [!definicao]
>
> Um **depurador** é um programa que roda o seu programa **sob controle**: para em uma linha, mostra o valor de cada variável, avança um passo e diz quem chamou quem. **GDB** é o do projeto GNU; **LLDB**, o do projeto LLVM, usado pela Apple.

> [!analogia] O mágico em câmera lenta
>
> No palco, a moeda some da mão do mágico. Ninguém viu como. Você grava e passa em **câmera lenta**: pausa, avança um quadro, aproxima. Ali está: a moeda escorregou para a manga no instante em que ele estalou os dedos da **outra** mão. O truque era o mesmo. Só faltava poder parar.

```animacao
magico-em-camera-lenta-cpp
```

## Um defeito para caçar

O Faísca tem 100 de vida e leva três golpes de 20. Devia sobrar 40:

```cpp golpes.cpp
#include <cstdio>
#include <vector>

struct Robo { int vida = 100; int escudo = 0; };

void levarDano(Robo& r, int dano) {
  int resto = dano - r.escudo;
  r.vida -= resto;
  r.escudo -= dano;
}

int main() {
  Robo faisca;
  const std::vector<int> golpes{20, 20, 20};
  for (int g : golpes) levarDano(faisca, g);
  std::printf("vida: %d\n", faisca.vida);
}
```

```bash
g++ -std=c++23 -g -O0 golpes.cpp -o golpes && ./golpes
```

```text saída
vida: -20
```

Menos 20! O `-g` põe no programa o nome das linhas e das variáveis. O `-O0` desliga a otimização, que embaralha a ordem do código.

## A conversa com o GDB

Você abre com `gdb ./golpes` e digita um comando por vez. Aqui os mesmos comandos vão em um arquivo, para mostrar a resposta inteira:

```text comandos.gdb
break levarDano
run
print dano
print r
finish
print faisca
continue
next
next
next
print resto
print r
```

```bash
gdb -q -batch -x comandos.gdb ./golpes
```

```text saída
Breakpoint 1 at 0x1278: file golpes.cpp, line 7.
Breakpoint 1, levarDano (r=..., dano=20) at golpes.cpp:7
7	  int resto = dano - r.escudo;
$1 = 20
$2 = (Robo &) @0x…: {vida = 100, escudo = 0}
main () at golpes.cpp:15
15	  for (int g : golpes) levarDano(faisca, g);
$3 = {vida = 80, escudo = -20}
Breakpoint 1, levarDano (r=..., dano=20) at golpes.cpp:7
7	  int resto = dano - r.escudo;
8	  r.vida -= resto;
9	  r.escudo -= dano;
10	}
$4 = 40
$5 = (Robo &) @0x…: {vida = 40, escudo = -40}
```

Leia com calma. No primeiro golpe, tudo certo: dano 20, vida 100, escudo 0. Depois do `finish`, que espera a função terminar, `faisca` tem vida 80 e escudo **−20**. Aí está o erro, antes mesmo do segundo golpe. Um escudo negativo faz o dano seguinte ser 40, e o outro, mais ainda.

O `next` só confirmou. O conserto é não deixar o escudo passar de zero, em `levarDano`.

## Os comandos do dia a dia

| GDB | LLDB | O que faz |
| --- | --- | --- |
| `break golpes.cpp:7` | `b golpes.cpp:7` | Parar nesta linha |
| `run` | `run` | Começar |
| `next` | `next` | Uma linha, sem entrar nas funções |
| `step` | `step` | Uma linha, entrando |
| `finish` | `finish` | Rodar até esta função acabar |
| `continue` | `continue` | Seguir até a próxima parada |
| `print x` | `print x` ou `v x` | Mostrar um valor |
| `bt` | `bt` | Quem chamou quem |
| `frame 2` | `frame select 2` | Olhar de dentro de outra função da pilha |
| `info locals` | `frame variable` | Todas as variáveis locais |
| `watch x` | `watchpoint set variable x` | Parar quando `x` mudar |
| `quit` | `quit` | Sair |

Quase todos aceitam a primeira letra: `b`, `r`, `n`, `s`, `c`, `p`. Apertar Enter vazio repete o último, o que ajuda com o `next`.

O GDB tem uma tela dividida, com o código em cima: digite `tui enable`, ou abra com `gdb -tui`. O LLDB tem a dele, com `gui`. Só o GDB foi executado neste artigo; a coluna do LLDB vem da documentação.

## Um programa que já está rodando

O jogo travou, sem cair, e você não o abriu pelo depurador. Entre nele:

```bash
gdb -p $(pidof faisca)       # ou: lldb -n faisca
```

Ele congela no ponto em que está. Peça `thread apply all bt`, que mostra a pilha de **todas** as threads. Um travamento costuma ser duas threads paradas, cada uma esperando a outra. Alguns Linux só deixam fazer isso como administrador.

E um que **já caiu** também pode ser aberto, pelo arquivo que ele deixou: veja [Relatórios de falha](/conceitos/relatorios-de-falha-crash-dumps).

## No editor

No VS Code, a extensão de C/C++ aciona o GDB ou o LLDB. Clicar à esquerda da linha cria a parada; F5 roda, F10 é o `next`, F11 é o `step`. Os nomes mudam, a ideia é esta. Mesmo usando os botões, vale saber os comandos: o servidor e o aparelho remoto só têm o terminal.

## Mexer com o programa parado

`print faisca.vida = 100` **muda** o valor. `call levarDano(faisca, 5)` chama uma função sua. Serve para testar uma ideia ("e se a vida fosse 1?") sem recompilar.

> [!atencao] Depurar a versão otimizada
>
> Com `-O2`, a execução pula para a frente e para trás, e variáveis aparecem como `<optimized out>`. Não é defeito: o compilador reorganizou tudo. Depure com `-O0`, ou com `-Og`, que otimiza pouco. Se o erro **só** aparece com `-O2`, leia [Caçar um erro que some](/conceitos/cacar-um-erro-que-some-quando-se-olha).

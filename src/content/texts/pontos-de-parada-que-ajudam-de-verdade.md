> [!definicao]
>
> Um **ponto de parada** (*breakpoint*) diz ao depurador onde interromper o programa. Os comuns param **sempre** que a linha é executada. Os que ajudam de verdade têm uma **condição**, vigiam um **dado** ou só **anotam** e deixam seguir.

> [!analogia] O despertador de dia útil
>
> Um despertador que toca **todo dia** às seis acorda você também no domingo. Na terceira semana, você o desliga sem olhar. O bom toca às seis, **de segunda a sexta**, e pula feriado. Quando ele toca, é porque importa.

```animacao
despertador-de-dia-util-cpp
```

## Um bando de inimigos

Mil inimigos, e um deles termina com vida negativa. Qual, e quando?

```cpp bando.cpp
#include <cstdio>
#include <vector>

struct Inimigo { int id; int vida; };

void bater(Inimigo& i, int dano) {
  i.vida -= dano;
}

void curarTodos(std::vector<Inimigo>& g) {
  for (auto& i : g) i.vida += i.id % 7;
}

int main() {
  std::vector<Inimigo> grupo;
  for (int k = 0; k < 1000; ++k) grupo.push_back({k, 50});
  for (int volta = 0; volta < 10; ++volta) {
    for (auto& i : grupo) bater(i, i.id == 638 ? 9 : 4);
    curarTodos(grupo);
  }
  int negativos = 0;
  for (auto& i : grupo) negativos += i.vida < 0;
  std::printf("com vida negativa: %d\n", negativos);
}
```

```bash
g++ -std=c++23 -g -O0 bando.cpp -o bando && ./bando
```

```text saída
com vida negativa: 1
```

Uma parada comum em `bater` dispararia dez mil vezes.

## Com condição

"Pare em `bater`, mas só se a vida for ficar negativa":

```text comandos.gdb
break bater if i.vida - dano < 0
run
print i
print dano
```

```bash
gdb -q -batch -x comandos.gdb ./bando
```

```text saída
Breakpoint 1 at 0x1298: file bando.cpp, line 7.
Breakpoint 1, bater (i=..., dano=9) at bando.cpp:7
7	  i.vida -= dano;
$1 = (Inimigo &) @0x…: {id = 638, vida = 2}
$2 = 9
```

Uma parada só, no culpado: o inimigo 638, que leva 9 em vez de 4. No Visual Studio e no VS Code, clique com o botão direito na bolinha vermelha e escolha a condição.

## Quem mudou este valor?

Às vezes você sabe **qual** variável ficou errada, e não sabe **quem** mexeu. Um **watchpoint** vigia o lugar na memória e para em qualquer mudança, venha de onde vier:

```text vigiar.gdb
break curarTodos
run
set $alvo = &g[638].vida
delete 1
watch *$alvo
continue
continue
bt 1
```

```text saída
Breakpoint 1 at 0x12be: file bando.cpp, line 10.
Breakpoint 1, curarTodos (g=std::vector of length 1000, capacity 1024 = {...}) at bando.cpp:10
10	void curarTodos(std::vector<Inimigo>& g) {
Hardware watchpoint 2: *$alvo
Hardware watchpoint 2: *$alvo
Old value = 41
New value = 42
curarTodos (g=std::vector of length 1000, capacity 1024 = {...}) at bando.cpp:11
11	  for (auto& i : g) i.vida += i.id % 7;
Hardware watchpoint 2: *$alvo
Old value = 42
New value = 33
bater (i=..., dano=9) at bando.cpp:8
8	}
#0  bater (i=..., dano=9) at bando.cpp:8
```

Ele mostra o valor antigo, o novo e a linha logo depois da mudança. Primeiro foi a cura; depois, a pancada. Em memória estragada por um ponteiro perdido, é a ferramenta que acha o culpado em um minuto.

O processador ajuda nesse serviço, e por isso é rápido. Em troca, há poucos lugares vigiados ao mesmo tempo: quatro, nos processadores x86. No Visual Studio o nome é **data breakpoint**, e se cria na janela *Breakpoints*.

## Anotar sem parar

Parar o jogo muda o jogo: o tempo passa, a rede cai, o som falha. Um ponto que **só escreve** resolve:

```text anotar.gdb
dprintf bando.cpp:7,"inimigo %d leva %d, tinha %d\n", i.id, dano, i.vida
condition 1 i.id == 638
run
```

```text saída
inimigo 638 leva 9, tinha 50
inimigo 638 leva 9, tinha 42
inimigo 638 leva 9, tinha 34
inimigo 638 leva 9, tinha 26
inimigo 638 leva 9, tinha 18
inimigo 638 leva 9, tinha 10
inimigo 638 leva 9, tinha 2
inimigo 638 leva 9, tinha -6
inimigo 638 leva 9, tinha -14
inimigo 638 leva 9, tinha -22
com vida negativa: 1
```

É um `printf` posto sem recompilar. No VS Code se chama *logpoint*; no Visual Studio, *tracepoint*.

## Outras paradas úteis

| Preciso parar | GDB | Visual Studio |
| --- | --- | --- |
| Na centésima vez | `ignore 1 99` | *Hit Count* |
| Uma vez só | `tbreak` | *Remove breakpoint once hit* |
| Quando lançarem exceção | `catch throw` | *Exception Settings* |
| Só em uma thread | `break bater thread 3` | Filtro por thread |
| Ao carregar uma biblioteca | `catch load` | |
| Só depois que outra parar | Um `commands` que a ativa | *Dependent breakpoint* |

O `ignore` tem um uso esperto. O programa cai em uma linha executada dez mil vezes. Ponha a parada, mande ignorar um número enorme, rode até cair e peça `info breakpoints`: ele diz **quantas** vezes passou por ali. Rode de novo ignorando uma a menos, e você para exatamente antes da queda.

## Condição cara

A condição comum é avaliada pelo depurador: o programa **para**, ele confere e solta. Em uma linha que roda milhões de vezes, o jogo fica inutilizável. Nesse caso, ponha a condição no código, por uns minutos:

```cpp
if (i.id == 638) __debugbreak();     // MSVC; no GCC e no Clang: __builtin_trap() ou raise(SIGTRAP)
```

O C++26 traz `std::breakpoint()`, no cabeçalho `<debugging>`, para não depender do compilador.

> [!atencao] A parada no desenho
>
> Com o jogo em tela cheia, parar no meio de um quadro pode deixar você sem ver o depurador, com o mouse preso. Depure em **janela**, de preferência com dois monitores. E conte com isto: ao continuar, o jogo acha que passaram trinta segundos. Limite o `dt`.

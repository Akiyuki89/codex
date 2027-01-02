> [!definicao]
>
> Um **crash dump** é um arquivo criado quando o programa cai. Ele guarda onde cada thread estava, o valor dos registradores e um pedaço da memória. Aberto no depurador, mostra a cena **parada** naquele instante, mesmo que a queda tenha sido em outro continente.

> [!analogia] A caixa-preta do avião
>
> Ninguém sobe no avião acidentado para perguntar o que houve. Há uma **caixa-preta**: uma peça separada e resistente que gravava tudo. Ela não evita a queda. Permite **entender** e impedir a próxima. E quem a lê precisa do manual daquele modelo de avião, não de outro.

```animacao
caixa-preta-cpp
```

## Uma queda de verdade

O aspirador some da fase, e alguém ainda guarda o endereço dele:

```cpp queda.cpp
#include <cstdio>
#include <vector>

struct Aspirador { int id; int forca; };

int forcaDoAlvo(const Aspirador* alvo) {
  return alvo->forca;
}

void atualizar(const std::vector<Aspirador>& todos, int procurado) {
  const Aspirador* alvo = nullptr;
  for (auto& a : todos) if (a.id == procurado) alvo = &a;
  std::printf("dano: %d\n", forcaDoAlvo(alvo));
}

int main() {
  std::vector<Aspirador> todos{{1, 10}, {2, 15}};
  atualizar(todos, 2);
  atualizar(todos, 7);                              // este já saiu da fase
}
```

No Linux, o sistema grava o dump sozinho, desde que o limite de tamanho permita:

```bash
g++ -std=c++23 -g -O0 queda.cpp -o queda
ulimit -c unlimited
./queda; echo "código de saída: $?"
mv core* queda.core
```

```text saída
código de saída: 139
```

O código 139 é 128 + 11, e 11 é o sinal `SIGSEGV`: tocou em memória que não é dele. Agora abra o arquivo, com o programa **já morto**:

```bash
gdb -batch -ex bt -ex 'frame 1' -ex 'info locals' -ex 'print todos' ./queda queda.core
```

```text saída
Program terminated with signal SIGSEGV, Segmentation fault.
#0  0x… in forcaDoAlvo (alvo=0x0) at queda.cpp:7
7	  return alvo->forca;
#0  0x… in forcaDoAlvo (alvo=0x0) at queda.cpp:7
#1  0x… in atualizar (todos=std::vector of length 2, capacity 2 = {...}, procurado=7) at queda.cpp:13
#2  0x… in main () at queda.cpp:19
#1  0x… in atualizar (todos=std::vector of length 2, capacity 2 = {...}, procurado=7) at queda.cpp:13
13	  std::printf("dano: %d\n", forcaDoAlvo(alvo));
alvo = 0x0
$1 = std::vector of length 2, capacity 2 = {{id = 1, forca = 10}, {id = 2, forca = 15}}
```

Está tudo ali. `alvo` é nulo, `procurado` é 7, e a lista tem só os aspiradores 1 e 2. Ninguém precisou repetir a partida.

O nome e o lugar do core mudam entre distribuições. Nas que usam o systemd, `coredumpctl gdb` abre o último.

## No Windows: minidump

Lá o arquivo se chama **minidump**, com final `.dmp`. Abre com dois cliques no Visual Studio ou no WinDbg, desde que o `.pdb` da mesma montagem esteja à mão. A função é `MiniDumpWriteDump`, e o esqueleto, pela documentação da Microsoft, é este. Ele não foi compilado aqui:

```cpp
LONG WINAPI aoCair(EXCEPTION_POINTERS* info) {
  HANDLE arquivo = CreateFileW(L"queda.dmp", GENERIC_WRITE, 0, nullptr, CREATE_ALWAYS, FILE_ATTRIBUTE_NORMAL, nullptr);
  MINIDUMP_EXCEPTION_INFORMATION e{GetCurrentThreadId(), info, FALSE};
  MiniDumpWriteDump(GetCurrentProcess(), GetCurrentProcessId(), arquivo, MiniDumpNormal, &e, nullptr, nullptr);
  CloseHandle(arquivo);
  return EXCEPTION_EXECUTE_HANDLER;
}
// no começo do main: SetUnhandledExceptionFilter(aoCair);
```

## Por que não escrever o seu

Aquele código roda **dentro do processo que acabou de cair**. A memória pode estar estragada, e a própria função que grava pode cair junto. As ferramentas sérias deixam um **segundo programa** vigiando. Quando o jogo cai, é ele que tira a foto:

| Ferramenta | O que faz |
| --- | --- |
| **Crashpad** | O vigia feito pelo projeto Chromium, para Windows, macOS e Linux, entre outros |
| **Sentry**, **Backtrace**, **BugSplat** | Recebem os dumps, juntam os iguais e mostram um painel |
| *Crash Reporter* da Unreal | Já vem na engine |
| Ferramentas dos consoles | Cada fabricante tem as suas |

O **agrupamento** é a parte que mais ajuda. Mil quedas não são mil defeitos. Costumam ser cinco, e um deles responde por metade.

## O que mandar junto

**Um relatório útil**

```fluxo
O dump | Pequeno: a pilha das threads já resolve a maioria
A versão exata | Sem ela, não há símbolos que sirvam
As últimas linhas do log | O que estava acontecendo
Sistema, placa de vídeo e driver | Uma queda pode ser só de um driver
Fase e tempo de jogo | Três minutos ou seis horas?
```

Um dump **completo** leva a memória inteira, com gigabytes e, às vezes, dados da pessoa. Prefira o pequeno.

## Pedir licença

A memória pode conter nome da conta, caminhos de pastas e mensagens de chat. Mostre uma janela clara: o que será enviado, para quem e um botão para **não** enviar. No Brasil, isso entra na [LGPD](/conceitos/dados-dos-jogadores-e-lgpd).

E trate bem quem caiu: salve antes do perigo, abra de novo no último ponto e diga "encontramos um problema", não `0xC0000005`.

## Uma taxa para acompanhar

O número que as equipes seguem é a porcentagem de partidas **sem queda**. Olhe por versão. Se caiu de 99,8 para 99,1 depois de uma atualização, há algo novo para achar, mesmo que ninguém tenha reclamado.

> [!atencao] O dump sem planta
>
> O relatório chega, abre no depurador, e a pilha é uma lista de números. Ninguém guardou os símbolos daquela versão, e recompilar dá endereços diferentes. Guarde os [símbolos](/conceitos/simbolos-de-depuracao-e-versoes) **no mesmo passo** que cria o pacote, e teste o caminho inteiro com uma queda provocada, antes do lançamento.

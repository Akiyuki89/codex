> [!definicao]
>
> **Isolamento** é dar a cada programa em execução, o **processo**, um espaço só dele. O processo não recebe um aviso de “proibido olhar o vizinho”. Ele nem tem como apontar para o vizinho. O sistema e o processador cuidam disso a cada acesso à memória.

> [!analogia] Os aquários da loja
>
> Na loja de peixes, cada peixe briguento mora no seu **aquário**. Não adianta pôr dois juntos e pedir calma. Cada aquário tem a sua água, a sua pedra, o seu canto direito. “O canto direito” existe em todos, e em cada um é um lugar diferente. Se um peixe adoece, troca-se a água **daquele** aquário. Os outros nem ficam sabendo.

```animacao
aquarios-separados-cy
```

## O mesmo endereço, dois lugares

Este programa em C se divide em dois processos. O filho muda a nota para zero. O pai olha a sua:

```c iso.c
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <sys/wait.h>

int main(void) {
  int nota = 10;
  if (fork() == 0) { nota = 0; printf("filho: endereço %p, nota %d\n", (void *)&nota, nota); exit(0); }
  wait(NULL);
  printf("pai:   endereço %p, nota %d\n", (void *)&nota, nota);
}
```

```text
filho: endereço 0x7ffe45321d64, nota 0
pai:   endereço 0x7ffe45321d64, nota 10
```

O endereço é **igual**, e o valor é diferente. O endereço que o programa vê é inventado: chama-se **memória virtual**. O sistema tem uma tabela por processo que traduz o endereço inventado para o lugar real.

## Três proteções que você já usa

| Proteção | O que faz | O que evita |
| --- | --- | --- |
| Memória virtual | Dá um mundo a cada processo | Ler a senha aberta em outro programa |
| **ASLR** | Sorteia onde cada parte fica, a cada execução | Contar com um endereço decorado |
| **NX**, ou **DEP** | Marca a memória de dados como “não executável” | Tratar um texto recebido como programa |

O sorteio dá para ver. Pedimos ao Linux o endereço da pilha, uma parte da memória do processo, em duas execuções seguidas:

```bash
grep stack /proc/self/maps
grep stack /proc/self/maps
cat /proc/sys/kernel/randomize_va_space
```

```text
7fffedaf6000-7fffedb17000 rw-p 00000000 00:00 0      [stack]
7ffddccac000-7ffddcccd000 rw-p 00000000 00:00 0      [stack]
2
```

Os endereços mudaram. O `2` diz que o ASLR está ligado por completo. Repare também no `rw-p`: dá para ler (`r`) e escrever (`w`), e não há `x`, de executar. É o NX.

## Um aquário menor: sandbox

Isolar a memória não basta. O processo ainda pode abrir os arquivos do dono e usar a rede. Uma **sandbox** (caixa de areia) tira também isso, deixando só o que aquele programa precisa.

- **Navegador:** cada site roda em um processo fechado. Uma página ruim fica presa ali.
- **Celular:** cada aplicativo tem a sua pasta e pede licença para a câmera.
- **Contêiner:** no Linux, os [namespaces](/conceitos/namespaces-do-linux) escolhem o que ele enxerga, e os [cgroups](/conceitos/cgroups), quanto ele gasta.

## Sinais de que o isolamento está fraco

- Um serviço que roda como administrador sem motivo.
- Dois sistemas diferentes usando **a mesma conta**. Um lê os arquivos do outro.
- `randomize_va_space` em `0`. Alguém desligou o sorteio, talvez para um teste antigo.
- Programa que o Windows fecha com erro de “violação de acesso” várias vezes no mesmo dia. Pode ser defeito, ou alguém tentando.

> [!nao] Desligar a proteção para o programa funcionar
>
> “Só abre se eu desativar o DEP” é um aviso sobre o programa, e não sobre o DEP. Procure a versão nova, ou rode o antigo em uma máquina virtual separada da rede.

> [!atencao] Isolamento tem frestas
>
> Em 2018, as falhas Meltdown e Spectre mostraram que o próprio processador vazava pedacinhos de memória entre processos. A correção veio em atualizações do sistema e do processador. Isolamento é uma camada muito boa, e continua sendo só uma delas.

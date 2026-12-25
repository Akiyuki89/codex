É o caminho mais próximo do hardware. Exige **C** e paciência, e quase tudo que se aprende aqui explica o resto da trilha.

## Dois caminhos próximos

### Kernel

Drivers, filesystems, rede e escalonador. O código é público, e as mudanças são discutidas por e-mail, em listas abertas.

### Embarcados

Roteadores, TVs, carros e máquinas industriais. Você monta um Linux mínimo para um dispositivo com pouca memória.

---

## O que estudar

- **C:** ponteiros, memória e concorrência. O kernel também já aceita **Rust** em partes novas.
- **Estruturas do sistema:** processos, memória virtual, interrupções e travas.
- **Ferramentas:** `gcc`, `make`, `gdb`, QEMU e `ftrace`.
- **Embarcados:** compilação cruzada, *device tree*, Buildroot e Yocto.

## Um primeiro módulo

```c ola.c
#include <linux/init.h>
#include <linux/module.h>

static int __init ola_init(void)
{
    pr_info("ola: carregado\n");
    return 0;
}

static void __exit ola_exit(void)
{
    pr_info("ola: removido\n");
}

module_init(ola_init);
module_exit(ola_exit);
MODULE_LICENSE("GPL");
```

```text Makefile
obj-m += ola.o

all:
	make -C /lib/modules/$(shell uname -r)/build M=$(PWD) modules
```

```bash
sudo apt install build-essential linux-headers-$(uname -r)
make
sudo insmod ola.ko && sudo dmesg | tail -1   # ola: carregado
sudo rmmod ola
```

> [!nao] Testar na sua máquina de trabalho
>
> Um ponteiro errado no kernel não fecha o programa, ele trava o **computador**. Use uma VM com snapshot.

## Como começar a contribuir

1. Leia a documentação em `docs.kernel.org`, começando por *Submitting patches*.
2. Compile um kernel e rode no QEMU.
3. Corrija algo pequeno, como documentação ou um aviso do compilador.
4. Use o `get_maintainer.pl` para saber a quem enviar.

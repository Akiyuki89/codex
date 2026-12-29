> [!definicao]
>
> Um **snapshot** é um ponto de retorno de uma máquina virtual. Ele guarda como o disco estava e, com a máquina ligada, também a memória. **Restaurar** é voltar àquele ponto, como se nada do que veio depois tivesse acontecido.

> [!analogia] O jogo salvo antes do chefão
>
> Antes da sala do chefão, você **salva o jogo**. Aí pode testar a estratégia maluca. Perdeu? Volta ao ponto salvo, com a mesma vida e os mesmos itens. Mas três coisas todo jogador aprende. Salvar **depois** de perder não ajuda. “Save 1”, “Save 2” e “Save novo” confundem. E, se o **console** quebra, os pontos salvos vão junto.

```animacao
jogo-salvo-cy
```

## Destruir e voltar

Em uma VM ligada, criamos um arquivo e salvamos o estado. Depois apagamos **toda** a pasta `/etc`, que guarda as configurações do Linux:

```text dentro da VM
$ ls /etc | wc -l
47
$ cat /etc/servico.conf
configuração boa

   … aqui salvamos o estado: antes-da-mudanca (1,43 s)

$ rm -rf /etc/*
$ cat /etc/servico.conf
cat: can't open '/etc/servico.conf': No such file or directory

   … aqui restauramos (0,45 s)

$ ls /etc | wc -l
47
$ cat /etc/servico.conf
configuração boa
```

Menos de meio segundo para desfazer um desastre. A lista de pontos salvos, no QEMU:

```text info snapshots
TAG               VM_SIZE                DATE
antes-da-mudanca  142 MiB 2026-12-29 01:04:43
```

Os 142 MB são a **memória** da máquina, guardada junto. Um snapshot com a máquina desligada ocupa `0 B` ali, porque não há memória para guardar.

## No VirtualBox

```bash
VBoxManage snapshot alvo-treino take instalacao-limpa --description "sistema atualizado, sem dados"
VBoxManage snapshot alvo-treino list
VBoxManage snapshot alvo-treino restore instalacao-limpa
```

Fizemos um teste com a **rede**. Depois do snapshot, trocamos a placa para o modo ponte, um erro de propósito. Aí restauramos:

```text placa 1, em três momentos
no snapshot     Internal Network 'estudos'
depois do erro  Bridged Interface 'eth0'
restaurado      Internal Network 'estudos'
```

O VirtualBox guarda também a **configuração** da máquina. É ótimo aqui. O contrário também acontece: um snapshot antigo, tirado em NAT, **traz o NAT de volta**. Depois de restaurar, confira a rede.

## Nomes que ajudam o seu eu de amanhã

| Ruim | Bom |
| --- | --- |
| `Snapshot 1` | `01-instalacao-limpa` |
| `teste` | `02-atualizado-2026-12-28` |
| `agora vai` | `03-rede-interna-conferida` |

Mantenha poucos. Cada snapshot faz o disco guardar as diferenças dali em diante, e uma fila longa ocupa espaço e deixa a máquina lenta.

## Clones: uma cópia para cada aula

Em vez de sujar a base, faça um **clone vinculado**. Ele guarda só o que mudar em relação ao original:

```bash
VBoxManage clonevm alvo-treino --name alvo-aula1 --snapshot instalacao-limpa --options link --register
```

No QEMU, medimos a diferença. A base ocupava 143 MB, e o clone recém-criado, **196 KB**. Acabou a aula, apague o clone. O preço é a dependência: sem a base, ele não abre. Para levar a máquina a outro computador, use o clone **completo**.

## Snapshot não é backup

**Modelo mental.** O ponto salvo mora no mesmo disco e depende dos mesmos arquivos. Se o disco falha, ou se alguém apaga a pasta da VM, vai tudo junto.

- [ ] Snapshot tirado **antes** de instalar, atualizar ou abrir algo suspeito
- [ ] Anotações e evidências copiadas para fora da VM
- [ ] Rede conferida depois de restaurar
- [ ] O que não pode ser perdido tem uma cópia em **outro** lugar

> [!nao] Restaurar e achar que a senha vazada voltou a ser segredo
>
> O snapshot desfaz o que houve **na máquina**. O que saiu dela, como uma senha digitada em um site, continua lá fora. Troque a senha.

> [!atencao] A máquina acorda no passado
>
> Uma VM restaurada pode achar que ainda é o mês passado. Relógio errado quebra certificados e embaralha a ordem dos logs. Ela também volta **sem as correções** instaladas depois do snapshot. Confira a hora, atualize e tire um novo ponto limpo.

> [!definicao]
>
> Uma **máquina virtual**, ou **VM**, é um computador completo feito de software: tem processador, memória, disco e placa de rede, todos emprestados do computador de verdade. Quem empresta e vigia é o **hipervisor**. O computador de verdade é o **anfitrião**, e a VM é a **convidada**.

> [!analogia] O prédio de apartamentos
>
> Em um **prédio**, cada apartamento tem a sua cozinha, o seu banheiro e a sua porta. O terreno e a caixa-d’água são de todos, e o **zelador** divide. Se a Ana queima o feijão, o cheiro fica no apartamento dela. O vizinho nem precisa saber o que ela cozinha. Mas repare: se a caixa-d’água é pequena e alguém abre todas as torneiras, falta água para o prédio inteiro.

```animacao
predio-de-apartamentos-cy
```

## Os dois tipos de hipervisor

| | Tipo 1 | Tipo 2 |
| --- | --- | --- |
| Onde roda | Direto no hardware | Como programa, no seu sistema |
| Exemplos | VMware ESXi, Hyper-V, Xen | VirtualBox, VMware Workstation |
| Usado em | Servidores e nuvem | Computador de estudo |

O **KVM** do Linux fica no meio da conversa: ele transforma o próprio núcleo em hipervisor. Para estudar em casa, o tipo 2 é o caminho comum. Você instala e abre uma janela.

## O seu computador aguenta?

Virtualizar bem depende de uma ajuda da CPU: **VT-x**, na Intel, ou **AMD-V**, na AMD. No Linux:

```bash
lscpu | grep Virtualization
sudo kvm-ok
```

```text
Virtualization:                          VT-x
Virtualization type:                     full
INFO: /dev/kvm exists
KVM acceleration can be used
```

O `kvm-ok` vem no pacote `cpu-checker`. A linha `Virtualization type: full` apareceu porque o nosso teste já rodava dentro do [WSL](/conceitos/wsl), que é uma VM. Em um computador comum, ela não aparece. No Windows, veja em Gerenciador de Tarefas → Desempenho → CPU, no campo “Virtualização”. Se a CPU tem o recurso e ele não aparece, ligue a opção no firmware, a tela de antes do sistema.

## Um computador dentro do outro

Ligamos uma VM com Alpine Linux no Ubuntu 26.04 de teste. Demos a ela 1 processador e 256 MB. Ela chegou ao login em 6,5 segundos. Compare os dois lados:

```text dentro da VM
$ uname -r
7.3.9-0-virt
$ nproc
1
$ cat /sys/class/dmi/id/sys_vendor
QEMU
```

```text no anfitrião
$ uname -r
6.18.58.1-microsoft-standard-WSL2
$ nproc
16
$ ps -o rss,comm -C qemu-system-x86
   RSS COMMAND
206244 qemu-system-x86
```

São **dois núcleos diferentes** ao mesmo tempo. Para o anfitrião, a VM inteira é **um processo**, com uns 200 MB. É isso que a torna boa para estudos: você desliga, copia ou apaga o computador todo como se fosse um arquivo.

## Dividir sem derrubar o prédio

| Recurso | Ponto de partida | Cuidado |
| --- | --- | --- |
| Memória | Linux sem janelas: 1 GB. Com janelas: 4 GB | A soma das VMs ligadas deixa ao menos um terço para o anfitrião |
| Processador | 1 ou 2 | Nunca todos os núcleos |
| Disco | Dinâmico, que cresce com o uso | Vigie o espaço livre do anfitrião |
| Placa de rede | [Rede interna](/conceitos/rede-isolada-para-estudos) | Só abra quando precisar |

Os números são pontos de partida nossos, para estudo. Meça e ajuste.

## O isolamento tem emendas

**Modelo mental.** A VM não enxerga o anfitrião, mas o hipervisor é um programa, e programas têm falhas. Uma falha grave nele pode deixar a convidada mexer no anfitrião. É raro e valioso, e por isso é corrigido depressa.

Mais comum é abrir a porta por conta própria: **pasta compartilhada**, **área de transferência** nos dois sentidos, **USB** repassado.

- [ ] O hipervisor está atualizado
- [ ] Sem pasta compartilhada com a sua pasta pessoal
- [ ] Área de transferência desligada nas máquinas de teste
- [ ] A sua conta de e-mail e as suas senhas não entram na VM

> [!nao] Usar a VM como cofre
>
> Uma VM protege o anfitrião da convidada. O contrário não vale: se o seu computador está com um programa malicioso, ele vê a tela, o teclado e o disco da VM.

> [!atencao] Baixou uma imagem pronta? Confira antes
>
> Uma VM baixada é um computador que outra pessoa configurou. Pegue do site oficial e compare o resumo SHA-256 com o publicado. Na imagem do Alpine, fizemos `sha256sum -c` e recebemos `alpine-virt-3.25.1-x86_64.iso: OK`.

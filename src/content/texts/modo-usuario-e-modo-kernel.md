> [!definicao]
>
> O processador trabalha em dois modos. No **modo usuário**, um programa só faz contas com a própria memória. No **modo kernel**, tudo é permitido: qualquer memória, qualquer disco, qualquer aparelho. Só o **kernel**, o núcleo do sistema operacional, trabalha nesse segundo modo.

> [!analogia] O balcão da farmácia
>
> Você não entra atrás do **balcão** da farmácia. Para um remédio controlado, faz o pedido e mostra a receita. O farmacêutico confere, vai até a prateleira e traz **uma** caixa. Você nunca tocou na prateleira. O balcão existe porque lá dentro há coisas que machucam. Se alguém pular o balcão, a receita não serve mais para nada.

```animacao
balcao-da-farmacia-cy
```

## O pedido se chama chamada de sistema

Um programa não grava no disco. Ele **pede** ao kernel. Esse pedido é a **chamada de sistema**, ou *syscall*. Até três linhas de Python fazem isso:

```py sys.py
with open("/tmp/bilhete.txt", "w") as f:
    f.write("oi\n")
```

O `strace` mostra os pedidos que chegam ao kernel. Estes são os três do nosso arquivo:

```bash
strace -e trace=openat,write,close python3 sys.py
```

```text
openat(AT_FDCWD, "/tmp/bilhete.txt", O_WRONLY|O_CREAT|O_TRUNC|O_CLOEXEC, 0666) = 3
write(3, "oi\n", 3)                     = 3
close(3)                                = 0
```

Leia assim: “abra este arquivo para escrita”, e o kernel devolve a ficha número 3. “Escreva estes 3 bytes na ficha 3.” “Terminei.” A permissão é conferida no **primeiro** pedido. Se ela não existisse, o `openat` voltaria com erro, e os outros nem aconteceriam.

## Quem mora de cada lado

| Modo usuário | Modo kernel |
| --- | --- |
| Navegador, editor, jogo | Memória, processos e arquivos |
| O seu programa | Rede e firewall |
| Quase todos os serviços | **Drivers** da maioria dos aparelhos |

O **driver** é o programa que ensina o sistema a usar um aparelho, como a placa de vídeo. Muitos rodam no modo kernel. Um driver com defeito não derruba só a si mesmo: derruba a máquina, ou abre o balcão para quem não devia.

## Por que isso importa para a defesa

Um programa malicioso no modo usuário ainda pode ser visto e parado. No modo kernel, ele pode **esconder** arquivos e processos do próprio sistema. É o que faz um *rootkit*. Daí as proteções modernas:

- **Drivers assinados:** o Windows e o macOS exigem a assinatura de quem fez.
- **Conferência na partida:** o [Secure Boot](/conceitos/secure-boot-e-tpm) só liga um núcleo confiável.
- **Filtro de pedidos:** no Linux, o *seccomp* limita quais chamadas um programa pode fazer. O Docker usa um filtro assim por padrão.

## O que fazer na prática

- [ ] Instale as correções do sistema e **reinicie**: o kernel novo só vale depois
- [ ] Não instale driver de site desconhecido
- [ ] Remova o driver do aparelho que você não usa mais
- [ ] Desconfie de programa que pede para desligar a verificação de assinatura

> [!nao] Achar que contêiner tem kernel próprio
>
> Dez contêineres na mesma máquina conversam com o **mesmo** kernel. Uma falha nele atravessa todos. A máquina virtual é diferente: ela tem o seu próprio kernel. Veja [segurança de containers](/conceitos/seguranca-de-containers).

> [!atencao] Os anéis
>
> Em livros, você verá “anel 0” para o modo kernel e “anel 3” para o modo usuário. São os nomes que os processadores Intel e AMD dão a esses modos. Existem o 1 e o 2, mas os sistemas comuns quase não os usam.

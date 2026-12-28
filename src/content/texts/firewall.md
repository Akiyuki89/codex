> [!definicao]
>
> O **firewall** fica entre redes e decide, regra por regra, qual conversa pode passar. Ele olha de onde vem, para onde vai e em qual porta. Os atuais são ***stateful***: lembram as conversas abertas e reconhecem a resposta.

> [!analogia] A lista do casamento
>
> Na porta da festa há uma pessoa com a **lista de convidados**. Quem está na lista entra. Quem não está fica de fora, por mais simpático que seja. Quem já entrou e foi buscar algo no carro volta sem nova conferência, porque ela **lembra** do rosto. E ela anota quem tentou entrar sem convite. Uma lista que diz “todos, menos o tio Jorge” não protege festa nenhuma.

```animacao
lista-do-casamento-cy
```

O [firewall de uma máquina só, com ufw](/conceitos/firewall-no-linux), tem um artigo próprio. Aqui, ele protege a **rede**.

## As regras da escola

O combinado, em português:

1. Secretaria e alunos acessam sites.
2. A secretaria acessa o sistema de boletim.
3. Mais nada.

Em `nftables`, no roteador:

```text /etc/nftables.conf
table inet escola {
  chain passagem {
    type filter hook forward priority filter; policy drop;

    ct state established,related accept
    ct state invalid drop

    iifname "lan.10" oifname "wan" tcp dport { 80, 443 } accept
    iifname "lan.20" oifname "wan" tcp dport { 80, 443 } accept
    iifname "lan.10" oifname "lan.30" ip daddr 10.20.30.10 tcp dport 80 accept

    limit rate 10/minute log prefix "negado: " group 1
    counter
  }
}
```

| Trecho | Em português |
| --- | --- |
| `policy drop` | Na dúvida, não passa |
| `established,related` | É resposta de conversa já aceita |
| `lan.10`, `lan.20`, `lan.30` | Secretaria, alunos e servidores |
| `log prefix` | Anota o que sobrou, com limite para não encher o disco |
| `counter` | Conta quantos foram negados |

Confira o texto **antes** de aplicar:

```bash
sudo nft -c -f /etc/nftables.conf && sudo nft -f /etc/nftables.conf
```

## Antes e depois

```text antes das regras
aluno -> 10.20.10.15:22 passa
aluno -> 10.20.30.10:80 passa
secretaria -> 10.20.30.10:80 passa
```

```text depois
aluno -> 10.20.10.15:22 nao
aluno -> 10.20.30.10:80 nao
aluno -> 198.51.100.80:80 passa
secretaria -> 10.20.30.10:80 passa
```

O site continua aberto para os alunos. O boletim, só para a secretaria.

## Ler o que foi negado

```text /var/log/escola/firewall.log
Dec 28 22:37:30 roteador negado:  IN=lan.20 OUT=lan.10 SRC=10.20.20.31 DST=10.20.10.15 PROTO=TCP SPT=56754 DPT=22 SYN
Dec 28 22:37:30 roteador negado:  IN=lan.20 OUT=wan SRC=10.20.20.31 DST=198.51.100.80 PROTO=TCP SPT=40884 DPT=25 SYN
```

Leia como uma frase: “da rede dos **alunos**, a máquina **.31** tentou o **SSH** da secretaria”. E, na outra linha, tentou mandar **e-mail** direto para a internet. Aqui eram os nossos testes. Em uma rede real, estes são os padrões que pedem atenção:

| Padrão | O que pode ser |
| --- | --- |
| Uma máquina, muitas portas de um destino | Varredura, ou ferramenta de inventário |
| Uma máquina, a mesma porta em muitos destinos | Algo tentando se espalhar |
| Servidor tentando sair para um endereço estranho | Programa comprometido, ou atualização mal configurada |
| Muitas negações logo após uma mudança | Você esqueceu de liberar algo legítimo |

## A saída também conta

Quase toda invasão precisa **falar com o lado de fora**: buscar um programa, receber ordens, levar dados. Um servidor de banco de dados não tem motivo para navegar. No nosso teste, o servidor da escola também não alcança a internet. Libere só os endereços de atualização e do backup.

- [ ] Política padrão de negar, na entrada, na passagem e nos servidores também na saída
- [ ] Cada regra tem dono, motivo e data de revisão
- [ ] As regras ficam no Git, com revisão de outra pessoa
- [ ] O painel do firewall só abre da rede de gerência, com dois fatores
- [ ] O mesmo vale para IPv6

> [!nao] A regra “any any”, só para testar
>
> Ela resolve o problema na hora, e ninguém volta para apagar. Se precisar de uma regra larga para diagnosticar, ponha prazo e apague no mesmo dia.

> [!atencao] Descartar ou recusar?
>
> `drop` some com o pacote, e quem tentou espera até desistir. `reject` responde que não pode. Para a internet, `drop` dá menos informação. **Dentro** da empresa, `reject` poupa horas de diagnóstico, porque o erro aparece na hora.

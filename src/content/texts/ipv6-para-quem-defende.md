> [!definicao]
>
> O **IPv6** é a versão nova do endereço IP, com 128 bits no lugar de 32. Para quem defende, o ponto principal é este: ele **já está funcionando** nas suas máquinas, ao lado do IPv4. São duas portas para a mesma casa.

> [!analogia] A porta lateral da casa
>
> A família instalou uma fechadura ótima na porta da **frente**, com câmera e tudo. A casa tem também uma porta **lateral**, que veio de fábrica e ninguém usa. Ninguém usa, ninguém lembra, ninguém tranca. Quem chega pela calçada de trás entra sem fazer barulho. A solução não é murar a casa. É pôr a mesma fechadura nas **duas** portas.

```animacao
porta-lateral-cy
```

## Reconhecer um endereço

| Começa com | O que é |
| --- | --- |
| `fe80:` | Vale só naquele trecho de rede. Toda placa com IPv6 tem um |
| `2` ou `3` | Endereço público, válido na internet |
| `fd` | Uso interno, parecido com o `10.` do IPv4 |
| `ff` | Mensagem para um grupo de máquinas |
| `2001:db8:` | Só para exemplos |

O `::` substitui uma sequência de zeros. A rede de um setor costuma ser um `/64`, com 2⁶⁴ endereços. Varrer uma rede dessas, um por um, não é prático. Mas atenção: servidores costumam ter endereço previsível e nome no DNS. Tamanho não é esconderijo.

## Como a máquina ganha endereço sozinha

O roteador anuncia de tempos em tempos: “a rede aqui é esta, e a saída sou eu”. O nome é ***Router Advertisement***, ou **RA**. Capturamos um na rede dos alunos:

```text
IP6 fe80::ff:fe00:1 > ff02::1: ICMP6, router advertisement, length 56
	router lifetime 12s
	prefix info option (3), length 32 (4): 2001:db8:20::/64, Flags [onlink, auto]
	source link-address option (1), length 8 (1): 02:00:00:00:00:01
```

Um segundo depois, o computador do aluno já tinha endereço e saída, sem ninguém tocar nele:

```text ip -6 addr e ip -6 route
inet6 2001:db8:20::ff:fe00:2031/64 scope global dynamic
default via fe80::ff:fe00:1 dev eth0 proto ra
```

**O modelo mental da falha:** o computador acredita em **qualquer** anúncio. Se um aparelho errado anunciar, as máquinas passam a mandar o tráfego para ele. Muitas vezes nem é ataque: é um roteador doméstico que alguém ligou na tomada da sala.

## A regra que esquece metade

Fizemos o teste. O computador do aluno tem um serviço na porta 8080. Criamos nele um firewall que nega tudo, em uma tabela `ip`, que vale **só para IPv4**. Depois tentamos entrar pelos dois lados:

```text
nc: connect to 10.20.20.31 port 8080 (tcp) timed out
Connection to 2001:db8:20::ff:fe00:2031 8080 port succeeded!
```

A frente estava trancada, e a lateral, aberta. A correção é usar uma tabela `inet`, que vale para os dois:

```text
table inet casa {
  chain entrada {
    type filter hook input priority filter; policy drop;
    ct state established,related accept
    meta l4proto ipv6-icmp accept
  }
}
```

Repetimos o teste, e o IPv6 também deu `timed out`.

## Como detectar e proteger

| Sinal | Onde ver |
| --- | --- |
| Anúncio vindo de um MAC que não é o do roteador | Captura com o filtro `icmp6 and ip6[40]==134` |
| Serviço ouvindo em `*` ou `[::]` | `ss -tlnp` |
| Máquina com endereço público que ninguém planejou | `ip -6 addr show scope global` |
| Log de firewall que nunca mostra IPv6 | Falta a regra, ou falta o registro |

- [ ] Toda regra existe para IPv4 **e** IPv6
- [ ] O switch usa **RA Guard**: só a porta do roteador pode anunciar
- [ ] O inventário e os alertas aceitam endereços IPv6
- [ ] O teste de portas é feito pelos dois caminhos

> [!nao] Bloquear todo o ICMPv6
>
> No IPv4 muita gente bloqueia o ICMP e segue a vida. No IPv6, é por ele que as máquinas acham os vizinhos e o roteador. Sem ele, a rede para. A [RFC 9099](https://www.rfc-editor.org/rfc/rfc9099) reúne as recomendações de operação.

> [!atencao] Desligar o IPv6 raramente é a melhor saída
>
> A Microsoft não recomenda desligá-lo no Windows, e alguns recursos contam com ele. Se a decisão for mesmo desligar, faça isso em toda parte e registre. O pior cenário é o do meio: ligado, sem regra e sem ninguém olhando.

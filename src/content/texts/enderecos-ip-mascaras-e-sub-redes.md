> [!definicao]
>
> O **endereço IP** identifica uma máquina na rede. A **máscara** separa o endereço em duas partes: a **rede**, comum a todos os vizinhos, e a **máquina**. Uma **sub-rede** é um pedaço de rede com a sua própria máscara.

> [!analogia] A rua e o número da casa
>
> Em “Rua das Flores, 15”, a rua é a mesma para todos os vizinhos, e o 15 é só seu. Para falar com o 40 da mesma rua, você vai a pé. Para outra rua, precisa passar pela **esquina**. A máscara diz onde acaba o nome da rua e começa o número. Sem ela, ninguém sabe se o vizinho mora ao lado ou do outro lado da cidade.

```animacao
rua-e-numero-cy
```

## Ler um endereço

A secretaria da escola usa `10.20.10.15/24`. São quatro números de 0 a 255, cada um com 8 bits. O `/24` diz que os **24 primeiros bits**, os três primeiros números, são a rede. A ferramenta `ipcalc-ng` faz a conta:

```bash
ipcalc-ng 10.20.10.15/24
```

```text
Address:	10.20.10.15
Network:	10.20.10.0/24
Netmask:	255.255.255.0 = 24
Broadcast:	10.20.10.255

HostMin:	10.20.10.1
HostMax:	10.20.10.254
Hosts/Net:	254
```

- **Network**: o nome da rua. Não é dado a nenhuma máquina.
- **Broadcast**: o alto-falante da rua. O que vai para ele chega a todos.
- **HostMin e HostMax**: os números que as máquinas podem usar.

## O tamanho da rede

Cada bit a mais na máscara corta a rede ao meio:

| Barra | Máquinas | Uso comum |
| --- | --- | --- |
| `/16` | 65.534 | O bloco inteiro de uma empresa |
| `/24` | 254 | Uma sala ou um setor |
| `/26` | 62 | Um grupo pequeno |
| `/30` | 2 | A ligação entre dois roteadores |
| `/32` | 1 | Uma única máquina, em regra de firewall |

A rede da secretaria pode virar quatro redes menores: `10.20.10.0/26`, `.64/26`, `.128/26` e `.192/26`. Cada uma comporta 62 máquinas.

## Vizinho ou não?

O Linux mostra a decisão. Compare a impressora, na mesma rede, com o servidor, em outra:

```bash
ip route get 10.20.10.40
ip route get 10.20.30.10
```

```text
10.20.10.40 dev eth0 src 10.20.10.15
10.20.30.10 via 10.20.10.1 dev eth0 src 10.20.10.15
```

O `via 10.20.10.1` quer dizer “passe pelo roteador”. Isso tem peso na defesa: **o firewall do roteador só vê o que passa por ele**. A conversa entre a secretaria e a impressora acontece na mesma rua, e ele nunca fica sabendo.

## Endereços que têm dono certo

| Faixa | O que é |
| --- | --- |
| `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` | Privadas, para uso interno |
| `127.0.0.0/8` | A própria máquina |
| `169.254.0.0/16` | Deu a si mesma um endereço: em geral, o DHCP não respondeu |
| `100.64.0.0/10` | Usada por provedores que dividem um IP entre clientes |
| `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24` | Só para exemplos, como os deste módulo |

Um endereço **privado chegando pelo lado da internet** é sinal de falsificação ou de erro. O roteador de borda deve descartar.

## Na investigação

- [ ] Existe um mapa: qual faixa pertence a qual setor
- [ ] Os servidores têm endereço fixo ou reservado
- [ ] As faixas de filiais e da VPN não se repetem
- [ ] O log guarda a hora certa: o mesmo IP muda de dono ao longo do dia

> [!nao] Achar que IP privado protege
>
> Ele só não é alcançado **direto** pela internet. Quem já está em uma máquina de dentro alcança todas as outras da rede. É assim que um problema pequeno se espalha.

> [!atencao] Um dígito muda tudo na regra de firewall
>
> `10.20.10.15/32` libera uma máquina. `10.20.10.15/8` libera **mais de 16 milhões** de endereços, e a maioria das ferramentas aceita sem reclamar. Ao revisar regras, leia primeiro o que vem depois da barra.

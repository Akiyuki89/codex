> [!definicao]
>
> Uma **rede isolada** é aquela em que as máquinas do laboratório conversam entre si e **não alcançam** nada de fora: nem a internet, nem o seu computador, nem a impressora da casa. Quem decide isso é o **modo de rede** da placa virtual.

> [!analogia] O telefone de latinha
>
> Duas crianças ligam duas **latinhas** com um barbante. Falam à vontade, e ninguém mais escuta, porque o barbante **só vai de uma lata à outra**. Não há número para errar nem central para configurar mal. O telefone de verdade é mais útil, e liga para o mundo inteiro. Para brincar de “alô, aqui é o ladrão”, use a latinha.

```animacao
telefone-de-latinha-cy
```

## Quem alcança quem

Esta é a tabela da [documentação do VirtualBox](https://docs.oracle.com/en/virtualization/virtualbox/7.2/user/networkingdetails.html), do ponto de vista da VM:

| Modo | VM → seu computador | VM ↔ VM | VM → internet e LAN | LAN → VM |
| --- | --- | --- | --- | --- |
| Interna (*Internal*) | Não | Sim | Não | Não |
| *Host-only* | Sim | Sim | Não | Não |
| NAT | Sim | Não | **Sim** | Só com porta redirecionada |
| Rede NAT | Sim | Sim | **Sim** | Só com porta redirecionada |
| Ponte (*Bridged*) | Sim | Sim | **Sim** | **Sim** |

Leia a coluna **VM → internet e LAN** com calma. No NAT, ninguém de fora entra, e por isso ele parece seguro. Mas a VM **sai**. Uma máquina comprometida em NAT ainda enxerga a sua TV, o seu roteador e o computador da família.

## Por que não usar ponte

Em ponte, a VM recebe um endereço da sua casa, como se fosse um celular novo. Se ela é vulnerável de propósito, há agora **um aparelho vulnerável na sua rede**. Em uma rede de escola ou empresa, é pior: você expôs a rede dos outros, e provavelmente quebrou uma regra.

## Duas máquinas e um barbante

Ligamos duas VMs em uma rede só delas. A `estacao` é `10.66.0.5`, e o `alvo`, `10.66.0.10`. A tabela de rotas da estação tem **uma linha**:

```text ip route
10.66.0.0/24 dev eth0 scope link  src 10.66.0.5
```

Não existe `default via`, o caminho para “todo o resto”. Então:

```text
estacao → alvo       64 bytes from 10.66.0.10: seq=0 ttl=64 time=0.447 ms
estacao → internet   ping: sendto: Network unreachable
alvo → internet      ping: sendto: Network unreachable
anfitrião → alvo     1 packets transmitted, 0 received, 100% packet loss
```

Compare com uma VM em NAT, no mesmo computador. Ela ganhou um caminho para fora:

```text ip route
default via 10.0.2.2 dev eth0  metric 202
10.0.2.0/24 dev eth0 scope link  src 10.0.2.15
```

## Prove, não suponha

Faça este roteiro **antes** de ligar um alvo, e de novo depois de mexer em qualquer placa:

| De onde | Teste | Resultado certo |
| --- | --- | --- |
| Dentro da VM | `ip route` | Nenhuma linha `default` |
| Dentro da VM | `ping -c 1 1.1.1.1` | `Network unreachable` |
| Dentro da VM | `ping` no roteador da sua casa | Falha |
| No seu computador | `ping` no endereço da VM | Falha, na rede interna |
| Na outra VM | `ping` no alvo | Responde |

O último item importa tanto quanto os outros. Se nada responde, talvez a rede esteja só **quebrada**, e o teste não provou isolamento nenhum.

## E para atualizar a máquina?

A VM isolada não baixa pacotes. Trabalhe em duas fases, sem misturar:

**Primeiro prepare, depois isole**

```fluxo
Placa em NAT: instale e atualize
Desligue a VM
Troque para a rede interna
Tire um snapshot
Só agora coloque o que é vulnerável
```

- [ ] A máquina vulnerável tem **uma** placa, na rede interna
- [ ] O IPv6 também foi testado, e não só o IPv4
- [ ] Nenhuma porta redirecionada

> [!nao] Duas placas “só para facilitar”
>
> Uma VM com um pé na rede interna e outro em NAT é uma **ponte** entre o laboratório e a sua casa. Se precisar de acesso, use uma estação separada, que você mantém atualizada, e nunca o alvo.

> [!atencao] Host-only não é o mesmo que isolado
>
> Nesse modo, o seu computador está **dentro** da rede do laboratório. O que ele tiver aberto, como um compartilhamento de arquivos, fica ao alcance do alvo. Veja com `ss -tln` o que escuta em `0.0.0.0`. Na dúvida, prefira a rede interna.

> [!definicao]
>
> O **switch** liga aparelhos da mesma rede e entrega cada quadro pela porta certa, olhando o **MAC**. O **roteador** liga redes diferentes e escolhe o caminho pelo **IP**. A **VLAN** faz um switch só se comportar como vários, separados.

> [!analogia] As raias da piscina
>
> A piscina é uma só. Com as cordas das **raias**, a turma das crianças, a do treino e a da hidroginástica nadam ao mesmo tempo sem se misturar. Para passar de uma raia a outra, você sai pela borda e fala com o **professor**. As raias são as VLANs, e o professor é o roteador. Se alguém soltar uma corda, as turmas se misturam na hora, e a água parece a mesma de sempre.

```animacao
raias-da-piscina-cy
```

## A escola em três VLANs

| VLAN | Quem | Rede |
| --- | --- | --- |
| 10 | Secretaria e impressora | `10.20.10.0/24` |
| 20 | Alunos | `10.20.20.0/24` |
| 30 | Servidores | `10.20.30.0/24` |

Todos estão no mesmo switch, que montamos com o Linux:

```bash
bridge vlan show
```

```text
port              vlan-id
porta1            10 PVID Egress Untagged
porta2            10 PVID Egress Untagged
porta3            20 PVID Egress Untagged
porta4            30 PVID Egress Untagged
tronco            10
                  20
                  30
```

- **Porta de acesso** (1 a 4): serve um aparelho e pertence a **uma** VLAN. O aparelho nem sabe que ela existe.
- **Porta tronco**: leva **várias** VLANs até o roteador. Cada quadro ganha uma etiqueta com o número.

## A lista de quem está em cada porta

O switch aprende olhando quem fala. Esta tabela responde à pergunta “em que tomada está esta máquina?”:

```bash
bridge fdb show br br0
```

```text
02:00:00:00:10:15 dev porta1 vlan 10 master br0
02:00:00:00:10:40 dev porta2 vlan 10 master br0
02:00:00:00:20:31 dev porta3 vlan 20 master br0
02:00:00:00:30:10 dev porta4 vlan 30 master br0
```

Em um incidente, o caminho é este: o log do firewall dá o **IP**, o [registro do DHCP](/conceitos/dhcp-e-arp) dá o **MAC**, e esta tabela dá a **tomada**. Aí você vai até lá.

## Separar e decidir são dois passos

A VLAN **separa**. Quem **decide** se a turma 20 pode falar com a 30 é o roteador. Antes de escrevermos regras, medimos a escola:

```text
aluno -> 10.20.30.10:80 passa
aluno -> 10.20.10.15:22 passa
```

As VLANs já existiam, e o aluno alcançava o servidor e a administração da secretaria. O roteador ligava tudo com tudo, porque ninguém lhe disse que não. A tranca vem com o [firewall](/conceitos/firewall).

## O modelo mental das falhas

| Falha | Ideia por trás | Correção |
| --- | --- | --- |
| Porta que vira tronco sozinha | Alguns switches negociam o modo com quem se liga neles, e um aparelho qualquer recebe todas as VLANs | Fixe o modo **acesso** e desligue a negociação |
| VLAN nativa em uso | Um quadro sem etiqueta, ou com duas, pode cair em outra VLAN | Use como nativa uma VLAN vazia, e etiquete todas |
| Tabela do switch cheia | Com MACs demais, o switch entrega cópias a todos | Limite de MACs por porta |
| Laço de cabos | Um cabo ligado nas duas pontas faz os quadros girarem sem fim | *Spanning tree*, com proteção nas portas de usuários |
| Painel de administração exposto | Quem controla o switch controla a rede | VLAN de gerência, conta própria e SSH |

## Como detectar

- **Compare a configuração** com a que foi aprovada. Exporte todo dia e use `diff`. Uma porta que mudou de VLAN aparece na hora.
- Receba o log do switch em outro lugar: porta que sobe de madrugada, violação de segurança de porta, mudança de topologia, login no painel.
- Um MAC que pula de porta em porta indica laço ou alguém se passando por outro.

- [ ] Tomadas sem uso desligadas, ou em uma VLAN sem saída
- [ ] Toda porta de usuário em modo de acesso fixo
- [ ] O tronco leva só as VLANs necessárias
- [ ] Atualização do sistema do switch e do roteador na agenda

> [!nao] Pôr câmeras, visitantes e servidores na VLAN 1
>
> A VLAN 1 é a padrão de fábrica. Tudo o que ninguém configurou cai nela. Deixe-a vazia: assim, aparecer ali já é um aviso.

> [!atencao] Equipamento de borda sem suporte é um risco à parte
>
> Roteadores e firewalls antigos deixam de receber correção e continuam ligados por anos. A agência americana de cibersegurança obrigou os órgãos federais a tirá-los de uso, na [diretiva BOD 26-02](https://www.cisa.gov/news-events/directives/bod-26-02-mitigating-risk-end-support-edge-devices). Saiba até quando o seu recebe atualizações.

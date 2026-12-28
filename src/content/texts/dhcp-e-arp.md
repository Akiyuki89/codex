> [!definicao]
>
> O **DHCP** entrega a configuração de rede a quem chega: endereço, saída e DNS. O **ARP** descobre qual aparelho, pelo endereço **MAC**, está usando um certo IP. Os dois nasceram em redes pequenas, onde todos se conheciam, e **não conferem quem responde**.

> [!analogia] O hotel e a pergunta no saguão
>
> Na chegada, a **recepção** do hotel dá o número do quarto e indica a saída: é o DHCP. Depois, um mensageiro entra no saguão lotado e grita: “quem é o hóspede do 40?”. Alguém levanta a mão e recebe a encomenda: é o ARP. Ninguém pediu documento. Se a pessoa errada levantar a mão, ela leva o pacote. Hotéis bons resolvem com um porteiro que **confere a lista da recepção** antes de entregar.

```animacao
hospede-do-quarenta-cy
```

## Chegar à rede em quatro passos

Ligamos o notebook da Bia na rede dos alunos:

```text
DHCPDISCOVER on eth0 to 255.255.255.255 port 67     há alguém que dê endereço?
DHCPOFFER of 10.20.20.185 from 10.20.20.1           ofereço este
DHCPREQUEST for 10.20.20.185 on eth0                aceito
DHCPACK of 10.20.20.185 from 10.20.20.1             é seu por duas horas
```

O servidor anota tudo. Esta linha é preciosa em uma investigação, porque liga o **IP** à **máquina**, naquele horário:

```text
22:38:06 dnsmasq-dhcp[2864]: DHCPACK(lan.20) 10.20.20.185 02:00:00:00:20:77 notebook-da-bia
```

## Quem está ao lado

A tabela do ARP mostra os vizinhos que a máquina conhece:

```bash
ip neigh
```

```text
10.20.10.1 dev eth0 lladdr 02:00:00:00:00:01 REACHABLE
10.20.10.40 dev eth0 lladdr 02:00:00:00:10:40 REACHABLE
```

## O modelo mental das falhas

| Falha | O que acontece | Impacto |
| --- | --- | --- |
| Segundo servidor DHCP | Quem responde primeiro escolhe a saída e o DNS dos outros | O tráfego passa por um aparelho errado |
| Resposta de ARP falsa | Um aparelho diz “o roteador sou eu” | Ele fica no meio da conversa |
| Endereços esgotados | Alguém pede todos os quartos do hotel | Quem chega fica sem rede |

A primeira é comum **sem ataque nenhum**: alguém traz um roteador de casa e liga o cabo na porta errada.

## Como detectar

O `arpwatch` anota os pares de IP e MAC, e avisa quando um muda. Simulamos um caso honesto: a impressora quebrou, e a placa de rede foi trocada.

```text log do sistema
arpwatch: new station 10.20.10.40 02:00:00:00:10:40 lan.10
arpwatch: new station 10.20.10.1 02:00:00:00:00:01 lan.10
arpwatch: changed ethernet address 10.20.10.40 02:00:00:00:99:40 (02:00:00:00:10:40) lan.10
```

O aviso é o mesmo em uma troca legítima e em um ataque. O que muda é a **história em volta**:

| Pergunta | Tranquiliza | Preocupa |
| --- | --- | --- |
| O IP é de quem? | De uma impressora | Do **roteador** ou de um servidor |
| Há chamado de troca? | Sim, de hoje | Ninguém sabe |
| O MAC novo já aparecia com outro IP? | Não | Sim, era de outro computador |
| Voltou ao antigo sozinho? | Não | Fica alternando |

Para achar um segundo DHCP, liste quem fez ofertas na sua captura. Deve haver **um** servidor só:

```bash
tshark -r captura.pcap -Y 'dhcp.option.dhcp==2' \
  -T fields -e eth.src -e dhcp.option.dhcp_server_id | sort | uniq -c
```

```text
      2 02:00:00:00:00:01	10.20.20.1
```

## Como proteger

A proteção forte mora no **switch**. Os nomes mudam um pouco entre as marcas:

- **DHCP snooping**: só a porta do servidor pode fazer ofertas. O switch guarda a lista de quem recebeu qual IP.
- **Inspeção dinâmica de ARP**: cada resposta de ARP é comparada com essa lista. Se não bate, é descartada e registrada.
- **Segurança de porta**: limita quantos MACs cada tomada aceita.
- **VLANs menores**: o mensageiro grita em um saguão com menos gente.

Em um caso especial, como o de um servidor que só fala com o roteador, dá para fixar o vizinho:

```bash
sudo ip neigh replace 10.20.10.1 lladdr 02:00:00:00:00:01 dev eth0 nud permanent
```

- [ ] DHCP snooping ligado antes da inspeção de ARP: a segunda depende da lista da primeira
- [ ] Portas sem uso desligadas
- [ ] Registro do DHCP guardado por meses
- [ ] Sites e serviços internos com TLS

> [!nao] Confiar na rede porque ela é “interna”
>
> O ARP não pede documento a ninguém. Se o sistema de notas usa HTTP sem cifra, qualquer aparelho no meio lê tudo. Com TLS bem conferido, o aparelho no meio vê só dados cifrados, e o navegador avisa se o certificado estiver errado.

> [!atencao] O MAC não identifica uma pessoa
>
> Celulares e notebooks atuais usam um **MAC sorteado** para cada rede Wi-Fi, por privacidade. O endereço também pode ser trocado por software. Use o MAC como pista, e nunca como a única prova ou a única tranca.

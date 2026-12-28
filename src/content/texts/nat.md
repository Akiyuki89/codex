> [!definicao]
>
> O **NAT** é a troca de endereços feita pelo roteador. Os endereços internos, como `10.20.10.15`, não circulam na internet. Na saída, o roteador põe o **IP público** no lugar e **anota a troca**, para devolver a resposta à máquina certa.

> [!analogia] A central telefônica da empresa
>
> Os funcionários ligam de ramais, mas quem recebe a chamada vê sempre o **número geral** da empresa. A telefonista anota: “linha 3, ramal 15”. Quando a pessoa responde na linha 3, ela passa para o 15. Se um estranho liga para o número geral sem ninguém ter ligado antes, não há anotação, e ela não sabe para quem passar. Parece segurança. É só falta de anotação.

```animacao
central-telefonica-cy
```

## O mesmo pacote, antes e depois

A secretaria visita um site. Capturamos o pacote dentro da escola e no próprio site:

```text dentro da escola
IP 10.20.10.15.33918 > 198.51.100.80.80: Flags [S], seq 1966558947
```

```text no site
IP 203.0.113.2.33918 > 198.51.100.80.80: Flags [S], seq 1966558947
```

É o **mesmo** pacote: o número de sequência é igual. Só o endereço de origem mudou.

No roteador Linux, a regra é curta:

```text
table ip traducao {
  chain saida {
    type nat hook postrouting priority srcnat;
    oifname "wan" masquerade
  }
}
```

## A tabela das anotações

```bash
sudo conntrack -L
```

```text
tcp  6 119 TIME_WAIT
  src=10.20.10.15 dst=198.51.100.80 sport=33918 dport=80
  src=198.51.100.80 dst=203.0.113.2 sport=80 dport=33918 [ASSURED]
```

A primeira dupla é a conversa vista de dentro. A segunda é a resposta esperada do lado de fora. O roteador usa as duas para casar ida e volta.

A tabela tem tamanho. No nosso laboratório o limite era 262.144 conversas. Se encher, conexões novas falham. Um crescimento repentino costuma ser uma máquina infectada, ou um programa com defeito, abrindo conexões sem parar.

## O NAT atrapalha a investigação

Chega um aviso: “o IP 203.0.113.2 atacou o nosso site ontem, às 22h37”. Esse IP é a **escola inteira**. Para achar a máquina, é preciso ter guardado:

- o **horário**, com fuso e relógio certo;
- a **porta de origem**, como `33918`;
- o registro das trocas do roteador, ou o [NetFlow](/conceitos/netflow-a-conta-de-telefone-da-rede) do lado de dentro.

Vale nos dois sentidos. No seu site, registre a **porta** do visitante além do IP. A [RFC 6302](https://www.rfc-editor.org/rfc/rfc6302) recomenda isso, porque provedores usam **CGNAT**: muitos clientes dividem o mesmo endereço público. Por isso, também, bloquear um IP pode derrubar um bairro.

## Por que não é um firewall

O NAT dificulta a entrada direta, e é só um efeito colateral. Ele não impede:

- uma máquina de dentro de **chamar** um endereço malicioso, com a resposta voltando sem obstáculo;
- a conversa entre máquinas da mesma rede;
- a entrada por uma porta redirecionada;
- o tráfego IPv6, que em geral **não passa por NAT**.

Quem decide é a regra do [firewall](/conceitos/firewall). Deixe escrita a negação na entrada, mesmo que o NAT “já não deixe”.

- [ ] Cada redirecionamento de porta tem dono, motivo e data para revisar
- [ ] O UPnP do roteador está desligado: ele deixa programas abrirem portas sozinhos
- [ ] As trocas são registradas, ou há NetFlow antes do NAT
- [ ] O tamanho da tabela é monitorado

> [!nao] Redirecionar a porta da área de trabalho remota “só para acessar de casa”
>
> Em pouco tempo, robôs do mundo inteiro estão tentando senhas nela. Use uma [VPN](/conceitos/vpn), com dois fatores.

> [!atencao] Dois NATs em sequência confundem
>
> Roteador do provedor mais roteador próprio dá dois NATs. Redirecionar a porta em um não basta, e o endereço que você vê no painel não é o público. Compare o IP da porta externa do seu roteador com o que um site de consulta mostra.

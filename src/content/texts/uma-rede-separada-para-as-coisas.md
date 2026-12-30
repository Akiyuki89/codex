> [!definicao]
>
> **Separar a rede** é colocar grupos de aparelhos em trechos diferentes, com um porteiro (o firewall) no meio dizendo quem fala com quem. No cabo e no Wi-Fi isso costuma ser feito com **VLANs**, redes separadas que dividem o mesmo equipamento.

> [!analogia] O canil do hotel para cães
>
> Os hóspedes de quatro patas têm quintal próprio. O tratador entra quando quer, dá comida, faz carinho. Eles não entram na cozinha. Se um chegar doente, o problema fica no canil, e o jantar continua.

```animacao
canil-do-hotel
```

## O desenho

```text
         internet
            |
      [ porteiro ]
       /         \
  secretaria    coisas
  10.77.1.2     10.77.2.2
  (pessoas)     (câmera)
```

Quatro frases, antes de qualquer comando:

1. a secretaria pode **abrir** a imagem da câmera;
2. a câmera **não** pode começar conversa com a secretaria;
3. a câmera pode acertar o relógio, e mais nada na internet;
4. o que não foi dito é proibido, e fica anotado.

A segunda parece contradizer a primeira. Não contradiz: o porteiro lembra **quem começou**. A resposta da câmera a um pedido da secretaria passa. Uma ligação nova, partindo dela, não.

## O laboratório

O Linux deixa criar pequenas redes dentro de um só computador, os *network namespaces*. Montei três quartos (`secretaria`, `coisas` e `internet`) ligados a um porteiro. Tudo dentro de um contêiner, sem tocar em rede de verdade.

Primeiro, sem regra nenhuma, que é como a maioria das redes vive:

```text saída
passou   secretaria abre a câmera
passou   câmera procura a secretaria
passou   câmera acerta o relógio
passou   câmera sai para a internet
passou   internet procura a câmera
```

Tudo fala com tudo. Uma câmera invadida alcança os arquivos da secretaria sem pular nenhuma cerca.

## As regras

```text porteiro.nft
flush ruleset
table inet casa {
  chain passagem {
    type filter hook forward priority 0; policy drop;

    ct state established,related accept
    iifname "vsecretaria" oifname "vcoisas" tcp dport 80 accept
    iifname "vsecretaria" oifname "vinternet" accept
    iifname "vcoisas" oifname "vinternet" tcp dport 123 counter accept
    iifname "vcoisas" counter drop comment "coisa fora do combinado"
  }
}
```

Linha por linha:

- `policy drop`: o que ninguém liberou é barrado. É a frase 4;
- `ct state established`: resposta de conversa já aceita passa. É a memória do porteiro;
- as três liberações são as frases 1 e 3, mais a internet da secretaria;
- a última conta as tentativas da câmera. Barrar em silêncio joga fora um aviso precioso.

O relógio da internet usa UDP na porta 123. No laboratório usei TCP só para o teste ficar igual para todas as linhas.

```bash
ip netns exec porteiro nft -f porteiro.nft
bash testa.sh
```

```text saída
passou   secretaria abre a câmera
barrado  câmera procura a secretaria
passou   câmera acerta o relógio
barrado  câmera sai para a internet
barrado  internet procura a câmera
```

As cinco linhas agora batem com as quatro frases. E o contador guardou o que a câmera tentou:

```text saída
iifname "vcoisas" oifname "vinternet" tcp dport 123 counter packets 1 bytes 60 accept
iifname "vcoisas" counter packets 4 bytes 240 drop comment "coisa fora do combinado"
```

Se esse número cresce sozinho, a câmera está procurando alguma coisa. Vale uma olhada.

## Em casa e na escola pequena

Não precisa de nada disso para começar:

| Tenho | Faço |
| --- | --- |
| roteador do provedor | rede de **convidados** para TV, câmera e lâmpada, com “isolar clientes” ligado |
| roteador melhor | uma rede Wi-Fi por grupo, cada uma em uma VLAN |
| switch gerenciável | VLAN por porta, câmeras de um lado, e firewall entre elas |

Dois tropeços comuns:

- **o celular não acha mais a TV.** Transmitir para a TV usa avisos que não atravessam redes. Libere só isso, ou deixe a TV com os celulares e as câmeras do outro lado;
- **a rede existe e a regra não.** Criar VLANs sem firewall no meio só muda os números. Teste da câmera para a secretaria, sempre.

## Lista para a sua rede

- [ ] As frases escritas em português antes da regra.
- [ ] Bloqueio por padrão entre os grupos.
- [ ] Teste do que deve passar **e** do que deve falhar.
- [ ] Contador ou registro no que foi barrado.
- [ ] Novo aparelho entra na rede das coisas, não na das pessoas.
- [ ] IPv6 com as mesmas regras (a tabela `inet` já cobre os dois).

> [!nao] A parede não conserta a câmera
>
> Ela continua com a senha de fábrica e o defeito antigo. Separar limita o estrago enquanto o resto é resolvido.

> [!atencao] Teste de dentro da câmera
>
> Ligue um notebook na tomada dela e tente abrir o computador da secretaria. Se abrir, a separação ainda está só no papel.

## Fontes

- [Documentação do nftables](https://wiki.nftables.org/wiki-nftables/index.php/Main_Page)
- [NIST SP 800-82 Rev. 3](https://csrc.nist.gov/pubs/sp/800/82/r3/final)

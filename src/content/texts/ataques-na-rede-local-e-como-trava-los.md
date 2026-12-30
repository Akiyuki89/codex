> [!definicao]
>
> Os **ataques na rede local** exploram protocolos que perguntam em voz alta, “quem é o servidor?”, e acreditam na **primeira** resposta. Exigem estar na mesma rede: por um computador infectado, uma tomada livre ou o Wi-Fi.

> [!analogia] A sala de aula sem professora
>
> “Quem é o representante?”, pergunta o aluno novo. O mais rápido levanta a mão: *sou eu, pode me dar o bilhete*. Ninguém mentiu antes naquela sala, então ninguém criou o costume de perguntar *quem disse?*

```animacao
sala-sem-professora
```

## Cinco protocolos educados

| Protocolo | A pergunta em voz alta | A trava |
| --- | --- | --- |
| ARP | “quem tem este IP?” | inspeção de ARP no switch |
| DHCP | “quem me dá um endereço?” | *DHCP snooping* |
| LLMNR e NBT-NS | “alguém conhece este nome?” | **desligar** |
| IPv6 automático | “há um roteador?” | *RA Guard*, ou IPv6 com dono |
| WPAD | “há um proxy para mim?” | desligar a busca automática |

Os dois primeiros estão no artigo sobre [ARP e DNS](/conceitos/envenenamento-de-dns-e-arp). Este cuida dos outros, que aparecem em quase todo teste de rede Windows.

## O nome digitado errado

A Lia digita `\\servidr` em vez de `\\servidor`. O DNS diz que não existe. O Windows, prestativo, pergunta à sala inteira pelo LLMNR. Uma máquina mal-intencionada responde: *sou eu*. O Windows então **se apresenta**, com uma prova da senha da Lia.

Essa prova pode ser testada fora dali, com calma, ou **repassada** na hora para outro servidor. O segundo caso se chama *relay*, e dispensa descobrir a senha.

O conserto tem duas partes, e as duas são configuração:

1. **não perguntar**: desligar LLMNR e NetBIOS por GPO;
2. **não aceitar repasse**: exigir **assinatura** no SMB, e proteção equivalente no LDAP e nas páginas internas com entrada do Windows.

O Windows 11 24H2 já exige assinatura no SMB por padrão, e o Server 2025 exige nas conexões que **ele** abre. Máquinas antigas dependem de você.

## Achar os seus, só escutando

Não é preciso responder a ninguém. Basta **ouvir** quem ainda pergunta. Um resumo de captura, inventado:

```py escuta.py
from collections import Counter, defaultdict

ROTEADORES = {"fe80::1"}
pergunta, alertas = defaultdict(Counter), Counter()
for l in open("escuta.txt"):
    ip, tipo, nome = l.split()
    if tipo in ("LLMNR", "NBNS"):
        pergunta[ip][tipo] += 1
    elif tipo in ("RA", "DHCPv6-ANUNCIO") and ip in ROTEADORES:
        continue
    else:
        alertas[ip, tipo] += 1
print("ainda perguntam em voz alta (configurar):")
for ip, c in sorted(pergunta.items()):
    print("  ", ip, dict(c))
print("respondem sem ser servidor (INVESTIGAR AGORA):")
for (ip, t), n in alertas.items():
    print("  ", ip, t, n)
```

O resultado:

```text saída
ainda perguntam em voz alta (configurar):
   10.20.30.11 {'LLMNR': 18}
   10.20.30.12 {'NBNS': 7, 'LLMNR': 17}
   10.20.30.15 {'LLMNR': 25}
   10.20.30.40 {'NBNS': 18}
respondem sem ser servidor (INVESTIGAR AGORA):
   10.20.30.66 LLMNR-RESPOSTA 6
   10.20.30.66 DHCPv6-ANUNCIO 1
```

A primeira lista é trabalho para a semana. A segunda não: ninguém deveria **responder** LLMNR na sua rede. Vá até a tomada.

Um truque ótimo de defesa: uma máquina que pergunta, de tempos em tempos, por um nome que **não existe**. Se alguém responder, é mentira por definição. É um [honeypot](/conceitos/honeypots) ao contrário.

## O switch como fiscal

Um switch gerenciável resolve muito, se alguém ligar:

- [ ] **DHCP snooping**: só a porta do servidor pode oferecer endereço.
- [ ] **Inspeção de ARP**: confere com o que o DHCP entregou.
- [ ] **RA Guard** e **DHCPv6 Guard**.
- [ ] Limite de aparelhos por porta.
- [ ] Portas de parede como *access*, nunca *trunk*, com a negociação automática desligada. Isso fecha o salto entre VLANs.
- [ ] Portas não usadas **desligadas**, em uma VLAN sem saída.
- [ ] 802.1X, para pedir identidade antes de ligar.
- [ ] Isolamento entre portas, para estações que não precisam se falar.

Faça em uma sala primeiro. A inspeção de ARP derruba aparelhos com IP fixo que ninguém cadastrou. É um bom jeito de descobri-los, e um péssimo jeito em dia de prova.

## O IPv6 que ninguém ligou

“Não usamos IPv6” costuma ser falso. O Windows usa, por padrão, e **prefere**. Sem um roteador IPv6 oficial, qualquer máquina pode se oferecer. A Microsoft não recomenda desligar o protocolo. O caminho é ter dono: *RA Guard* no switch, ou IPv6 configurado de verdade.

## Perceber

- resposta LLMNR ou NBT-NS de qualquer máquina;
- entrada 4624 tipo 3 em um servidor, com a conta da Lia, vinda de um IP que **não é** o da Lia;
- dois servidores DHCP;
- o mesmo MAC em muitas portas.

O segundo item é a assinatura do repasse, e só aparece para quem sabe qual máquina é de quem.

> [!nao] Só escuta, e inventada
>
> A captura foi gerada por um programa. Não houve resposta falsa, envenenamento nem repasse, e o artigo não ensina a fazê-los. Nenhum switch foi configurado aqui.

> [!atencao] Uma GPO, dois consertos
>
> Desligar LLMNR e exigir assinatura no SMB cabe em uma tarde. Teste com a impressora mais antiga da escola. Se ela sobreviver, o resto também sobrevive.

## Fontes

- [Microsoft: assinatura do SMB](https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-signing)
- [ATT&CK: LLMNR e repasse de SMB](https://attack.mitre.org/techniques/T1557/001/)

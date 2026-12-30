> [!definicao]
>
> Antes de falar com alguém, o computador consulta duas agendas. O **DNS** diz o número de um nome. O **ARP** diz a placa de rede de um número, na rede local. **Envenenar** é colocar nelas um endereço errado, para desviar a conversa.

> [!analogia] A placa de rua virada
>
> Alguém girou a placa da esquina. Quem não conhece o bairro vira à esquerda com toda a confiança. Ninguém mexeu na sua casa nem no seu carro. Mexeram naquilo que você consulta para saber o caminho.

```animacao
placa-de-rua-virada
```

## Por que é possível

O [ARP](/conceitos/dhcp-e-arp) nasceu em 1982, para redes de gente conhecida. Uma máquina grita “quem tem o 10.20.1.1?” e aceita a resposta **sem conferir**. Não há assinatura, e até resposta que ninguém pediu costuma ser aceita.

O DNS clássico responde por UDP, também sem assinatura. Melhorias, como portas sorteadas, tornaram difícil acertar uma resposta falsa de longe. De perto, ou mandando no roteador, continua fácil.

| | ARP | DNS |
| --- | --- | --- |
| Alcance | só a rede local | qualquer lugar da cadeia |
| Efeito | o tráfego passa por outra máquina | você vai ao servidor errado |
| Caso comum | visitante na mesma rede | roteador doméstico com DNS trocado |

As duas costumam ser o primeiro passo de um [*man-in-the-middle*](/conceitos/man-in-the-middle).

## Perceber: a placa do roteador mudou

O par “número do roteador e placa dele” é dos dados mais estáveis de uma rede. O Linux mostra a agenda:

```bash
ip neigh
```

Um servidor da escola guarda essa lista a cada minuto. Este é o arquivo:

```text vizinhos.log
09:00 10.20.1.1 02:42:0a:14:01:01
09:00 10.20.1.8 02:42:0a:14:01:08
09:00 10.20.1.44 02:42:0a:14:01:2c
09:01 10.20.1.1 02:42:0a:14:01:01
09:02 10.20.1.1 02:42:0a:14:01:2c
09:02 10.20.1.44 02:42:0a:14:01:2c
09:03 10.20.1.1 02:42:0a:14:01:2c
09:05 10.20.1.60 02:42:0a:14:01:3c
```

```py vigia_arp.py
FIXOS = {"10.20.1.1": "02:42:0a:14:01:01"}      # roteador, anotado na instalação
donos, avisados = {}, set()

for linha in open("vizinhos.log"):
    hora, ip, placa = linha.split()
    if ip in FIXOS and placa != FIXOS[ip] and (ip, placa) not in avisados:
        avisados.add((ip, placa))
        outros = sorted(i for i, p in donos.items() if p == placa and i != ip)
        print(f"{hora} ALERTA: {ip} deveria ser {FIXOS[ip]} e agora é {placa}")
        print(f"      a mesma placa já respondia por: {', '.join(outros) or 'ninguém'}")
    donos[ip] = placa
```

O resultado:

```text saída
09:02 ALERTA: 10.20.1.1 deveria ser 02:42:0a:14:01:01 e agora é 02:42:0a:14:01:2c
      a mesma placa já respondia por: 10.20.1.44
```

A segunda linha dá o próximo passo: ir até o 10.20.1.44. Pode ser um equipamento trocado sem aviso, e pode não ser. Uma placa só respondendo por **dois** números, sendo um deles o roteador, raramente é coincidência.

## Fechar no switch

Switches gerenciáveis trazem a defesa pronta. Vem desligada:

| Recurso | Faz |
| --- | --- |
| ***DHCP snooping*** | só a porta do servidor pode distribuir endereços; guarda quem recebeu qual |
| ***Dynamic ARP Inspection*** | compara cada resposta ARP com aquela lista e descarta a falsa |
| ***Port security*** | limita quantas placas aparecem em uma porta |
| **Isolamento de clientes** | no Wi-Fi de visitas, um não fala com o outro |

Ligue nessa ordem, porque a segunda depende da primeira. Equipamentos com endereço fixo precisam de exceção, ou param.

No IPv6 não existe ARP. O papel é do *Neighbor Discovery*, com um problema parecido, e o recurso equivalente chama-se ***RA Guard***.

## Fechar no DNS

- [ ] **DNSSEC**: o dono do domínio assina, e o resolvedor confere. Uma resposta trocada é **recusada**. Ative no seu domínio e use um resolvedor que valide.
- [ ] **DNS cifrado** (DoT ou DoH) entre a máquina e o resolvedor. Protege o caminho, e não prova que a resposta é a do dono.
- [ ] Só os resolvedores da escola podem consultar fora. O resto é bloqueado na porta 53.
- [ ] Roteador com senha própria, atualizado e sem painel na internet.
- [ ] Conta do registro do domínio com MFA. Quem a toma muda a agenda na **origem**.

O DNSSEC não cifra nada e não impede erro do próprio dono. Uma assinatura vencida tira o domínio do ar para quem valida, então renove automaticamente e monitore.

## Se a agenda mentir, o que ainda segura?

O [certificado](/conceitos/certificados-tls). Você chega ao servidor errado, ele não consegue provar que é o portal, e o navegador avisa. As agendas podem falhar. Por isso a confiança mora em outra camada.

## Conferir em casa

1. Entre no painel do roteador e veja que servidores DNS estão ali. São do provedor ou os que você escolheu?
2. Compare a resposta de um nome conhecido na sua rede e na rede do celular.
3. Diferença não é prova: sites grandes respondem números diferentes por região. Olhe a quem o número pertence.

- [ ] Placa do roteador anotada e vigiada.
- [ ] *Snooping* e inspeção ligados.
- [ ] Rede de visitas separada.

> [!nao] Registro inventado
>
> O arquivo de vizinhos foi escrito para o exemplo, e as placas são fictícias. Nenhuma resposta falsa foi enviada a rede alguma. As funções do switch vêm da documentação, sem teste em equipamento.

> [!atencao] Uma etiqueta no roteador
>
> Cole nele a própria placa de rede e o DNS correto. No dia da dúvida, a comparação leva dez segundos.

## Fontes

- [ATT&CK T1557.002: ARP](https://attack.mitre.org/techniques/T1557/002/)
- [ICANN: o que é DNSSEC](https://www.icann.org/resources/pages/dnssec-what-is-it-why-important-2019-03-05-en)
- [Registro.br: DNSSEC](https://registro.br/tecnologia/dnssec/)

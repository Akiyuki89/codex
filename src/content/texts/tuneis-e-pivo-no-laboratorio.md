> [!definicao]
>
> Um **túnel** leva uma conversa **dentro** de outra. O **pivô** é usar uma máquina já alcançada como **ponte** para chegar a outras, que só ela enxerga. A técnica serve ao administrador, com a máquina de salto, e serve ao invasor.

> [!analogia] A tia que repassa recado entre os irmãos brigados
>
> Os irmãos não se falam. O portão de um é fechado para o outro. Mas a tia conversa com os dois. Basta dizer a ela: *pergunta para ele se…* E a resposta volta. O portão continua trancado, exatamente como o irmão queria. Ninguém pensou na tia.

```animacao
tia-dos-irmaos
```

## Por que funciona

As cercas de rede perguntam **de onde** vem a conexão. O banco aceita o servidor do site, e só ele. Se alguém controla o servidor do site, a conexão vem do lugar certo. A regra foi cumprida.

Daí a importância de cada servidor alcançar **somente** o que usa, e de a máquina do meio não aceitar ser ponte.

## O SSH e a ponte embutida

O SSH tem encaminhamento de portas, usado todos os dias por quem administra. Vem **ligado**. Em um servidor que não é máquina de salto, desligue:

```text sshd_config
AllowTcpForwarding no
AllowStreamLocalForwarding no
GatewayPorts no
PermitTunnel no
AllowAgentForwarding no
X11Forwarding no
```

A opção `DisableForwarding yes` faz tudo isso de uma vez. O laboratório, em `127.0.0.1`: um servidor SSH de teste e uma página “interna” na porta 8971. O pedido tenta chegar à página **através** do SSH, primeiro com a configuração comum, depois com a fechada:

```text saída
DisableForwarding no: pagina interna
DisableForwarding yes: a ponte foi recusada
refused local port forward: 
```

Com a ponte fechada, a entrada por SSH continua funcionando para quem administra. Só o repasse acabou, e o servidor **anotou** a recusa.

Um limite honesto, que o próprio manual do SSH faz: quem tem um terminal completo pode instalar outro programa de ponte. A opção corta o caminho pronto. Quem barra o resto é a **regra de saída**.

## A ponte boa

Você precisa de um lugar por onde administrar. Faça **um**, bem cuidado:

- [ ] máquina de salto só para isso, com segundo fator;
- [ ] encaminhamento permitido por lista: `PermitOpen 10.20.0.5:22 10.20.0.6:22`;
- [ ] entradas registradas fora dela;
- [ ] todos os servidores aceitam SSH **só** a partir dela.

## Reconhecer no tráfego

O conteúdo vai cifrado. A **forma** da conversa aparece no [NetFlow](/conceitos/netflow-a-conta-de-telefone-da-rede):

```py forma.py
import csv

SERVIDORES = ("web-", "bd-")
for l in csv.DictReader(open("fluxos.csv")):
    mi, env, rec, p = float(l["minutos"]), float(l["enviado_mb"]), float(l["recebido_mb"]), int(l["porta"])
    s = []
    if l["origem"].startswith(SERVIDORES) and l["destino"][0].isdigit():
        s.append("servidor chamando número de fora")
    if mi > 240:
        s.append(f"aberta por {mi / 60:.0f} h")
    if 0.5 < env / max(rec, 0.1) < 2 and env > 50:
        s.append("ida e volta parecidas")
    if p == 53 and env + rec > 10:
        s.append("DNS não carrega 125 MB")
    if s:
        print(f"{l['origem']:<8}-> {l['destino']:<14}{'; '.join(s)}")
```

O resultado:

```text saída
web-01  -> 203.0.113.80  servidor chamando número de fora; aberta por 10 h; ida e volta parecidas
lab-07  -> 198.51.100.9  DNS não carrega 125 MB
```

Navegação normal **recebe** muito e envia pouco. Uma ponte tende a ter os dois sentidos parecidos e a durar horas. Videochamada também tem essa forma, então a **origem** decide: servidor não faz videochamada.

O segundo caso é o túnel por **DNS**. Quase toda rede deixa o DNS sair. O conserto: estações só falam com o DNS da escola, e ele repassa. Quem tentar o 53 direto é barrado e anotado.

## Fechar

| Medida | Corta |
| --- | --- |
| saída por lista em cada servidor | ponte para fora |
| servidores não falam entre si sem motivo | ponte para os lados |
| DNS só pelo servidor interno | túnel por DNS |
| `DisableForwarding yes` | ponte pronta do SSH |
| lista de ferramentas de túnel comerciais bloqueadas | o atalho do colega |

A última pega gente boa. Ferramentas que publicam a porta do seu computador na internet, com um comando, abrem um buraco na rede inteira. Ofereça um jeito oficial de mostrar um trabalho.

No ATT&CK: *Protocol Tunneling* e *Proxy*.

> [!nao] Tudo na mesma máquina
>
> O túnel ligou duas portas de `127.0.0.1`, com chaves criadas e descartadas. Os fluxos são inventados. Ferramentas de pivô não foram usadas.

> [!atencao] Desenhe com setas
>
> Para cada servidor, desenhe setas para onde ele **precisa** ir. Depois compare com a regra do firewall. Onde a regra diz “qualquer”, há uma tia repassando recados.

## Fontes

- [OpenSSH: `sshd_config`](https://man.openbsd.org/sshd_config)
- [ATT&CK: tunelamento de protocolo](https://attack.mitre.org/techniques/T1572/)

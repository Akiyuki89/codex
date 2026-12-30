> [!definicao]
>
> **Monitoramento passivo** é receber uma cópia do tráfego e analisar, sem enviar nada aos equipamentos. **Linha de base** é o retrato do comportamento normal, usado para comparar.

> [!analogia] O motorista que conhece o próprio carro
>
> Ele não abre o motor a cada viagem. Só dirige e escuta. São anos do mesmo barulho, e no dia em que surge um chiado novo na curva, ele encosta. Um passageiro não teria notado nada.

```animacao
chiado-na-curva
```

## Por que só escutar

Uma varredura pergunta coisas a cada aparelho. Computadores respondem sem sentir. Um controlador de quinze anos pode travar com uma pergunta que não entende, e travar ali é parar a bomba.

A cópia do tráfego vem de dois jeitos:

| Jeito | Como é | Cuidado |
| --- | --- | --- |
| **porta espelhada** (*SPAN*) | o switch copia tudo para uma porta | em pico, pode descartar cópias |
| **TAP** | peça no cabo que divide o sinal | custa mais, precisa de parada para instalar |

A placa que recebe a cópia fica **sem endereço**. Ela só ouve.

## O laboratório

Montei uma conversa Modbus de mentira dentro de um contêiner, com endereços internos. Um programa faz o papel do CLP da bomba e responde. A tela da zeladoria (`127.0.0.20`) lê o nível, como sempre faz. No fim, o notebook da secretaria (`127.0.0.44`) faz algo diferente. Gravei tudo em `semana.pcap`.

Primeira pergunta: **quem fala com o CLP, e o que pede?**

```bash
tshark -r semana.pcap -Y 'modbus && tcp.dstport == 502' \
  -T fields -e ip.src -e modbus.func_code | sort | uniq -c
```

```text saída
     24 127.0.0.20	3
      6 127.0.0.30	3
      1 127.0.0.44	3
      1 127.0.0.44	6
```

A segunda coluna é quem falou, a terceira é o **código da função**. O 3 é *ler valores*. O 6 é *escrever um valor*. No meio de trinta e uma leituras, há uma escrita.

## Aprender o normal

Rede de escritório muda todo dia. A da fábrica repete a mesma dança por anos, e isso é um presente: dá para escrever a lista do que é esperado e avisar em qualquer coisa fora dela.

```text normal.csv
origem,funcao,quem
127.0.0.20,3,tela da zeladoria lendo
127.0.0.20,6,tela da zeladoria ajustando
127.0.0.30,3,historico lendo
```

```py compara.py
import csv, subprocess

NOMES = {"3": "ler", "6": "escrever um valor", "16": "escrever vários valores"}
normal = {(l["origem"], l["funcao"]) for l in csv.DictReader(open("normal.csv"))}

saida = subprocess.run(
    ["tshark", "-r", "semana.pcap", "-Y", "modbus && tcp.dstport == 502", "-T", "fields",
     "-e", "ip.src", "-e", "modbus.func_code", "-e", "modbus.reference_num", "-e", "modbus.data"],
    capture_output=True, text=True, check=True).stdout

vistos = set()
for linha in saida.splitlines():
    origem, funcao, registro, valor = (linha.split("\t") + ["", ""])[:4]
    if (origem, funcao) in normal or (origem, funcao) in vistos:
        continue
    vistos.add((origem, funcao))
    grave = "ALTA " if funcao != "3" else "média"
    extra = f": registro {registro} = {int(valor, 16)}" if funcao != "3" else ""
    print(f"[{grave}] {origem} nunca tinha pedido para {NOMES.get(funcao, funcao)}{extra}")
```

O resultado:

```text saída
[média] 127.0.0.44 nunca tinha pedido para ler
[ALTA ] 127.0.0.44 nunca tinha pedido para escrever um valor: registro 7 = 900
```

Dois avisos. O notebook nunca tinha falado com o CLP, e ainda **mudou o limite para 900**, a troca do [artigo anterior](/conceitos/scada-e-clp-quando-o-ataque-mexe-no-mundo) que fazia a caixa transbordar.

A linha de base se faz com semanas de escuta, mostrando a lista a quem opera: *“isto aqui é normal?”*. Um invasor que já esteja lá entra na lista se ninguém perguntar.

## O que merece aviso

| Sinal | Por quê |
| --- | --- |
| máquina nova falando com o CLP | quase nunca acontece sem ordem de serviço |
| escrita vinda de quem só lia | muda o mundo físico |
| programa do CLP lido ou trocado | só ocorre em manutenção |
| CLP reiniciado ou fora do modo RUN | alguém está mexendo |
| valor impossível para a física | nível que sobe com a bomba desligada |
| CLP procurando a internet | ele não tem motivo |

O penúltimo é o melhor de todos. **O sensor e a física têm que concordar.** Foi isso que o Stuxnet escondeu, e um segundo medidor, independente, teria mostrado.

Ferramentas prontas fazem essa leitura em grande escala: Zeek e Suricata entendem vários protocolos industriais, e há produtos só para isso.

## Quando o aviso toca

Aqui a resposta é diferente da do escritório. **Não desligue a máquina por conta própria.** Isolar um computador é rotina. Isolar um CLP no meio do processo pode ser pior que o ataque.

- [ ] Ligar para a operação antes de tocar em qualquer coisa.
- [ ] Perguntar: *há manutenção agora?*
- [ ] Se não há: passar para o modo manual, com quem opera no comando.
- [ ] Cortar o **acesso de fora** (o modem, o escritório), e não a máquina.
- [ ] Guardar a captura e o programa atual do CLP.
- [ ] Comparar o programa com a cópia boa antes de religar.

> [!nao] O exemplo é de laboratório
>
> Os pacotes foram criados por mim, entre endereços internos. Em uma planta real, combine a instalação da escuta com a operação e com o fabricante.

> [!atencao] Comece pelas escritas
>
> Se só der para vigiar uma coisa, vigie quem escreve. Em muitas plantas são duas ou três máquinas, e a lista cabe em um cartão.

## Fontes

- [NIST SP 800-82 Rev. 3](https://csrc.nist.gov/pubs/sp/800/82/r3/final)
- [Wireshark: campos do Modbus](https://www.wireshark.org/docs/dfref/m/modbus.html)
- [MITRE ATT&CK for ICS](https://attack.mitre.org/matrices/ics/)

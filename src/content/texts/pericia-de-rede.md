> [!definicao]
>
> **Perícia de rede** é reconstruir o que passou pela rede, a partir do que foi gravado. Há dois tipos de gravação: o **fluxo**, um resumo por conversa, e a **captura** (arquivo `.pcap`), com os pacotes inteiros.

> [!analogia] Os envelopes na portaria
>
> O porteiro anota: “apartamento 31, carta para o banco, 9h”. Não leu a carta, e já sabe bastante. Em um dia, viu o 31 mandar um envelope **a cada dez minutos**, sempre igual, para o mesmo endereço. Gente não escreve assim.

```animacao
envelopes-na-portaria
```

## O que você tem?

| Fonte | Guarda | Dura |
| --- | --- | --- |
| fluxo (NetFlow, firewall) | quem, quando, quantos bytes | meses |
| DNS | que nomes foram pedidos | semanas |
| proxy | endereços completos, usuário | semanas |
| captura completa | tudo | horas ou dias, porque é enorme |

Se ninguém gravou, não há perícia de rede. Decida **hoje** o que se grava, e por quanto tempo.

## Um caso

Dezesseis segundos de tráfego de um laboratório, gravados na própria máquina. Tudo se passa em `127.0.0.1`:

### Primeiro, o tamanho do problema

```bash
capinfos -c -u -d caso.pcapng
```

```text saída
Number of packets:   170
Data size:           70 kB
Capture duration:    16.014142900 seconds
```

### Depois, o que foi pedido

```bash
tshark -r caso.pcapng -Y http.request -T fields \
  -e http.user_agent -e http.request.uri | sort | uniq -c
```

```text saída
      3 Mozilla/5.0	/
      1 Mozilla/5.0	/index.html
      1 Mozilla/5.0	/relatorio.csv
      9 atualiza/1.0	/pulso/oi
```

Alguém navegando e um tal `atualiza/1.0`, que pede sempre a mesma coisa. Aquele nome é escrito pelo **programa**, e pode mentir.

### Quanto tempo entre um e outro?

```py ritmo.py
import subprocess
from collections import defaultdict
from statistics import mean, pstdev

linhas = subprocess.run(
    ["tshark", "-r", "caso.pcapng", "-Y", "http.request", "-T", "fields", "-e", "http.user_agent", "-e", "frame.time_epoch"],
    capture_output=True, text=True).stdout.splitlines()

horas = defaultdict(list)
for linha in linhas:
    quem, quando = linha.split("\t")
    horas[quem].append(float(quando))

for quem, h in horas.items():
    vaos = [b - a for a, b in zip(h, h[1:])]
    print(f"{quem:<13} {len(h)} pedidos  vão médio {mean(vaos):.1f} s  variação {pstdev(vaos) / mean(vaos):.0%}")
```

O resultado:

```text saída
atualiza/1.0  9 pedidos  vão médio 2.0 s  variação 0%
Mozilla/5.0   5 pedidos  vão médio 2.8 s  variação 66%
```

Pessoas são irregulares. O outro é um **relógio**. Em um caso real, esse ritmo sugere um programa avisando a alguém que está vivo, o que se chama ***beacon***. Também pode ser só um atualizador. Muitos programas honestos têm ritmo.

### Recuperar o que passou

Sem criptografia, o arquivo inteiro está na captura:

```bash
tshark -r caso.pcapng -q --export-objects http,extraidos
sha256sum extraidos/relatorio.csv site/relatorio.csv
```

```text saída
b8098fa0aa7e0d6fc92dc046  extraidos/relatorio.csv
b8098fa0aa7e0d6fc92dc046  site/relatorio.csv
```

Mesmo hash. Dá para afirmar **exatamente** o que saiu.

:::perigo
Os objetos extraídos de um caso real podem ser maliciosos. Extraia em uma máquina isolada, e não abra.
:::

## Quase tudo é criptografado

Hoje, o normal é ver [TLS](/conceitos/aperto-de-maos-do-tls-1-3), e o conteúdo não aparece. Ainda restam:

- os endereços e os horários;
- o tamanho em cada direção: 48 MB **saindo** à noite dizem muito;
- o nome do site, no início da conexão (SNI), se não estiver protegido;
- as consultas DNS, se passam pelo seu servidor.

Para ver o conteúdo, procure nas **pontas**: o servidor e o computador têm os registros deles.

## Cuidados com a lei

Capturar tráfego é ouvir conversa. Na rede da empresa, precisa de política avisada, motivo e autorização. Na rede dos outros, sem ordem judicial, é **crime** no Brasil (Lei 9.296/1996). Uma captura inteira traz dados de quem não tem nada a ver com o caso: filtre cedo.

## Roteiro

- [ ] Hash da captura e fuso do gravador
- [ ] Onde estava o gravador? O que **não** passava por ali?
- [ ] Conversas maiores e mais longas
- [ ] Nomes DNS raros ou recém-criados
- [ ] Ritmos regulares
- [ ] Objetos, em máquina isolada
- [ ] Cruzar com os registros das pontas

> [!nao] Endereço não é pessoa
>
> Atrás de um IP pode haver uma escola inteira, por causa do [NAT](/conceitos/nat). Sem o registro interno daquele horário, ele só aponta para o prédio.

> [!atencao] Guarde os fluxos por um ano
>
> Eles ocupam pouco e respondem a pergunta que sempre aparece: “isso já acontecia **antes**?”.

> [!definicao]
>
> Um **indicador** (IOC, *indicator of compromise*) é um dado que, se encontrado em uma máquina, sugere que aquele programa passou por ali: um hash, um nome de arquivo, um endereço. **Extrair** é tirar da análise o que outra pessoa pode **procurar**, sem precisar entender a amostra.

> [!analogia] O retrato falado
>
> A testemunha descreve quem levou a bicicleta: “usava tênis”. Metade do bairro usa. “Mancava da perna esquerda e assobiava sempre a mesma música.” Agora sim. Um bom retrato junta o que é **só dele**, e avisa que a jaqueta vermelha ele pode trocar amanhã.

```animacao
retrato-de-quem-levou
```

## O que serve

| Tipo | Da nossa amostra | Dura |
| --- | --- | --- |
| hash | do arquivo `leitor` | até a próxima compilação |
| endereço | `127.0.0.1:8099` (no laboratório) | dias |
| domínio | `pulso.exemplo.invalid` | semanas |
| arquivo criado | `saida/.leitor.conf` | meses |
| jeito de se apresentar | `LeitorRapido/3.0` | meses |
| comportamento | grava marca escondida e avisa por HTTP | anos |

É a [pirâmide da dor](/conceitos/piramide-da-dor): quanto mais abaixo na tabela, mais trabalho dá ao invasor mudar.

## Tirar com um programa

O relatório abaixo traz um endereço de exemplo no lugar do nosso `127.0.0.1`. O programa o lê, separa por tipo e **descarta** o que pertence ao sistema:

```text analise.txt
sha256 f8a7ceeb2d7c5b0313307611643d49ef2b59c5409bbc76c84f090628b1d2304c
arquivos vistos: /lib/x86_64-linux-gnu/libc.so.6, saida/.leitor.conf, /etc/ld.so.cache
conexões: 203.0.113.77:8099, 10.0.8.1:53
nomes: pulso.exemplo.invalid, www.microsoft.com
agente: LeitorRapido/3.0
```

```py extrai.py
import csv
import ipaddress
import re
import sys

texto = open("analise.txt", encoding="utf-8").read()
CONHECIDOS = {"www.microsoft.com", "ocsp.digicert.com"}
DO_SISTEMA = ("/lib/", "/usr/", "/etc/ld.so")

achados = []

def poe(tipo, valor, confianca, motivo):
    achados.append((tipo, valor, confianca, motivo))

for h in re.findall(r"\b[0-9a-f]{64}\b", texto):
    poe("sha256", h, "alta", "a própria amostra")

for ip in re.findall(r"\b(?:\d{1,3}\.){3}\d{1,3}\b", texto):
    if ipaddress.ip_address(ip) not in ipaddress.ip_network("10.0.0.0/8"):
        poe("ip", ip.replace(".", "[.]"), "média", "pode mudar de dono")

for nome in re.findall(r"\b(?:[a-z0-9-]+\.)+(?:invalid|example|com|net|org)\b", texto):
    if nome not in CONHECIDOS:
        poe("dominio", nome.replace(".", "[.]"), "alta", "estava cifrado na amostra")

for arq in re.findall(r"(?:/|\b\w+/)[\w./-]+", texto.split("conexões")[0].split("vistos:")[1]):
    if not arq.startswith(DO_SISTEMA):
        poe("arquivo", arq, "alta", "criado ao rodar")

for ag in re.findall(r"agente: (\S+)", texto):
    poe("user_agent", ag, "alta", "não é de navegador nenhum")

csv.writer(sys.stdout, lineterminator="\n").writerows([("tipo", "valor", "confianca", "motivo"), *achados])
```

O resultado:

```text saída
tipo,valor,confianca,motivo
sha256,f8a7ceeb2d7c5b0313307611643d49ef2b59c5409bbc76c84f090628b1d2304c,alta,a própria amostra
ip,203[.]0[.]113[.]77,média,pode mudar de dono
dominio,pulso[.]exemplo[.]invalid,alta,estava cifrado na amostra
arquivo,saida/.leitor.conf,alta,criado ao rodar
user_agent,LeitorRapido/3.0,alta,não é de navegador nenhum
```

Cinco indicadores. Ficaram **de fora** a biblioteca do sistema, o DNS da rede e o site da Microsoft.

## O erro que para a empresa

Imagine bloquear o hash de uma biblioteca que todo Linux tem, ou o endereço de um serviço de nuvem usado por milhares de sites. Já aconteceu, e muitas vezes. Antes de publicar um indicador, pergunte:

- [ ] Aparece em uma máquina **limpa**?
- [ ] O endereço é compartilhado com sites honestos?
- [ ] É uma pasta ou arquivo que outros programas usam?
- [ ] É um site que a amostra só usa para testar a internet?

## Escrever sem virar link

Um endereço malicioso em um e-mail vira **link**, e alguém clica. Por isso o costume:

```text
pulso[.]exemplo[.]invalid
hxxp://pulso[.]exemplo[.]invalid/oi
```

Isso se chama *defang*, “tirar os dentes”. Quem for usar em uma ferramenta devolve os pontos.

## Dizer o contexto

“Bloqueiem este IP” é pouco. Um indicador útil leva cinco informações:

| Campo | Exemplo |
| --- | --- |
| o que é | domínio usado para aviso regular |
| de onde | análise da amostra f8a7ceeb… |
| confiança | alta |
| validade | rever em 60 dias |
| o que fazer | alertar; não bloquear antes de ver quem usa |

## Procurar para trás

O maior valor não é o bloqueio de amanhã. É a resposta de **ontem**: alguma máquina já falou com esse nome? Procure no DNS, no proxy e nos registros dos últimos meses. Se achar, é um [incidente](/conceitos/confirmar-um-incidente).

## Entregar

- Para as ferramentas: CSV, ou STIX por uma plataforma como o [MISP](/conceitos/misp-stix-e-taxii).
- Para a detecção: uma regra [Sigma](/conceitos/regras-de-deteccao-com-sigma) para o comportamento e uma [YARA](/conceitos/escrever-yara-que-nao-erra) para o arquivo.
- Para as pessoas: um parágrafo.

> [!nao] Mil indicadores valem menos que dez
>
> Listas enormes, sem contexto e sem validade, geram alarme falso até ninguém mais olhar. Publique os que você defenderia em uma conversa.

> [!atencao] Descreva o comportamento em uma frase
>
> “Processo sem assinatura que grava arquivo oculto na própria pasta e, em seguida, faz pedido HTTP com agente próprio.” A versão 4 também vai obedecer.

> [!definicao]
>
> Nesta **missão** você junta os registros de um servidor web, do Linux onde ele roda e do controlador de domínio do Windows. **Movimentação lateral** é quando alguém que entrou em uma máquina usa o que achou ali para chegar a outra.

> [!analogia] As três câmeras da galeria
>
> A da entrada viu um boné vermelho. A do corredor viu alguém de costas às dez e cinco. A da joalheria mostra uma mão. Cada vigia olhou só a sua tela e foi almoçar. Coloque as três fitas lado a lado, com a mesma hora, e o boné caminha da rua até o cofre.

```animacao
tres-cameras-da-galeria
```

## O que chegou à sua mesa

O portal tem uma página de anexos. Às 10h, Caio reclamou de lentidão. Ninguém viu nada de errado, cada um no seu sistema. As três equipes mandaram isto:

```text web.log
198.51.100.23 [14/Jan/2027:12:41:02 +0000] "GET /portal/anexos HTTP/1.1" 200 5120
198.51.100.23 [14/Jan/2027:12:44:37 +0000] "POST /portal/anexos/enviar HTTP/1.1" 200 88
198.51.100.23 [14/Jan/2027:12:45:10 +0000] "GET /anexos/foto-turma.php HTTP/1.1" 200 41
10.20.1.31 [14/Jan/2027:12:47:55 +0000] "GET /portal/notas HTTP/1.1" 200 8841
198.51.100.23 [14/Jan/2027:12:49:20 +0000] "POST /anexos/foto-turma.php HTTP/1.1" 200 2210
```

```text servidor.log
2027-01-14T09:49:21-03:00 srv-web uid=www-data exec=/usr/bin/id
2027-01-14T09:51:02-03:00 srv-web uid=www-data open=/var/www/portal/config/ldap.php
2027-01-14T09:55:00-03:00 srv-web uid=root exec=/usr/sbin/logrotate
```

```text dominio.jsonl
{"UtcTime":"2027-01-14 12:30:11","EventID":4624,"Conta":"svc-portal","Origem":"10.20.5.10","Tipo":3,"Destino":"dc-01"}
{"UtcTime":"2027-01-14 12:58:40","EventID":4624,"Conta":"svc-portal","Origem":"10.20.5.10","Tipo":10,"Destino":"srv-arquivos"}
{"UtcTime":"2027-01-14 13:04:15","EventID":4728,"Conta":"svc-portal","Alvo":"svc-portal","Grupo":"Domain Admins","Destino":"dc-01"}
{"UtcTime":"2027-01-14 13:06:30","EventID":4624,"Conta":"svc-portal","Origem":"10.20.5.10","Tipo":3,"Destino":"dc-01"}
```

Antes de continuar, tente: **qual é a primeira linha estranha?**

## Passo 1: um relógio só

O servidor web está em horário universal, o Linux no de Brasília, o Windows em universal com outro formato. Lidos assim, o servidor parece agir três horas antes do site. Convertemos tudo:

```py linha.py
import json
import re
from datetime import datetime, timedelta, timezone

BR = timezone(timedelta(hours=-3))
fatos = []

for l in open("web.log"):
    ip, quando, pedido, status = re.match(r'(\S+) \[(.+?)\] "(.+?) HTTP.*?" (\d+)', l).groups()
    fatos.append((datetime.strptime(quando, "%d/%b/%Y:%H:%M:%S %z"), "site", f"{ip} {pedido}"))

for l in open("servidor.log"):
    quando, _, quem, acao = l.split(maxsplit=3)
    fatos.append((datetime.fromisoformat(quando), "servidor", f"{quem} {acao.strip()}"))

NOMES = {4624: "entrou", 4728: "adicionado ao grupo"}
for l in open("dominio.jsonl"):
    e = json.loads(l)
    quando = datetime.fromisoformat(e["UtcTime"]).replace(tzinfo=timezone.utc)
    extra = e.get("Grupo") or f"{e['Destino']} (tipo {e['Tipo']}) de {e['Origem']}"
    fatos.append((quando, "domínio", f"{e['Conta']} {NOMES[e['EventID']]} {extra}"))

for quando, onde, texto in sorted(fatos):
    print(f"{quando.astimezone(BR):%H:%M:%S}  {onde:<9} {texto}")
```

O resultado:

```text saída
09:30:11  domínio   svc-portal entrou dc-01 (tipo 3) de 10.20.5.10
09:41:02  site      198.51.100.23 GET /portal/anexos
09:44:37  site      198.51.100.23 POST /portal/anexos/enviar
09:45:10  site      198.51.100.23 GET /anexos/foto-turma.php
09:47:55  site      10.20.1.31 GET /portal/notas
09:49:20  site      198.51.100.23 POST /anexos/foto-turma.php
09:49:21  servidor  uid=www-data exec=/usr/bin/id
09:51:02  servidor  uid=www-data open=/var/www/portal/config/ldap.php
09:55:00  servidor  uid=root exec=/usr/sbin/logrotate
09:58:40  domínio   svc-portal entrou srv-arquivos (tipo 10) de 10.20.5.10
10:04:15  domínio   svc-portal adicionado ao grupo Domain Admins
10:06:30  domínio   svc-portal entrou dc-01 (tipo 3) de 10.20.5.10
```

Leia de cima para baixo. Os pedaços viraram uma frase.

## Passo 2: contar a história

1. **9h30** O portal consulta o domínio com a conta `svc-portal`. Normal, acontece todo dia. Guarde como é o normal: tipo 3 (rede), destino `dc-01`.
2. **9h44** Um endereço de fora envia um anexo. **9h45** O mesmo endereço abre `foto-turma.php`. Uma foto não termina em `.php`, e um arquivo enviado por visitante **não deveria ser executado**.
3. **9h49** O usuário do site, `www-data`, roda um programa. Sites leem arquivos, raramente rodam `id`.
4. **9h51** O mesmo usuário lê `ldap.php`. Ali mora a senha da `svc-portal`.
5. **9h58** A `svc-portal` entra em outro servidor com **tipo 10**, que é área de trabalho remota. Uma conta de programa abriu uma sessão de gente.
6. **10h04** A conta se coloca em *Domain Admins*, o grupo que manda em tudo.

O *logrotate* das 9h55 e a consulta de notas das 9h47 são rotina. Saber descartar também é resposta.

Vinte minutos, do anexo ao domínio inteiro.

## Passo 3: por que deu certo

Nenhuma etapa precisou de falha secreta. Cada uma usou uma permissão que sobrava:

| Hora | O que permitiu | O que teria cortado |
| --- | --- | --- |
| 9h45 | pasta de anexos executa programas | guardar anexos fora do site, sem execução |
| 9h49 | o site pode rodar qualquer coisa | contêiner enxuto, bloqueio do sistema |
| 9h51 | senha em arquivo legível pelo site | cofre, e uma conta que só consulte |
| 9h58 | conta de serviço entra em qualquer máquina | proibir entrada interativa e limitar de onde ela vem |
| 9h58 | o servidor web alcança o de arquivos | [segmentação](/conceitos/segmentacao-de-rede) |
| 10h04 | a conta de serviço podia mexer em grupos | delegar só leitura |

A quinta linha é a mais barata: o servidor web não tem motivo para falar com o de arquivos.

## Passo 4: a detecção que faltou

Olhe para o normal do item 1. A `svc-portal` sempre faz a mesma coisa, o que torna fácil avisar quando ela muda:

```py regra.py
import json

NORMAL = {"svc-portal": {"tipos": {3}, "destinos": {"dc-01"}}}

for l in open("dominio.jsonl"):
    e = json.loads(l)
    n = NORMAL.get(e["Conta"])
    if e["EventID"] == 4728:
        print(f"CRÍTICO  {e['UtcTime'][11:]}  {e['Alvo']} entrou em {e['Grupo']}")
    elif n and (e["Tipo"] not in n["tipos"] or e["Destino"] not in n["destinos"]):
        print(f"ALTO     {e['UtcTime'][11:]}  {e['Conta']} fora do costume: {e['Destino']}, tipo {e['Tipo']}")
```

O resultado:

```text saída
ALTO     12:58:40  svc-portal fora do costume: srv-arquivos, tipo 10
CRÍTICO  13:04:15  svc-portal entrou em Domain Admins
```

O primeiro aviso sairia às 9h58, cinco minutos **antes** de o domínio cair. Cinco minutos bastam para bloquear uma conta.

A última entrada, das 10h06, não aparece, porque tem cara de normal. Depois que alguém vira administrador, as regras de comportamento ficam cegas.

## Passo 5: o que fazer agora

- [ ] Bloquear a `svc-portal` e tirá-la do grupo. O portal vai parar, e isso é aceitável.
- [ ] Isolar o servidor web e o de arquivos **sem desligar**, para guardar a memória.
- [ ] Procurar outras contas criadas ou promovidas depois das 9h58.
- [ ] Tratar o domínio como tomado: trocar as contas privilegiadas e, com ajuda de especialista, a senha da `krbtgt`, duas vezes.
- [ ] Ver o que foi lido no servidor de arquivos e avaliar o aviso à ANPD.
- [ ] Só então consertar a página de anexos e religar.

A ordem está em [conter sem destruir as provas](/conceitos/conter-sem-destruir-as-provas).

> [!nao] Os registros são inventados
>
> Foram simplificados para caber na tela, e o conteúdo do arquivo enviado não aparece porque não ajuda a defender. Para investigar conjuntos completos, procure os laboratórios de defesa do TryHackMe e do Hack The Box.

> [!atencao] Peça o normal antes do estranho
>
> A pergunta que resolveu a missão foi “o que esta conta costuma fazer?”. Escreva a resposta para as suas dez contas de serviço, hoje, com calma.

## Fontes

- [Microsoft: evento 4624, com os tipos de entrada](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4624)
- [OWASP: envio de arquivos com segurança](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)

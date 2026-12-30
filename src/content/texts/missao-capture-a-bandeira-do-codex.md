> [!definicao]
>
> **Capture a bandeira** (*CTF*) é um jogo em que cada desafio resolvido entrega uma **bandeira**, um texto curto que prova que você chegou lá. Neste, as bandeiras se escondem em registros, resumos e permissões.

> [!analogia] A gincana de sábado
>
> Cinco envelopes espalhados pela escola. Cada um traz uma pergunta que se responde olhando com atenção para coisas que estão ali todo dia. Quem corre muito passa pela pista. Quem para e lê o quadro de avisos chega primeiro.

```animacao
gincana-de-sabado
```

## Montar o tabuleiro

Crie uma pasta vazia e salve este programa. Ele só escreve arquivos de texto dentro da pasta `ctf`. Leia antes de rodar, como todo código que vem da internet:

```py montar.py
import base64
import hashlib
import json
import os
import random

random.seed(2027)                       # todo mundo recebe o mesmo tabuleiro
os.makedirs("ctf/site", exist_ok=True)

# 1. o registro de entradas
contas = ["lia", "beto", "davi", "duda", "caio"]
linhas = []
for i in range(400):
    h = f"{8 + i // 50:02d}:{(i % 50) * 60 // 50:02d}"
    linhas.append(f"{h} 10.20.1.{random.randint(10, 60)} {random.choice(contas)} {random.choice(['ok'] * 9 + ['falha'])}")
for n, i in enumerate(range(120, 148)):
    linhas[i] = linhas[i][:5] + f" 192.0.2.88 {contas[n % 5]} falha"
linhas[148] = linhas[148][:5] + " 192.0.2.88 davi ok"
open("ctf/1-entradas.log", "w").write("\n".join(linhas) + "\n")

# 2. arquivos do site e a lista de resumos feita ontem
lista = []
for i in range(1, 31):
    nome, texto = f"pagina-{i:02d}.html", f"<h1>Página {i}</h1>\n"
    lista.append(f"{hashlib.sha256(texto.encode()).hexdigest()}  {nome}")
    if i == 17:
        texto += "<!-- mudou depois de ontem -->\n"
    open(f"ctf/site/{nome}", "w").write(texto)
open("ctf/2-resumos.sha256", "w").write("\n".join(lista) + "\n")

# 3. um bilhete codificado, camada sobre camada
recado = "a senha do cofre fica com a Eva"
for _ in range(3):
    recado = base64.b64encode(recado.encode()).decode()
open("ctf/3-bilhete.txt", "w").write(recado + "\n")

# 4. três crachás digitais (JWT) e só um que o portal deveria aceitar
def parte(d):
    return base64.urlsafe_b64encode(json.dumps(d).encode()).decode().rstrip("=")

crachas = [("A", "HS256", 1799000000, "portal-escola"), ("B", "none", 1893456000, "portal-escola"),
           ("C", "HS256", 1893456000, "portal-escola"), ("D", "HS256", 1893456000, "outra-escola")]
with open("ctf/4-crachas.txt", "w") as f:
    for nome, alg, exp, aud in crachas:
        f.write(f"{nome} {parte({'alg': alg, 'typ': 'JWT'})}.{parte({'sub': 'lia', 'aud': aud, 'exp': exp})}.assinatura\n")

# 5. a lista de permissões de um servidor
modos = ["-rw-r-----", "-rw-r--r--", "-rwxr-x---", "-rw-------"]
perm = [f"{random.choice(modos)} root root /etc/app/item-{i:02d}.conf" for i in range(40)]
perm[23] = "-rwxrwxrwx root root /etc/cron.daily/copia-de-seguranca"
open("ctf/5-permissoes.txt", "w").write("\n".join(perm) + "\n")
print("tabuleiro pronto em ctf/")
```

O resultado:

```text saída
tabuleiro pronto em ctf/
1-entradas.log
2-resumos.sha256
3-bilhete.txt
4-crachas.txt
5-permissoes.txt
site
```

## Os cinco envelopes

**1. O insistente.** Alguém tentou várias contas a partir do mesmo endereço, até acertar uma. *Bandeira: a conta que caiu.*

**2. O intruso no site.** Ontem alguém guardou os resumos de todas as páginas. Hoje uma está diferente. *Bandeira: o nome do arquivo.*

**3. O bilhete enrolado.** O texto parece um segredo cifrado, e não é. *Bandeira: o nome da pessoa citada.*

**4. Os quatro crachás.** O portal da escola recebeu quatro. Agora é 30 de dezembro de 2026, 12h UTC, ou `1798632000` em segundos. Suponha que as assinaturas dos que dizem HS256 já foram conferidas. *Bandeira: as letras dos que devem ser aceitos, em ordem, sem espaço.*

**5. A tarefa perigosa.** Uma das linhas deixa qualquer usuário do servidor virar dono dele em menos de um dia. *Bandeira: o caminho completo.*

## Conferir

O programa guarda só o resumo de cada resposta, para você não ver sem querer:

```py
RUN cat conferir.py
```

Usa-se assim, com o número do desafio e a resposta. Aqui, um chute errado:

```bash
python3 conferir.py 1 beto
```

```text saída
ainda não
```

Pare aqui e jogue. O resto da página tem as dicas e, depois, as soluções.

## Dicas

1. Conte falhas por endereço. Depois veja o que o campeão fez por último.
2. O `sha256sum` tem uma opção para conferir uma lista inteira.
3. Letras, números e um `=` no fim lembram Base64. E uma camada pode esconder outra.
4. Um JWT são três partes separadas por ponto, e as duas primeiras são legíveis. Confira o algoritmo, a validade e para quem ele foi feito.
5. Que letras querem dizer “qualquer um pode escrever”? E quem executa o que está naquela pasta?

## Soluções

:::perigo
Daqui para baixo estão as respostas.
:::

**1.** Um endereço tem dezenas de falhas em contas diferentes, o desenho do *password spraying*:

```bash
awk '$4=="falha"{n[$2]++} END{for(i in n) if(n[i]>10) print n[i], i}' ctf/1-entradas.log
grep '192.0.2.88' ctf/1-entradas.log | grep ' ok$'
```

```text saída
28 192.0.2.88
10:57 192.0.2.88 davi ok
```

**2.** A conferência da lista mostra só o que não bate:

```bash
cd ctf/site && sha256sum --quiet -c ../2-resumos.sha256
```

```text saída
pagina-17.html: FAILED
sha256sum: WARNING: 1 computed checksum did NOT match
```

**3.** Três voltas. Codificar muda a roupa do texto e não o tranca:

```bash
base64 -d ctf/3-bilhete.txt | base64 -d | base64 -d; echo
```

```text saída
a senha do cofre fica com a Eva
```

**4.** Abrindo as duas primeiras partes de cada um:

```py crachas.py
import base64
import json

AGORA = 1798632000
for linha in open("ctf/4-crachas.txt"):
    nome, jwt = linha.split()
    cab, corpo = (json.loads(base64.urlsafe_b64decode(p + "=" * (-len(p) % 4))) for p in jwt.split(".")[:2])
    problemas = []
    if cab["alg"] != "HS256":
        problemas.append("algoritmo " + cab["alg"])
    if corpo["exp"] <= AGORA:
        problemas.append("vencido")
    if corpo["aud"] != "portal-escola":
        problemas.append("feito para " + corpo["aud"])
    print(nome, "recusar: " + ", ".join(problemas) if problemas else "aceitar")
```

O resultado:

```text saída
A aceitar
B recusar: algoritmo none
C aceitar
D recusar: feito para outra-escola
```

O B é o clássico: `alg: none` quer dizer “sem assinatura, confie em mim”. Quem achou que o A estava vencido olhou o número por alto. Ele vence dias depois da data do desafio.

**5.** O `w` na última trinca deixa todos escreverem:

```bash
grep -E '^-.......w' ctf/5-permissoes.txt
```

```text saída
-rwxrwxrwx root root /etc/cron.daily/copia-de-seguranca
```

O que está em `cron.daily` é executado pelo **root** uma vez por dia. Quem pode editar esse arquivo escolhe o que o root vai fazer amanhã. O conserto é `chmod 755`.

Conferindo as cinco:

```text saída
CODEX{1-capturada}
CODEX{2-capturada}
CODEX{3-capturada}
CODEX{4-capturada}
CODEX{5-capturada}
```

## Depois da gincana

- [ ] Escreva como resolveu cada um, em três linhas. É o seu primeiro *write-up*.
- [ ] Troque a semente em `montar.py` e desafie alguém.
- [ ] Crie o sexto envelope, com algo que você aprendeu nesta trilha.

Para continuar, com alvos feitos para isso, há a TryHackMe, o Hack The Box e a Web Security Academy da PortSwigger. As regras de cada um estão [neste artigo](/conceitos/tryhackme-hack-the-box-e-ctfs).

> [!nao] Endereços de mentira
>
> `192.0.2.88` pertence a uma faixa reservada para documentação. Não há ninguém ali, e nada neste jogo toca na rede.

> [!atencao] O segundo lugar ensina mais
>
> Se resolveu tudo em dez minutos, explique o 4 para quem nunca viu um JWT. Se você conseguir, aprendeu de verdade.

## Fontes

- [RFC 8725: boas práticas para JWT](https://www.rfc-editor.org/rfc/rfc8725)
- [RFC 5737: endereços reservados para documentação](https://www.rfc-editor.org/rfc/rfc5737)

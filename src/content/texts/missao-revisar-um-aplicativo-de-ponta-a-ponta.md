> [!definicao]
>
> Nesta **missão** você recebe o material de um aplicativo inventado, faz quatro exames e escreve um **parecer** com uma decisão clara. O trabalho termina em uma recomendação, e não em uma lista.

> [!analogia] O engenheiro na véspera da festa junina
>
> A quermesse abre amanhã. O engenheiro olha o palco, a fiação, a cobertura e a saída. Acha quatro coisas. Duas são *não abre assim*: a saída trancada e o fio na chuva. As outras são *arrume na semana que vem*. Se dissesse só “há problemas”, ninguém saberia o que fazer às dez da noite.

```animacao
vespera-da-quermesse
```

## O material

Quatro arquivos, um para cada parte do [teste de aplicativo](/conceitos/como-se-testa-um-aplicativo-de-celular):

```text saída
== pacote.json
{"exported":[".Inicio",".PainelInterno"],"debuggable":false,"permissoes":["INTERNET","CAMERA","READ_CONTACTS"],"textos":["https://api.escola.example/v2","mapa_publica_EXEMPLO"]}
== rede.json
{"cleartext":false,"confia_user_fora_do_debug":false,"dominios":{"api.escola.example":["aluno","turma"],"medidas.terceiro.example":["aparelho","nome"]}}
== aparelho.json
{"depois_de_sair":["cache/resposta-12.json"],"token_em_texto":false,"flag_secure":false}
== api.json
[{"rota":"GET /v2/alunos/{id}","dono":200,"outra_conta":404},{"rota":"GET /v2/alunos/{id}/foto","dono":200,"outra_conta":200},{"rota":"PATCH /v2/perfil campo papel","dono":400,"outra_conta":404}]
```

**Pare e leia.** Antes de seguir, escreva no papel: publica ou não? Por quê?

## O parecer automático

O programa aplica critérios **combinados antes**. É isso que evita a discussão na quinta à noite:

```py parecer.py
import json

le = lambda n: json.load(open(n + ".json"))
p, r, a, api = le("pacote"), le("rede"), le("aparelho"), le("api")
NOSSOS, TELAS, PRECISA = (".escola.example",), {".Inicio"}, {"INTERNET", "CAMERA"}
achados = []

def acha(trava, parte, texto):
    achados.append((trava, parte, texto))

for t in api:
    if t["outra_conta"] < 400:
        acha(True, "API", f"{t['rota']}: outra conta recebe {t['outra_conta']}")
if p["debuggable"]:
    acha(True, "pacote", "modo de teste ligado")
for tela in set(p["exported"]) - TELAS:
    acha(True, "pacote", f"tela {tela} aberta para outros apps")
for x in sorted(set(p["permissoes"]) - PRECISA):
    acha(False, "pacote", f"permissão sem motivo: {x}")
if r["cleartext"] or r["confia_user_fora_do_debug"]:
    acha(True, "rede", "HTTPS enfraquecido")
for d, campos in r["dominios"].items():
    if not d.endswith(NOSSOS) and set(campos) & {"nome", "aluno", "email", "localizacao"}:
        acha(True, "privacidade", f"{d} recebe {', '.join(campos)}")
if a["token_em_texto"]:
    acha(True, "aparelho", "token sem cifra")
for f in a["depois_de_sair"]:
    acha(False, "aparelho", f"sobra depois de sair: {f}")
if not a["flag_secure"]:
    acha(False, "aparelho", "miniatura da tela mostra notas")

for trava, parte, texto in sorted(achados, key=lambda x: not x[0]):
    print(f"{'TRAVA ' if trava else 'espera'} {parte:<12}{texto}")
print("\nparecer:", "NÃO PUBLICAR" if any(x[0] for x in achados) else "publicar")
```

O resultado:

```text saída
TRAVA  API         GET /v2/alunos/{id}/foto: outra conta recebe 200
TRAVA  pacote      tela .PainelInterno aberta para outros apps
TRAVA  privacidade medidas.terceiro.example recebe aparelho, nome
espera pacote      permissão sem motivo: READ_CONTACTS
espera aparelho    sobra depois de sair: cache/resposta-12.json
espera aparelho    miniatura da tela mostra notas

parecer: NÃO PUBLICAR
```

Três travam. Compare com o seu papel. A foto dos alunos aberta para qualquer conta é o achado do dia, e estava em uma linha com dois números `200`.

O mapa não apareceu na lista, e está certo: aquela chave só identifica o app.

## Escrever para quem decide

A Marta não vai ler o programa. Ela precisa de meia página:

> **Recomendo adiar a publicação em três dias.**
>
> Hoje, qualquer responsável com conta consegue abrir a foto de qualquer aluno. Além disso, uma empresa de estatísticas recebe o nome da criança, e uma tela interna pode ser aberta por outros aplicativos.
>
> Os três consertos são pequenos. O Leo estima dois dias, e o terceiro é para repetir a revisão. Outros três itens podem ficar para a versão seguinte.
>
> **Não verificamos** o aplicativo de iPhone, nem o que a empresa de estatísticas faz com os dados que já recebeu.

A última frase é a mais honesta e a mais esquecida. Ela também gera a tarefa seguinte: saber quanto já foi enviado, e falar com a Lia, que cuida dos dados pessoais.

## Refazer

Conserte o material: a foto responde 404 para a outra conta, a tela sai da lista, o nome sai do envio. Rode de novo.

```text saída
espera pacote      permissão sem motivo: READ_CONTACTS
espera aparelho    sobra depois de sair: cache/resposta-12.json
espera aparelho    miniatura da tela mostra notas

parecer: publicar
```

## Deixar rodando

Cada arquivo do material pode nascer sozinho a cada versão:

- [ ] o [exame do pacote](/conceitos/o-que-se-acha-dentro-de-um-apk) gera o primeiro;
- [ ] o fiscal da [configuração de rede](/conceitos/interceptar-o-trafego-do-seu-proprio-aplicativo) gera o segundo, e a lista de domínios vem de um teste de tela com proxy;
- [ ] a busca na [pasta do aparelho](/conceitos/guardar-dados-no-aparelho-com-seguranca) gera o terceiro;
- [ ] o teste de [duas contas](/conceitos/bola-o-objeto-que-nao-e-seu) gera o quarto.

Os critérios de “trava” ficam no repositório, assinados pela direção. Mudar um critério é uma decisão registrada, e não um favor de sexta-feira.

## Para ir além

- Acrescente a [ficha do MASVS](/conceitos/masvs-a-regua-dos-aplicativos-moveis) ao parecer.
- Escreva a versão para iPhone: o que muda em cada exame?
- Invente um aplicativo com um achado que o programa **não** pega, e explique qual critério faltou.

> [!nao] Aplicativo inventado
>
> Os quatro arquivos são fictícios. Um caso real pede aparelho, versão de teste e autorização. O parecer mostra o formato, e os critérios são os da escola do exemplo.

> [!atencao] Combine antes
>
> Leve os critérios de “trava” para uma reunião em um mês calmo. Na véspera do lançamento, ninguém discute regra: discute prazo, e o prazo ganha.

## Fontes

- [OWASP MASTG](https://mas.owasp.org/MASTG/)
- [OWASP MASVS](https://mas.owasp.org/MASVS/)

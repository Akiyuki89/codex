> [!definicao]
>
> **Kerberos** é o protocolo que o domínio usa para confirmar identidade sem ficar enviando a senha. O controlador entrega um **passe** com validade (o TGT). Com ele, a pessoa pede **ingressos** para cada serviço.

> [!analogia] O parque de diversões
>
> Na entrada você mostra o documento **uma** vez e ganha uma pulseira que vale até o fim do dia. Com a pulseira, pega na cabine o ingresso da roda-gigante. O moço da roda-gigante não liga para a entrada: ele olha o carimbo, que só a cabine sabe fazer, e a hora. Se alguém roubar o **carimbo**, o moço vai sorrir e abrir a catraca.

```animacao
parque-e-ingressos
```

## Os três momentos

**Do bom-dia à pasta**

```fluxo
Ana digita a senha: o computador prova que sabe, sem enviar
O controlador devolve o passe do dia, o TGT
Ana abre a pasta: o computador mostra o passe e pede um ingresso
O controlador devolve um ingresso para aquele servidor
O servidor de arquivos confere o ingresso e abre
```

O último passo acontece **sem** falar com o controlador. É rápido. E é o ponto que os ataques exploram: o serviço acredita no carimbo.

## As chaves

| Chave | Nasce de | Carimba |
| --- | --- | --- |
| da pessoa | senha da Ana | a prova inicial |
| da conta `krbtgt` | sorteada pelo domínio | **todos** os passes |
| do serviço | senha da conta do serviço | os ingressos dele |

`krbtgt` é uma conta que ninguém usa para entrar. É a gráfica do parque.

## Um parque em miniatura

Um brinquedo em Python, com carimbo de verdade (HMAC) e nada do protocolo real:

```py parque.py
import hashlib
import hmac
import json

CHAVES = {"krbtgt": b"grafica-do-parque", "arquivos": b"senha-do-servico"}

def carimba(chave, dados):
    corpo = json.dumps(dados, sort_keys=True)
    return corpo, hmac.new(CHAVES[chave], corpo.encode(), hashlib.sha256).hexdigest()

def confere(chave, papel, agora):
    corpo, selo = papel
    if not hmac.compare_digest(selo, hmac.new(CHAVES[chave], corpo.encode(), hashlib.sha256).hexdigest()):
        return "carimbo falso"
    d = json.loads(corpo)
    return "vencido" if agora > d["ate"] else f"entra {d['quem']}, grupos {d['grupos']}"

def ingresso(passe, servico, agora):
    if not confere("krbtgt", passe, agora).startswith("entra"):
        return None
    return carimba(servico, json.loads(passe[0]))

passe = carimba("krbtgt", {"quem": "ana", "grupos": ["alunos"], "ate": 18})
bilhete = ingresso(passe, "arquivos", agora=9)
print("9h, servidor de arquivos :", confere("arquivos", bilhete, 9))
print("19h, o mesmo ingresso    :", confere("arquivos", bilhete, 19))
rabiscado = (passe[0].replace("alunos", "diretoria"), passe[1])
print("passe rabiscado          :", confere("krbtgt", rabiscado, 9))
```

O resultado:

```text saída
9h, servidor de arquivos : entra ana, grupos ['alunos']
19h, o mesmo ingresso    : vencido
passe rabiscado          : carimbo falso
```

Três lições que valem no protocolo de verdade:

- os **grupos** viajam dentro do papel. Tirar a Ana de um grupo não muda o ingresso que ela já tem;
- rabiscar não funciona. O carimbo denuncia;
- o servidor de arquivos não perguntou ao controlador se a Ana **existe**. Conferiu o carimbo.

Agora pense: e se alguém tiver a chave da gráfica? O papel dirá o que essa pessoa quiser, e o carimbo será legítimo. Esse é o [Golden Ticket](/conceitos/dcsync-e-golden-ticket-o-dominio-perdido).

## Onde cada ataque mora

| Peça | Se vazar ou for fraca | Artigo |
| --- | --- | --- |
| senha da pessoa | alguém se passa por ela | [Password spraying](/conceitos/password-spraying) |
| senha do serviço | ingressos daquele serviço | [Kerberoasting](/conceitos/kerberoasting-e-as-rep-roasting) |
| papel guardado na memória | é usado em outra máquina | [Pass-the-ticket](/conceitos/pass-the-hash-e-pass-the-ticket) |
| chave `krbtgt` | o domínio inteiro | Golden Ticket |

## O dia a dia

**Relógio.** O Kerberos tolera, por padrão, **5 minutos** de diferença. Máquina com a hora errada não entra. É a causa número um de “parou do nada”.

**Nome.** O ingresso é feito para um nome. Quem abre `\\10.20.0.8` em vez de `\\arquivos` costuma cair no [NTLM](/conceitos/ntlm-o-jeito-antigo), o jeito antigo.

**Cifra.** O papel pode ser protegido por AES ou pelo antigo RC4. Em 2026 a Microsoft passou a exigir configuração **explícita** para o controlador usar RC4: a mudança chegou em janeiro, passou a valer em abril, e o calendário previa o fim do modo de volta em julho. Confira o que ainda pede RC4 antes que quebre.

No computador, `klist` mostra os seus ingressos, com validade e cifra.

- [ ] Hora sincronizada em toda a rede, inclusive nos aparelhos.
- [ ] Serviços chamados pelo nome.
- [ ] Nenhuma conta dependendo de RC4, ou uma lista curta com prazo.
- [ ] Auditoria do Kerberos (4768, 4769, 4771) ligada em **todos** os controladores.

> [!nao] Um brinquedo
>
> O programa mostra só a ideia do carimbo. O Kerberos real cifra o papel, usa chaves de sessão e tem mais campos. Não reutilize o código.

> [!atencao] Explique para alguém
>
> Conte o parque a uma pessoa de fora, em dois minutos. Se ela perguntar “e se roubarem o carimbo?”, você explicou bem.

## Fontes

- [Microsoft: visão geral do Kerberos](https://learn.microsoft.com/en-us/windows-server/security/kerberos/kerberos-authentication-overview)
- [Microsoft: RC4 e CVE-2026-20833](https://support.microsoft.com/en-us/help/5073381)
- [RFC 4120](https://www.rfc-editor.org/rfc/rfc4120)

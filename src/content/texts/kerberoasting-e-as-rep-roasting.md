> [!definicao]
>
> No ***Kerberoasting***, alguém com uma conta comum pede um ingresso para um **serviço**. Parte do ingresso é fechada com a senha da conta do serviço, e pode ser testada longe da rede, com calma. O ***AS-REP roasting*** é o parente: atinge contas sem a **prova inicial** do Kerberos.

> [!analogia] O bilhete de rifa com cadeado de número
>
> Qualquer um pode pegar uma caixinha na barraca. É a regra da quermesse. Ela vem com cadeado de três dígitos, e tentar ali daria na vista. Mas a caixinha é sua: leve para casa e gire os números assistindo à novela. A barraca nunca vai saber que você tentou.

```animacao
caixinha-da-quermesse
```

## Por que existe

O controlador entrega o ingresso sem perguntar se a pessoa **pode** usar o serviço. Quem decide é o serviço, depois. Foi escolha de projeto, e não um defeito que se corrige com atualização.

O risco só vira problema quando três coisas se juntam:

1. a conta do serviço é de **pessoa**, com senha que alguém inventou;
2. a senha é antiga e curta;
3. a conta tem poder demais.

Contas de **computador** também têm serviços, e não preocupam: a senha delas é sorteada, longa, e troca sozinha.

## O tamanho decide

```py tempo.py
from math import log2

ANO = 3600 * 24 * 365
def prazo(s):
    if s < 3600: return "menos de uma hora"
    if s < ANO: return f"{s / 86400:.0f} dias"
    a = s / ANO
    return f"{a:,.0f} anos".replace(",", ".") if a < 1e6 else "mais de um milhão de anos"

SENHAS = [("Ponto@2014 (palavra, símbolo, ano)", 30_000 * 100 * 30), ("9 letras e números sorteados", 62 ** 9), ("5 palavras sorteadas", 7776 ** 5), ("25 caracteres sorteados", 70 ** 25)]
print(f"{'senha do serviço':<38}{'RC4':<28}AES")
for nome, total in SENHAS:
    print(f"{nome:<38}{prazo(total / 2 / 1e10):<28}{prazo(total / 2 / 1e7)}")
```

O resultado:

```text saída
senha do serviço                      RC4                         AES
Ponto@2014 (palavra, símbolo, ano)    menos de uma hora           menos de uma hora
9 letras e números sorteados          8 dias                      21 anos
5 palavras sorteadas                  45 anos                     45.076 anos
25 caracteres sorteados               mais de um milhão de anos   mais de um milhão de anos
```

Os ritmos (dez bilhões de palpites por segundo no RC4, dez milhões no AES) são **suposições** para comparar. Duas conclusões não dependem delas:

- a senha inventada cai em qualquer coluna;
- o AES ajuda no meio da tabela e não salva a primeira linha.

## Achar as suas contas

```py risco.py
import json

lista = []
for c in json.load(open("servicos.json")):
    if c.get("gmsa"):
        continue
    p, n = 0, []
    if c["spn"]:
        p += 1; n.append("qualquer um pede ingresso")
    if not c["preauth"]:
        p += 2; n.append("sem prova inicial")
    if p and c["senha_anos"] >= 2:
        p += 2; n.append(f"senha de {c['senha_anos']} anos")
    if p and not c["aes"]:
        p += 1; n.append("só RC4")
    if p and c["poder"] != "nenhum":
        p += 3; n.append("poder: " + c["poder"])
    if p:
        lista.append((p, c["conta"], n))
for p, conta, n in sorted(lista, reverse=True):
    print(f"{p}  {conta:<12}{'; '.join(n)}")
```

O resultado:

```text saída
7  svc-ponto   qualquer um pede ingresso; senha de 12 anos; só RC4; poder: Domain Admins
5  svc-legado  sem prova inicial; senha de 13 anos; só RC4
4  eva-adm     qualquer um pede ingresso; poder: Domain Admins
3  svc-bd      qualquer um pede ingresso; senha de 3 anos
```

A segunda linha surpreende. A `eva-adm` ganhou um SPN porque alguém “instalou o banco com a conta dela, para testar”. Uma conta de **pessoa** com SPN é quase sempre engano: retire.

## Consertar

**1. gMSA.** A conta de serviço gerenciada tem senha de 240 bytes, sorteada e trocada pelo domínio, por padrão a cada 30 dias. Ninguém digita, ninguém sabe. É a resposta definitiva para serviços que a aceitam.

**2. Quando não dá.** Senha sorteada com 25 caracteres ou mais, guardada no cofre, com troca anual.

**3. AES.** Marque as contas para AES e **troque a senha depois**: a chave nova só nasce na troca. O domínio caminha para recusar RC4, como explica o artigo do [Kerberos](/conceitos/kerberos-o-parque-de-diversoes-e-os-ingressos).

**4. Menos poder.** Serviço em *Domain Admins* quase nunca precisa. O fornecedor pediu porque é mais fácil.

**5. A prova inicial, ligada em todas.** A opção “não exigir pré-autenticação” só existe para sistemas muito antigos.

## Perceber

O pedido parece normal. O **padrão** não:

- evento **4769** com cifra `0x17` (RC4), quando a rede já usa AES;
- uma conta pedindo ingressos para **muitos** serviços em minutos;
- **4768** com pré-autenticação `0`;
- qualquer pedido para a conta-**isca**: SPN plausível, senha enorme, nenhum uso.

A isca é a mais barata e a de menos ruído.

- [ ] Lista de contas com SPN, com dono.
- [ ] gMSA para tudo o que aceitar.
- [ ] Nenhuma pessoa com SPN.
- [ ] Pré-autenticação em todas.
- [ ] Alerta da isca testado.

A prática guiada existe em salas do TryHackMe e do Hack The Box, com domínios montados para isso.

> [!nao] Sem ingresso nenhum
>
> As contas são inventadas, e o tempo é uma estimativa. Nenhum ingresso foi pedido, extraído ou testado.

> [!atencao] Uma por semana
>
> Pegue a conta do topo, troque a senha por uma sorteada, em horário combinado, e veja o que para. Na semana seguinte, a próxima. Em três meses a lista acaba.

## Fontes

- [Microsoft: orientação sobre Kerberoasting](https://www.microsoft.com/en-us/security/blog/2024/10/11/microsofts-guidance-to-help-mitigate-kerberoasting/)
- [Microsoft: gMSA](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/group-managed-service-accounts/group-managed-service-accounts/group-managed-service-accounts-overview)
- [ATT&CK: Kerberoasting](https://attack.mitre.org/techniques/T1558/003/) e [AS-REP roasting](https://attack.mitre.org/techniques/T1558/004/)

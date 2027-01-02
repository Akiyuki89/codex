> [!definicao]
>
> A cada chamada, a AWS junta **todas** as políticas que têm a ver com o pedido e chega a uma resposta: permitido ou negado. A regra é fixa e cabe em três linhas: **começa negado**; **qualquer `Deny` encerra**; depois, **todos os tetos** e **pelo menos um `Allow`** precisam concordar.

> [!analogia] A autorização do passeio
>
> Para o filho ir ao passeio da escola, a resposta começa em **não**. Se o médico **proibiu**, acabou, não adianta o resto. Depois, a escola precisa **aceitar** passeios naquele dia. Por fim, **um** dos responsáveis precisa assinar. Silêncio de todos é não.

```animacao
passeio-da-escola-aws
```

## Os dois tipos de não

| Nome | O que aconteceu | Conserto |
| --- | --- | --- |
| **Negação implícita** | Ninguém permitiu | Acrescentar um `Allow` |
| **Negação explícita** | Alguém escreveu `Deny` | Achar a frase. Acrescentar `Allow` não muda nada |

Saber qual das duas é poupa horas, porque o conserto de uma não toca na outra.

## A ordem

**Dentro da mesma conta**

```fluxo
Algum Deny vale para este pedido? | Negado, fim
RCP permite? | Teto dos recursos da organização
SCP permite? | Teto da conta, em cada nível
Recurso ou identidade permite? | Um dos dois, na mesma conta
Limite permite? | Teto do usuário ou papel
Sessão permite? | Teto desta sessão
Permitido | Só agora
```

Tetos que não existem são pulados. Sem organização, não há SCP. Sem limite configurado, não há limite.

## A conta, em Python

Nada ensina melhor que escrever a regra. Este programa segue a ordem da documentação, para um pedido dentro de uma conta. É um modelo de estudo, e não o código da AWS:

```py decide.py
import ipaddress, json, re, sys

lista = lambda x: x if isinstance(x, list) else [x]

def bate(padrao, valor):                       # * vale qualquer texto, ? vale uma letra
    return re.fullmatch(re.escape(padrao).replace(r"\*", ".*").replace(r"\?", "."), valor, re.S)

def troca(texto, ctx):                         # ${aws:PrincipalTag/time} vira o valor do pedido
    return re.sub(r"\$\{(.+?)\}", lambda m: ctx.get(m[1], "\0"), str(texto))

def condicao(operador, chave, esperados, ctx):
    nome, seExiste = operador.removesuffix("IfExists"), operador.endswith("IfExists")
    nega, nome = "Not" in nome, nome.replace("Not", "")
    if chave not in ctx:
        return seExiste or nega                # chave ausente: só as negativas aceitam
    testes = {"StringEquals": lambda e, v: e == v, "StringLike": bate, "ArnLike": bate,
              "Bool": lambda e, v: e.lower() == v.lower(),
              "NumericLessThan": lambda e, v: float(v) < float(e),
              "IpAddress": lambda e, v: ipaddress.ip_address(v) in ipaddress.ip_network(e)}
    return any(testes[nome](troca(e, ctx), ctx[chave]) for e in lista(esperados)) != nega

def vale(frase, acao, recurso, ctx):           # a frase fala deste pedido?
    a = any(bate(x.lower(), acao.lower()) for x in lista(frase.get("Action", frase.get("NotAction"))))
    r = any(bate(troca(x, ctx), recurso) for x in lista(frase.get("Resource", frase.get("NotResource", "*"))))
    return a != ("NotAction" in frase) and r != ("NotResource" in frase) and all(
        condicao(op, k, v, ctx) for op, pares in frase.get("Condition", {}).items() for k, v in pares.items())

acao, recurso, *resto = sys.argv[1:]
politicas, ctx = [], {}
for nome, valor in zip(resto[::2], resto[1::2]):
    if nome == "--contexto": ctx.update([valor.split("=", 1)])
    else: politicas.append((nome[2:], valor, lista(json.load(open(valor))["Statement"])))

def efeito(frases, qual):
    return any(f["Effect"] == qual and vale(f, acao, recurso, ctx) for f in frases)

def decide():
    for tipo, arq, frases in politicas:        # 1. um Deny, em qualquer papel, encerra
        if efeito(frases, "Deny"): return "NEGADO", f"Deny explícito em {arq} ({tipo})"
    for filtro in ("rcp", "scp"):              # 2. os tetos da empresa
        for tipo, arq, frases in politicas:
            if tipo == filtro and not efeito(frases, "Allow"): return "NEGADO", f"{arq} ({tipo}) não permite"
    if not any(t in ("identidade", "recurso") and efeito(f, "Allow") for t, _, f in politicas):
        return "NEGADO", "ninguém permitiu (negação implícita)"     # 3. alguém precisa dizer sim
    for tipo, arq, frases in politicas:        # 4. os tetos da pessoa
        if tipo in ("limite", "sessao") and not efeito(frases, "Allow"): return "NEGADO", f"{arq} ({tipo}) não permite"
    return "PERMITIDO", ""

resultado, motivo = decide()
print(f"{resultado:<10} {acao} em {recurso}" + (f"\n           {motivo}" if motivo else ""))
```

Três trechos merecem atenção. `vale` decide se a frase **fala** deste pedido. `condicao` trata a [chave que não veio](/conceitos/condicoes-do-iam). E `decide` é a ordem de cima, linha por linha.

## Usando

```json entregas.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "s3:*", "Resource": "arn:aws:s3:::quitanda-*" },
    { "Effect": "Deny", "Action": "s3:Delete*", "Resource": "arn:aws:s3:::quitanda-notas/*" }
  ]
}
```

```json bucket.json
{
  "Version": "2012-10-17",
  "Statement": [{ "Effect": "Allow", "Principal": {"AWS": "arn:aws:iam::123456789012:role/entregas"},
    "Action": "s3:GetObject", "Resource": "arn:aws:s3:::fornecedores/*" }]
}
```

```bash
D="python3 decide.py"; I="--identidade entregas.json --recurso bucket.json"
$D s3:GetObject    arn:aws:s3:::quitanda-fotos/a.jpg  $I
$D s3:DeleteObject arn:aws:s3:::quitanda-fotos/a.jpg  $I
$D s3:DeleteObject arn:aws:s3:::quitanda-notas/7.pdf  $I
$D s3:GetObject    arn:aws:s3:::fornecedores/lista.csv $I
$D ec2:RunInstances "*" $I
```

```text saída
PERMITIDO  s3:GetObject em arn:aws:s3:::quitanda-fotos/a.jpg
PERMITIDO  s3:DeleteObject em arn:aws:s3:::quitanda-fotos/a.jpg
NEGADO     s3:DeleteObject em arn:aws:s3:::quitanda-notas/7.pdf
           Deny explícito em entregas.json (identidade)
PERMITIDO  s3:GetObject em arn:aws:s3:::fornecedores/lista.csv
NEGADO     ec2:RunInstances em *
           ninguém permitiu (negação implícita)
```

- A terceira linha tem um `Allow` e um `Deny`. O `Deny` ganhou.
- A quarta foi permitida **pelo bucket**: a política da pessoa nem cita `fornecedores`.
- A última morreu por silêncio.

## Entre duas contas

A regra muda em um ponto: o pedido é avaliado **nas duas**, e as duas precisam dizer sim. Na conta de quem pede, valem SCP, limite e identidade. Na conta do recurso, valem RCP e política do recurso. Detalhe em [assumir um papel em outra conta](/conceitos/assumir-um-papel-em-outra-conta-na-aws).

## O que a mensagem de erro entrega

| Trecho da mensagem | Onde procurar |
| --- | --- |
| `because no identity-based policy allows` | Falta `Allow` no papel |
| `with an explicit deny in a service control policy` | `Deny` na organização |
| `because no permissions boundary allows` | Teto do papel |
| `because no resource-based policy allows` | Política do bucket, fila ou chave |

Nas mensagens com `Deny` explícito, a AWS passou a incluir também o **ARN da política** culpada, em boa parte dos serviços. E, desde novembro de 2026, muitos erros trazem um **código de autorização**. Com ele, a CLI 2.40.4 ou mais nova mostra a avaliação completa:

```bash trecho: rode na sua conta, com o código do seu erro
aws iam-toolbox get-request-authorization-details \
  --region sa-east-1 --authorization-id a0b1c2d3e4f5g6h7i8j9k0l1m
```

A resposta lista cada política avaliada com `ALLOW`, `EXPLICIT_DENY` ou `IMPLICIT_DENY`. Os detalhes ficam guardados por pelo menos 24 horas, na região onde o erro aconteceu.

> [!nao] Papéis do próprio serviço
>
> SCPs não atingem a [conta de gestão](/conceitos/aws-organizations) nem os [service-linked roles](/conceitos/service-linked-roles-e-papeis-de-servico-na-aws). É por isso que um serviço continua agindo em uma conta que você julgava trancada.

> [!atencao] Deny é para regra, não para conserto
>
> Um `Deny` largo resolve o susto de hoje e quebra a entrega de daqui a seis meses, quando ninguém se lembra dele. Prefira **não conceder**. Guarde o `Deny` para o que nunca pode acontecer.

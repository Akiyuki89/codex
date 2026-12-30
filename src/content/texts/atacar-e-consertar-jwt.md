> [!definicao]
>
> Um **JWT** é um texto assinado que diz quem é a pessoa. O artigo da [Base](/conceitos/jwt-usos-e-cuidados) explica as partes. Aqui a pergunta é outra: **a sua validação recusa tudo o que deveria?**

> [!analogia] O ingresso conferido pela metade
>
> O fiscal olha o holograma e deixa passar. É verdadeiro mesmo. Só que é do show de ontem. O seguinte também é verdadeiro, e é do teatro ao lado. O holograma responde *quem fez*. Faltou perguntar *para onde* e *para quando*.

```animacao
ingresso-pela-metade
```

## As conferências

| Faltou conferir | O que passa |
| --- | --- |
| a assinatura | qualquer texto bem montado |
| o algoritmo, por lista fixa | um que o próprio token sugeriu |
| `exp` | token vencido |
| `aud` | token de **outro** sistema da mesma casa |
| `iss` | token de outro emissor |
| `typ` | token de identidade usado como de acesso |
| a origem da chave | chave indicada pelo token |

A quarta é a mais comum em casas com vários sistemas. A cantina e o portal confiam no mesmo emissor, e um token da cantina abre o portal.

## Dez casos

Duas validações, a mesma lista de casos. Os tokens são feitos com chaves nossas:

```py recusas.py
import base64
import json
import time

import jwt

BOA, OUTRA = "chave-de-estudo-com-32-bytes-ok!!", "outra-chave-de-estudo-32-bytes!!!"
agora = int(time.time())
base = {"sub": "7", "iss": "portal", "aud": "notas", "iat": agora, "exp": agora + 600}

def faz(muda={}, tira=(), chave=BOA, alg="HS256", typ="at+jwt"):
    d = {k: v for k, v in {**base, **muda}.items() if k not in tira}
    return jwt.encode(d, chave, algorithm=alg, headers={"typ": typ})

def alterado():
    c, p, a = faz().split(".")
    d = json.loads(base64.urlsafe_b64decode(p + "=="))
    d["sub"] = "1"
    return ".".join([c, base64.urlsafe_b64encode(json.dumps(d).encode()).rstrip(b"=").decode(), a])

CASOS = {"em ordem": faz(), "conteúdo alterado": alterado(), "outra chave": faz(chave=OUTRA),
         "outro algoritmo": faz(alg="HS512"), "vencido": faz({"exp": agora - 60}),
         "sem prazo": faz(tira=("exp",)), "de outro sistema": faz({"aud": "cantina"}),
         "de outro emissor": faz({"iss": "teatro"}), "sem dono": faz(tira=("sub",)),
         "tipo errado": faz(typ="JWT")}

def apressada(t):
    return jwt.decode(t, BOA, algorithms=["HS256", "HS512"], options={"verify_aud": False})

def completa(t):
    if jwt.get_unverified_header(t).get("typ") != "at+jwt":
        raise jwt.InvalidTokenError("tipo")
    return jwt.decode(t, BOA, algorithms=["HS256"], audience="notas", issuer="portal",
                      options={"require": ["exp", "sub", "iss", "aud"]})

def tenta(f, t):
    try:
        f(t)
        return "aceitou"
    except jwt.PyJWTError as e:
        return "recusou"

print(f"{'':<19}{'apressada':<11}completa")
for nome, t in CASOS.items():
    print(f"{nome:<19}{tenta(apressada, t):<11}{tenta(completa, t)}")
```

O resultado:

```text saída
                   apressada  completa
em ordem           aceitou    aceitou
conteúdo alterado  recusou    recusou
outra chave        recusou    recusou
outro algoritmo    aceitou    recusou
vencido            recusou    recusou
sem prazo          aceitou    recusou
de outro sistema   aceitou    recusou
de outro emissor   aceitou    recusou
sem dono           aceitou    recusou
tipo errado        aceitou    recusou
```

A apressada confere a assinatura e o vencimento. Parece correta em qualquer demonstração. Aceitou seis tokens que não devia.

Leve a tabela para o seu projeto. Na biblioteca que você usa, os nomes mudam, e as dez linhas são as mesmas.

## A chave que o token indica

O cabeçalho pode trazer `kid` (qual chave), `jku` ou `x5u` (onde buscar) e `jwk` (a própria chave). A regra:

- `kid` serve **só** para escolher em uma lista **sua**. Nunca vira caminho de arquivo nem pedaço de consulta;
- `jku`, `x5u` e `jwk` são **ignorados**. O endereço das chaves fica na configuração;
- cada chave tem o seu algoritmo. Chave pública de assinatura não serve de segredo compartilhado.

## Trocar a chave sem derrubar ninguém

**Uma troca de chave**

```fluxo
Publicar a chave nova ao lado da antiga
Esperar os sistemas buscarem a lista
Passar a assinar com a nova
Esperar o prazo do token mais longo
Tirar a antiga da lista
```

Treine em um dia calmo. Se a chave vazar, a troca é a mesma, sem as esperas, e todo mundo entra de novo.

## Perceber

`ExpiredSignature` é rotina. Os outros motivos não são:

- assinatura inválida em série: alguém está alterando tokens;
- `aud` ou `iss` errado: pode ser ataque, e quase sempre é uma integração mal configurada. Os dois interessam;
- `kid` desconhecido fora de dia de troca;
- a mesma sessão (`jti` ou `sid`) em dois países.

Registre o **motivo** e o `sub`. Nunca o token inteiro.

- [ ] Os dez casos no teste automático.
- [ ] Algoritmo em lista de um item.
- [ ] Prazo curto, com renovação guardada no servidor.
- [ ] Papel (`role`) sensível conferido no banco em ações graves.

Para praticar o outro lado, veja os [laboratórios de JWT](https://portswigger.net/web-security/jwt).

> [!nao] Chaves de estudo
>
> As duas chaves estão no texto porque não servem a nada. Usei PyJWT 2.7. O token “sem assinatura” não aparece na lista, porque a biblioteca o recusa quando o algoritmo é fixo.

> [!atencao] A pergunta de um minuto
>
> “Um token do sistema da cantina abre o portal?” Pegue um de homologação e tente. A resposta vale mais do que ler a configuração.

## Fontes

- [RFC 8725: boas práticas de JWT](https://www.rfc-editor.org/rfc/rfc8725)
- [PyJWT: documentação](https://pyjwt.readthedocs.io/en/stable/)

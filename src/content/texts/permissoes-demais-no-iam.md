> [!definicao]
>
> **IAM** é o sistema que decide, na nuvem, **quem** pode fazer **o quê** em **qual** recurso. Permissão demais é toda aquela que a pessoa ou o programa não usa. Ela não atrapalha ninguém até o dia em que a credencial vaza.

> [!analogia] O molho de chaves do zelador novo
>
> No primeiro dia, para não ter de perguntar, deram a ele **todas** as chaves. Ele usa quatro. As outras sessenta balançam no cinto, inclusive a do cofre. O zelador é ótimo. O cinto é que ficou pendurado na cadeira do refeitório.

```animacao
molho-do-zelador
```

## Como o provedor decide

A ordem, na AWS, em três linhas:

1. nada é permitido até alguém permitir;
2. qualquer **negação explícita** encerra o assunto;
3. acima de tudo, há **tetos**: a política da organização e o limite da identidade.

```py decide.py
from fnmatch import fnmatchcase as bate

EVA_LOJA = [
    {"efeito": "Allow", "acao": ["s3:*"], "recurso": ["*"]},
    {"efeito": "Deny", "acao": ["s3:DeleteBucket"], "recurso": ["*"]},
]
TETO = [{"efeito": "Allow", "acao": ["s3:Get*", "s3:Put*", "s3:List*", "s3:Delete*"], "recurso": ["arn:aws:s3:::fotos*"]}]

def serve(r, acao, recurso):
    return any(bate(acao, a) for a in r["acao"]) and any(bate(recurso, x) for x in r["recurso"])

def decide(politica, teto, acao, recurso):
    for nome, regras in (("política", politica), ("teto", teto)):
        if any(r["efeito"] == "Deny" and serve(r, acao, recurso) for r in regras):
            return f"NÃO: negado na {nome}"
    if not any(serve(r, acao, recurso) for r in politica):
        return "NÃO: ninguém permitiu"
    return "sim" if any(serve(r, acao, recurso) for r in teto) else "NÃO: passa do teto"

for a, r in [("s3:GetObject", "arn:aws:s3:::fotos/a.jpg"), ("s3:DeleteBucket", "arn:aws:s3:::fotos"), ("s3:GetObject", "arn:aws:s3:::folha/dez.csv"), ("ec2:RunInstances", "*")]:
    print(f"{a:<18}{r:<28}{decide(EVA_LOJA, TETO, a, r)}")
```

O resultado:

```text saída
s3:GetObject      arn:aws:s3:::fotos/a.jpg    sim
s3:DeleteBucket   arn:aws:s3:::fotos          NÃO: negado na política
s3:GetObject      arn:aws:s3:::folha/dez.csv  NÃO: passa do teto
ec2:RunInstances  *                           NÃO: ninguém permitiu
```

A política dizia `s3:*` em tudo. O teto segurou a folha de pagamento. É uma simplificação: a avaliação real considera também a política do recurso e a da sessão.

## Permissões que dão permissões

Contar permissões engana. Uma só pode valer todas as outras:

| Permissão | Por que é forte |
| --- | --- |
| mudar políticas (`iam:PutUserPolicy`, `CreatePolicyVersion`, `Attach…`) | a pessoa se promove |
| criar chave **para outro** (`iam:CreateAccessKey`) | vira o outro |
| mudar quem pode assumir um papel | abre a porta do papel |
| `iam:PassRole` com criar máquina ou função | empresta um crachá forte a um programa **seu** |
| alterar o código de uma função existente | usa o crachá que ela já tem |

`PassRole` confunde. Ao criar uma máquina, você diz qual papel ela terá. Se pode escolher **qualquer** papel, pode criar uma máquina com o papel de administrador e pedir as coisas por ela.

Trate quem tem uma dessas como **administrador**, com os mesmos cuidados.

## Achar nas suas políticas

```py acha.py
import json
from fnmatch import fnmatchcase as bate

DAO = ["iam:PutUserPolicy", "iam:AttachUserPolicy", "iam:CreatePolicyVersion", "iam:UpdateAssumeRolePolicy", "iam:CreateAccessKey", "lambda:UpdateFunctionCode"]
for quem, regras in json.load(open("politicas.json")).items():
    n = []
    for r in regras:
        tudo = "*" in r["recurso"]
        fortes = [d for d in DAO if any(bate(d, a) for a in r["acao"])]
        if "*" in r["acao"] and tudo:
            n.append("é administrador")
        elif fortes and tudo:
            n.append("se promove com " + fortes[0])
        if any(a in ("iam:PassRole", "iam:*") for a in r["acao"]) and tudo:
            n.append("empresta QUALQUER papel")
    print(f"{quem:<11}{'; '.join(n) or 'ok'}")
```

O resultado:

```text saída
portal     ok
esteira    se promove com lambda:UpdateFunctionCode; empresta QUALQUER papel
relatorio  se promove com iam:CreatePolicyVersion
parceiro   é administrador
suporte    ok
```

O `suporte` tem uma ação da lista e está certo: a variável restringe a pessoa às **próprias** chaves. O `relatorio` é o caso clássico. Alguém acrescentou “só mais uma linha” para um teste.

## Cortar sem quebrar

**Da chave mestra às quatro chaves**

```fluxo
Ver o que foi USADO nos últimos 90 dias
Gerar a política a partir do uso
Testar com o fim de mês dentro
Aplicar, guardando a anterior para voltar
Marcar a próxima revisão
```

A AWS mostra a data do último uso por serviço, e o *IAM Access Analyzer* sugere políticas pelo histórico e aponta acesso não usado. Azure e Google têm recursos parecidos.

Para programas novos, comece ao contrário: **nada**, e some o que faltar em homologação.

- [ ] Recurso específico no lugar de `*`, sempre que a ação aceitar.
- [ ] `PassRole` só para papéis listados, e para o serviço certo.
- [ ] Tetos: política da organização e limite de permissão para quem cria papéis.
- [ ] Condições: de onde, com MFA, para qual organização.
- [ ] Poder alto com hora marcada, como em [contas privilegiadas](/conceitos/contas-privilegiadas-e-pam).

## Perceber

- mudança de política por quem não é a esteira;
- versão nova de uma política antiga;
- papel assumido por alguém que nunca o assumiu;
- recusas em série: alguém experimenta portas.

> [!nao] Um avaliador de brinquedo
>
> O programa cobre três regras da AWS. Não use para decidir acesso de verdade: há um simulador oficial de políticas.

> [!atencao] Uma busca de cinco minutos
>
> Procure `"Action": "*"` e `"Resource": "*"` no repositório de infraestrutura. Cada resultado precisa de um motivo escrito ao lado.

## Fontes

- [AWS: lógica de avaliação de políticas](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html)
- [AWS: passar um papel a um serviço](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_passrole.html)

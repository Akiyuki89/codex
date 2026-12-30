> [!definicao]
>
> Com **OIDC**, a esteira não guarda a chave da nuvem. A cada execução, ela recebe do GitHub um **documento assinado** que diz “sou o repositório tal, no ramo tal”. A nuvem confere e devolve um acesso que vale alguns **minutos**. O passo a passo de cada nuvem está em [OIDC no GitHub Actions](/conceitos/oidc-no-github-actions). Aqui, o que faz isso ser seguro ou não.

> [!analogia] A pulseira do parque
>
> A chave da casa de máquinas, na mão do funcionário, serve para sempre. A **pulseira** do dia tem nome, brinquedo e data. Perdeu? Amanhã é papel. Mas quem fica na catraca precisa **ler** a pulseira. Se só olha a cor, qualquer uma serve.

```animacao
pulseira-do-parque
```

## Antes e depois

| | Chave guardada | OIDC |
| --- | --- | --- |
| vive | anos | minutos |
| se vazar | alguém usa de qualquer lugar | já venceu |
| trocar | trabalho manual, sempre adiado | não há o que trocar |
| quem usou? | “a chave da esteira” | repositório, ramo e execução |

## O documento

É um [JWT](/conceitos/jwt-usos-e-cuidados). O nosso, montado aqui para o exemplo, tem os campos que importam:

```json
{
  "iss": "https://token.actions.githubusercontent.com",
  "aud": "sts.amazonaws.com",
  "sub": "repo:escola@5544123/portal@8210938:environment:producao",
  "exp": 1798651200
}
```

- `iss`: **quem emitiu**. O GitHub.
- `aud`: **para quem** é. Aquela nuvem.
- `sub`: **quem é** o portador. Repositório e ambiente.
- `exp`: até quando vale.

Os números depois da arroba são novidade. Repositórios criados a partir de 15 de julho de 2026 já saem assim. O nome de uma conta pode ser liberado e registrado por outra pessoa; o **número**, não. Em repositório antigo, o formato continua sem eles, até você optar.

## A conferência

O lado da nuvem, reduzido ao essencial:

```py
RUN cat nuvem.py
```

```bash
python3 -c 'import json; from nuvem import confere
for quem, token in json.load(open("casos.json")): print(f"{quem:<36} {confere(token)}")'
```

```text saída
a esteira do portal                  aceito: acesso por 15 minutos
um ramo de teste                     recusado: sujeito repo:escola@5544123/portal@8210938:ref:refs/heads/teste
outro repositório do GitHub          recusado: sujeito repo:desconhecido@99/copia@77:environment:producao
documento feito para outro serviço   recusado: InvalidAudienceError
documento de ontem                   recusado: ExpiredSignatureError
assinado por outra pessoa            recusado: InvalidSignatureError
```

As seis assinaturas são bem-feitas, e cinco são recusadas. O terceiro caso merece atenção: é um documento **legítimo** do GitHub, de um repositório qualquer. Qualquer pessoa no mundo consegue um. O que a detém é a conferência do `sub`.

## O erro que abre a porta

| Condição na nuvem | Quem entra |
| --- | --- |
| nenhuma sobre `sub` | qualquer repositório do GitHub |
| `repo:escola*` | também o de quem criar a conta `escola-falsa` |
| `repo:escola/portal:*` | qualquer ramo e **pedido** do portal |
| `...:environment:producao` | só o trabalho aprovado |

As grandes nuvens passaram a barrar o primeiro caso. Os do meio dependem de você. Leia as suas condições hoje e procure asteriscos.

## Migrar sem parar

1. Crie o acesso novo, com permissão **menor** que a da chave antiga.
2. Mude **um** trabalho da esteira, o menos importante.
3. Uma semana sem problemas? Mude os outros.
4. **Desative** a chave antiga, sem apagar. Espere sete dias.
5. Ninguém reclamou? Apague da nuvem e da esteira.

O passo 4 descobre aquele script esquecido que também usava a chave. Antes dele, olhe a data do último uso no painel da nuvem.

## No arquivo da esteira

```yaml
  publicar:
    environment: producao
    permissions:
      id-token: write          # pode pedir o documento
      contents: read
    steps:
      - uses: aws-actions/configure-aws-credentials@789683517d297d8e6dae7a179e3ab5483a61a739 # v6
        with:
          role-to-assume: arn:aws:iam::111122223333:role/portal-publicar
          aws-region: sa-east-1
```

Não há segredo nenhum aí. O número da conta não é senha.

## Funciona com mais gente

GitLab, Bitbucket e outras esteiras também emitem o documento. Do outro lado, além das nuvens, PyPI, npm e registros de imagens o aceitam para publicar pacotes, com o nome de *trusted publishing*.

- [ ] Lista de chaves fixas da esteira, com a data do último uso
- [ ] Condição com repositório **e** ambiente
- [ ] Permissão só do que aquele trabalho faz
- [ ] Alerta para uso da chave antiga
- [ ] Chave antiga apagada

> [!nao] Deixar a chave “de reserva”
>
> Migrou e guardou a antiga, por garantia. O risco continua igual, agora sem ninguém olhando. A garantia é o passo 4.

> [!atencao] Teste a recusa
>
> Rode a publicação a partir de um ramo de teste. Tem de falhar. Se funcionar, a condição está larga.

> [!definicao]
>
> Na **atribuição em massa** (*mass assignment*), o programa copia **tudo** o que chegou no pedido para o objeto do banco. Se alguém acrescenta um campo que a tela não tem, ele também é copiado.

> [!analogia] O formulário do acampamento
>
> A ficha pede nome, idade e alergias. Um dos meninos escreveu embaixo, com a melhor letra: *monitor: sim*. A secretária passou a limpo exatamente o que estava no papel. Na segunda, ele apareceu de apito no pescoço, e a lista confirmava.

```animacao
ficha-do-acampamento
```

## Por que acontece

Frameworks oferecem um atalho que casa nomes: o campo `telefone` do pedido vai para a coluna `telefone`. Economiza dez linhas. E casa **qualquer** nome que exista na tabela.

```py perfil.py
CONTA = {"nome": "Beto", "telefone": "(00) 0000-0000", "papel": "cantina", "saldo": 0}

def atalho(conta, corpo):
    return {**conta, **corpo}                          # copia tudo

EDITAVEL = {"nome": (str, 80), "telefone": (str, 20)}

def escolhido(conta, corpo):
    extra = set(corpo) - set(EDITAVEL)
    if extra:
        raise ValueError(f"campo não aceito: {', '.join(sorted(extra))}")
    for c, v in corpo.items():
        tipo, maximo = EDITAVEL[c]
        if not isinstance(v, tipo) or len(v) > maximo:
            raise ValueError(f"valor inválido em {c}")
    return {**conta, **corpo}

corpo = {"telefone": "(00) 1111-1111", "papel": "direcao"}
print("atalho:   ", atalho(CONTA, corpo)["papel"])
try:
    escolhido(CONTA, corpo)
except ValueError as e:
    print("escolhido:", e)
print("escolhido:", escolhido(CONTA, {"telefone": "(00) 1111-1111"})["telefone"])
```

O resultado:

```text saída
atalho:    direcao
escolhido: campo não aceito: papel
escolhido: (00) 1111-1111
```

A pessoa pediu para trocar o telefone, e saiu da direção.

## Ignorar ou recusar?

As duas protegem. **Recusar** é melhor por dois motivos:

- quem integra de boa-fé descobre o erro de digitação na hora. Ignorar `telfone` em silêncio dá uma tarde perdida;
- a sobra vira **sinal**. A sua tela nunca manda `papel`. Se chegou, foi à mão.

Há um cuidado: um aplicativo antigo que manda um campo aposentado passará a receber erro. Antes de ligar a recusa, rode uma semana só registrando as sobras.

## No seu framework

| Onde | O atalho perigoso | O jeito certo |
| --- | --- | --- |
| Laravel | `$guarded = []`, `$request->all()` | `$fillable`, `$request->validated()` |
| Rails | parâmetros sem `permit` | `params.expect` ou `permit` |
| Spring | entidade direto no `@RequestBody` | uma classe por ação |
| Django REST | `fields = "__all__"` | lista de campos, `read_only_fields` |
| Node | `Object.assign(usuario, req.body)` | esquema estrito, como Zod `.strict()` |
| .NET | entidade no *model binding* | classe de entrada própria |

A coluna da direita diz sempre a mesma coisa: **uma forma por ação**. Trocar telefone tem a sua. Mudar papel tem outra, em outra rota, com outra permissão e registro próprio.

## Os campos que interessam

Faça esta lista para o seu sistema:

- **poder**: `papel`, `admin`, `permissoes`, `escola_id`;
- **dinheiro**: `saldo`, `preco`, `desconto`, `bolsa`;
- **estado**: `aprovado`, `pago`, `verificado`, `bloqueado`;
- **dono e datas**: `dono`, `criado_em`, `criado_por`.

O `verificado` merece destaque. Trocar o e-mail e mandar `email_verificado: true` junto pula a confirmação. O servidor deve fazer o contrário: mudou o e-mail, `verificado` volta a **falso**, sempre.

A lista também vale para objetos **dentro** de objetos: `{"endereco": {...}, "conta": {"papel": ...}}`.

## Testar

Para cada rota de escrita, na homologação, com a sua conta:

- [ ] ler o objeto e anotar os campos que voltam;
- [ ] mandar cada um deles de volta, com valor diferente;
- [ ] ler de novo. **Algo mudou que não devia?**

A [resposta com dados demais](/conceitos/dados-demais-na-resposta) e a atribuição em massa são o mesmo descuido em direções opostas. A primeira entrega os nomes dos campos, e a segunda os aceita. Onde houver uma, procure a outra.

Os [laboratórios de API](https://portswigger.net/web-security/api-testing) da Web Security Academy têm exercícios desse tipo.

## Perceber

```text recusas.log
10:02 u31 PATCH /perfil campo não aceito: telfone
10:40 u88 PATCH /perfil campo não aceito: papel
10:40 u88 PATCH /perfil campo não aceito: admin
10:41 u88 PATCH /perfil campo não aceito: permissoes
```

```bash
grep -E 'papel|admin|permiss|saldo|verificado' recusas.log | awk '{print $2}' | sort | uniq -c
```

```text saída
      3 u88
```

A conta `u31` errou a digitação. A `u88` está conversando com outra intenção. E, para saber se alguém **já conseguiu** antes do conserto, compare o papel atual de cada conta com o registro de quem o concedeu.

> [!nao] Dicionários no lugar do banco
>
> O exemplo usa objetos simples. O comportamento é o mesmo com uma camada de banco.

> [!atencao] Busque o corpo inteiro
>
> Procure no código por `req.body`, `request.all()` e `request.json` passados inteiros para uma função que grava. Cada um é um formulário de acampamento.

## Fontes

- [OWASP: atribuição em massa](https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html)
- [OWASP: autorização por propriedade](https://owasp.org/API-Security/editions/2023/en/0xa3-broken-object-property-level-authorization/)

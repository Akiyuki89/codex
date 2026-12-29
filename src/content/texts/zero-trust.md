> [!definicao]
>
> **Zero Trust**, confiança zero, é um modo de desenhar acesso em que **estar na rede interna não dá direito a nada**. Todo pedido é avaliado: **quem** é, com **qual** aparelho, querendo **o quê**, **agora**. A referência mais usada é a publicação [NIST SP 800-207](https://csrc.nist.gov/pubs/sp/800/207/final).

> [!analogia] O exame médico da piscina do clube
>
> No portão do clube, você mostra a carteirinha. Mas, na **piscina**, há outra conferência: o **exame médico está em dia?** Ser sócio há vinte anos não ajuda. Ter passado no portão também não. Na sauna, a regra é outra. Ninguém leva para o lado pessoal: a pergunta é a mesma para todos, **em cada lugar**, no dia.

```animacao
exame-da-piscina-cy
```

## O que muda

| No modelo do muro | Em Zero Trust |
| --- | --- |
| Dentro é confiável, fora é perigoso | Nenhuma rede é confiável por si |
| Entrou na VPN, alcança quase tudo | Entrou, alcança **uma** aplicação |
| A senha da manhã vale o dia todo | A decisão é refeita, com o contexto de agora |
| O aparelho não importa | Aparelho desatualizado recebe menos |

O muro tem um defeito conhecido: basta **um** computador contaminado do lado de dentro para o resto ficar ao alcance.

## Uma decisão, em código

No portal da escola, cada ação tem a sua exigência. A regra cabe em uma tabela:

```py politica.py (trecho)
REGRAS = {
    "ler_avisos":    {"papeis": {"aluno", "professor", "secretaria"}, "mfa": {"nenhum", "codigo", "passkey"}, "aparelho": False},
    "lancar_nota":   {"papeis": {"professor"}, "mfa": {"codigo", "passkey"}, "aparelho": True},
    "exportar_tudo": {"papeis": {"secretaria"}, "mfa": {"passkey"}, "aparelho": True},
}


def decide(p: Pedido) -> tuple[bool, str]:
    regra = REGRAS.get(p.acao)
    if regra is None:
        return False, "ação desconhecida"
    if p.papel not in regra["papeis"]:
        return False, "papel sem permissão"
    if p.mfa not in regra["mfa"]:
        return False, "confirme com um fator mais forte"
    if regra["aparelho"] and not p.aparelho_em_dia:
        return False, "atualize o aparelho"
    return True, "ok"
```

Seis pedidos, e o que ela respondeu:

```text
PODE aluno      ler_avisos     ok
PODE professor  lancar_nota    ok
NEGA professor  lancar_nota    atualize o aparelho
NEGA secretaria exportar_tudo  confirme com um fator mais forte
NEGA aluno      lancar_nota    papel sem permissão
NEGA secretaria apagar_banco   ação desconhecida
```

Compare a segunda linha com a terceira. É a **mesma pessoa**, com a mesma senha. Mudou o computador, e a resposta mudou. E a última linha mostra o cuidado mais importante: o que não está na tabela é **negado**.

Em nenhum lugar aparece “está na rede da escola?”.

## O que diz o NIST

A publicação lista sete princípios. Em português simples:

- Todo dado e todo serviço é um recurso a proteger.
- Toda comunicação é protegida, **esteja onde estiver**.
- O acesso é dado por sessão, com o mínimo necessário.
- A decisão vem de uma política que olha identidade, aparelho e comportamento.
- A organização acompanha o estado de seus aparelhos.
- Autenticar e autorizar acontecem **antes** do acesso, e continuam depois.
- O que se aprende com os registros melhora a política.

## Começar sem parar a escola

**Um passo de cada vez**

```fluxo
Liste pessoas, aparelhos e aplicações
MFA forte para quem administra
Escolha uma aplicação importante
Ponha a decisão na frente dela, só registrando
Leia o que teria sido negado
Passe a negar de verdade
Repita com a próxima
```

O passo “só registrando” evita o desastre de segunda-feira. Você descobre que a impressora da secretaria depende daquele acesso **antes** de cortá-lo.

- [ ] Sei quais aplicações confiam só na rede
- [ ] Administradores usam fator resistente a phishing
- [ ] A negativa diz à pessoa o que fazer
- [ ] Existe um plano para quando o serviço de identidade cair

> [!nao] Comprar “o Zero Trust”
>
> Nenhuma caixa entrega isso pronto. Um produto ajuda em uma parte, como identidade ou acesso remoto. A lista de quem pode fazer o quê só a sua organização consegue escrever.

> [!atencao] O nome assusta as pessoas
>
> “Confiança zero” soa como “não confiamos em você”. Explique que a regra protege **a pessoa**: se roubarem a senha dela, o ladrão ainda não consegue agir em seu nome. E peça confirmação só quando o risco muda. Quem confirma tudo, o tempo todo, para de ler.

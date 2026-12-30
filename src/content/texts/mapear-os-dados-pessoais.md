> [!definicao]
>
> **Mapear dados pessoais** é descobrir quais existem, onde, para quê, quem vê, para onde vão e quando somem. O resultado por escrito é o **registro das operações de tratamento**, que a LGPD pede (art. 37). Em inglês, *ROPA*.

> [!analogia] Arrumar a casa para mudar
>
> Você jura que sabe tudo o que tem. Aí abre as gavetas: três carregadores sem dono, os boletins de 2009, um documento do inquilino antigo. A mudança obriga a perguntar de cada coisa: é nosso? serve para quê? vai ou fica?

```animacao
gavetas-da-mudanca
```

## Duas buscas

| Busca | Acha | Não acha |
| --- | --- | --- |
| **conversar** com cada área | o porquê, a planilha, o papel | o que esqueceram |
| **varrer** os sistemas | o que ninguém lembrava | o motivo |

Faça as duas. Uma corrige a outra.

## Varrer o banco

O banco da escola tem três tabelas. Uma coluna se chama `obs`, e ninguém desconfia dela:

```py varre.py
import re
import sqlite3
import sys

def cpf_ok(texto):
    n = [int(d) for d in re.sub(r"\D", "", texto)]
    if len(n) != 11 or len(set(n)) == 1:
        return False
    for t in (9, 10):
        if sum(n[i] * (t + 1 - i) for i in range(t)) * 10 % 11 % 10 != n[t]:
            return False
    return True

TIPOS = {
    "CPF": lambda s: any(cpf_ok(m) for m in re.findall(r"\d{3}\.?\d{3}\.?\d{3}-?\d{2}", s)),
    "e-mail": lambda s: re.search(r"[\w.+-]+@[\w-]+\.\w+", s),
    "telefone": lambda s: re.search(r"\(\d{2}\) ?9?\d{4}-\d{4}", s),
    "saúde": lambda s: re.search(r"alergi|remédio|laudo|diabet", s, re.I),
}

banco = sqlite3.connect("escola.db")
for (tabela,) in banco.execute("SELECT name FROM sqlite_master WHERE type = 'table'").fetchall():
    colunas = [c[1] for c in banco.execute(f'PRAGMA table_info("{tabela}")')]
    for coluna in colunas:
        valores = [str(v) for (v,) in banco.execute(f'SELECT "{coluna}" FROM "{tabela}" LIMIT 1000') if v]
        for tipo, testa in TIPOS.items():
            n = sum(bool(testa(v)) for v in valores)
            if n:
                print(f"{tabela}.{coluna:<18} {tipo:<9} em {n} de {len(valores)}")
```

O resultado:

```text saída
aluno.responsavel_email  e-mail    em 3 de 3
venda.obs                CPF       em 2 de 3
venda.obs                saúde     em 1 de 3
log_envio.destino            e-mail    em 1 de 3
log_envio.destino            telefone  em 1 de 3
```

(Os CPFs são números de exemplo, que só passam na conta de verificação.)

Três surpresas. O campo de observação da cantina guarda **CPF** e **saúde de criança**. O registro de envios, que ninguém considerava, tem e-mails e telefone. E o `123.456.789-00` ficou de fora: é um código de referência que só se parece com um CPF.

Repare que o programa **conta**, sem imprimir os valores. Um relatório cheio de CPFs seria mais um lugar a mapear.

O nome do aluno não apareceu. Nome próprio não tem formato. Por isso existe a outra busca.

## A conversa

Vinte minutos com cada área. Não pergunte “vocês tratam dados pessoais?”. Peça: **“me conte como é uma matrícula, do começo ao fim”**. Anote cada vez que alguém diz “aí eu mando para…”.

## O registro

```text registro-tratamento.md
OPERAÇÃO       Matrícula                              Atualizado: 2026-12-30, por Lia
Para quê       matricular e manter contato com a família
Motivo legal   execução de contrato; obrigação legal (histórico escolar)
De quem        alunos (crianças) e responsáveis
Quais dados    nome, nascimento, endereço, contato, alergias (sensível)
Onde fica      banco do portal; pasta de papel, armário 2 da secretaria
Quem vê        secretaria; cantina, só as alergias
Sai para       Portal Fácil (operador); Secretaria de Educação (por lei)
Fora do país?  sim, a nuvem do Portal Fácil; cláusulas no contrato
Até quando     contato: 1 ano após a saída; histórico: permanente
Proteção       segundo fator, cifra no banco, chave no armário
```

Uma ficha dessas por **atividade**, e não por tabela. A escola tem umas quinze.

Organizações pequenas podem usar um registro simplificado; a ANPD tem um modelo pronto.

## Onde ele se esconde

- [ ] Planilhas na área de trabalho e na nuvem pessoal
- [ ] Caixa de e-mail: anexos de 2018
- [ ] Cópias de segurança e ambiente de teste
- [ ] Registros e mensagens de erro
- [ ] Formulários antigos, ainda no ar
- [ ] Grupos de mensagens
- [ ] Papel: ficha, crachá velho, caixa no depósito

## Manter vivo

O mapa muda quando o sistema muda. Três ganchos: a pergunta “há dado pessoal novo?” no pedido de mudança; a varredura todo mês, comparando com a anterior; e a revisão das fichas uma vez por ano, com quem **faz**.

> [!nao] O mapa de 400 linhas
>
> Começar listando toda coluna de todo sistema mata o projeto na terceira semana. Comece pelas cinco atividades que envolvem crianças ou saúde.

> [!atencao] O que fazer com a surpresa
>
> Achou CPF no campo de observação? Não apague correndo. Pergunte por que alguém precisou escrever ali. Provavelmente falta um campo certo, ou uma regra clara.

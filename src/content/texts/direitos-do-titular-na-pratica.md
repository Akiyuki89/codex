> [!definicao]
>
> O **titular** é a pessoa a quem os dados se referem. A LGPD (art. 18) dá a ela direitos: saber se há dados, **ver, corrigir, levar embora, eliminar**, saber com quem foram divididos e retirar o consentimento. Aqui, como atender sem pânico.

> [!analogia] O guarda-roupa da excursão
>
> A mãe vem buscar o casaco. Você confere se é ela **mesmo**, sem pedir a certidão de casamento. Procura em **todas** as caixas, e não só na de cima. Entrega o dela, e não o do vizinho que estava enrolado junto. E anota: “entregue, dia tal”.

```animacao
guarda-roupa-da-excursao
```

## O relógio

| Pedido | Prazo |
| --- | --- |
| confirmar ou dar acesso, em formato **simples** | imediatamente |
| declaração **clara e completa** | até 15 dias do pedido |
| os demais | sem demora; combine um prazo e cumpra |

Organizações de pequeno porte podem ter prazo em dobro, se cumprirem as condições da ANPD. É **de graça** para a pessoa.

Um botão “meus dados” dentro do portal resolve quase tudo: quem está com a sessão aberta já provou quem é.

## Quem está pedindo?

Entregar os dados à pessoa errada é um **vazamento**, feito com educação. E é um golpe conhecido: alguém escreve se passando pela mãe.

- Pedido de dentro da conta, com segundo fator: siga.
- Pedido por e-mail: responda **pelo contato já cadastrado**, e não pelo que veio no pedido.
- Em nome de criança: confira se é o responsável registrado. Cuidado com pais separados e com ordens judiciais.
- Não peça foto do documento, se já dá para confirmar de outro jeito. Você criaria mais um dado a guardar.

## Juntar tudo

Os dados da Ana estão em quatro tabelas e em um fornecedor. Se depender da memória de alguém, algo fica para trás. O programa segue o [mapa](/conceitos/mapear-os-dados-pessoais):

```py junta.py
import json
import sqlite3
import sys

aluno = int(sys.argv[1])
MAPA = {                                   # vem do mapa de dados
    "cadastro": ("aluno", "id"),
    "notas": ("nota", "aluno"),
    "cantina": ("cantina", "aluno"),
    "anotações": ("anotacao", "aluno"),
    "pagamentos": ("boleto", "aluno"),
}
banco = sqlite3.connect("escola.db")
banco.row_factory = sqlite3.Row

pacote, revisar = {}, []
for nome, (tabela, coluna) in MAPA.items():
    linhas = [dict(l) for l in banco.execute(f"SELECT * FROM {tabela} WHERE {coluna} = ?", (aluno,))]
    for l in linhas:
        if l.pop("cita", None):
            revisar.append(l["texto"])
            l["texto"] = "[em revisão: cita outra pessoa]"
    pacote[nome] = linhas
    print(f"{nome:<11} {len(linhas)} registros")
json.dump(pacote, open(f"aluno-{aluno}.json", "w"), ensure_ascii=False, indent=2)
print(f"para uma pessoa revisar: {len(revisar)}")
print("fora do sistema: pasta de papel (armário 2); Portal Fácil (pedir hoje)")
```

O resultado:

```text saída
cadastro    1 registros
notas       2 registros
cantina     2 registros
anotações   2 registros
pagamentos  1 registros
para uma pessoa revisar: 1
fora do sistema: pasta de papel (armário 2); Portal Fácil (pedir hoje)
```

A anotação que cita o **Caio** não pode sair inteira: ele também é titular. O programa separa, e uma pessoa decide o que fazer com o trecho.

## “Apaguem tudo”

Nem sempre se pode. A eliminação tem limites (arts. 16 e 18):

| Dado | Apaga? | Por quê |
| --- | --- | --- |
| foto no mural | sim | dependia do consentimento |
| compras na cantina | sim, após o prazo | não é mais necessário |
| histórico escolar | não | obrigação legal |
| boletos | não ainda | prazo fiscal |
| registro de que ela pediu | não | é a prova do atendimento |

Diga **o que** ficou, **por quê** e **até quando**. “Não podemos apagar por causa da lei”, sem dizer qual, não é resposta.

Quando for apagar, lembre dos cantos: cópias, índice de busca, planilhas, fornecedores. E não corra para restaurar uma cópia antiga no mês seguinte com a pessoa de volta.

## A resposta

```text resposta.md
Olá, Rosa.
Recebemos seu pedido em 30/12 (número 2026-14). Em anexo, os dados da Ana.
Origem: matrícula e uso do portal. Uso: ensino e contato com a família.
Dividimos com: Portal Fácil (sistema) e Secretaria de Educação (por lei).
Uma anotação cita outro aluno; tiramos esse trecho para protegê-lo.
Apagamos: a foto do mural. Mantemos: o histórico, por obrigação legal.
Discorda? Fale com Lia, encarregada. Você também pode procurar a ANPD.
```

Curta, sem juridiquês, com nome de gente no fim. O arquivo vai por dentro do portal, e não por anexo de e-mail aberto.

## Treinar

- [ ] Canal fácil de achar e um botão no portal
- [ ] Quem atende reconhece um pedido, mesmo sem a palavra “LGPD”
- [ ] Programa que junta, testado com um aluno inventado
- [ ] Tabela do que se apaga e do que fica
- [ ] Registro de pedidos: data, tipo, prazo, resposta

> [!nao] O pedido que ninguém reconheceu
>
> “Me tirem dessa lista de vocês” no balcão da secretaria é um pedido de titular. O prazo começou ali, e não quando chegou ao jurídico.

> [!atencao] Faça o seu
>
> Peça os seus próprios dados à escola, como se fosse uma mãe. Marque os dias. Você vai achar o buraco antes dela.

## Fontes

- [LGPD, arts. 16, 18 e 19](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)

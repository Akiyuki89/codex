> [!definicao]
>
> São três modelos de **autorização**. **RBAC** decide pelo **papel** da pessoa. **ABAC**, por **atributos**: turma, horário, situação. **ReBAC**, pela **relação** entre a pessoa e a coisa: dona, responsável, colega de equipe.

> [!analogia] A peça de teatro
>
> Na peça da escola, quem tem o **papel** de rei pode sentar no trono. Mas só na **cena três**, com a cortina aberta. E, no camarim, entram as **mães dos atores**, que não têm papel nenhum: entram porque são **mães** deles. O diretor usa as três regras sem pensar. O problema é quando ele tenta inventar o papel “mãe-do-rei-na-cena-três”.

```animacao
peca-de-teatro-cy
```

## Três perguntas

| Modelo | Pergunta | No portal |
| --- | --- | --- |
| **RBAC** | Que papel você tem? | Professor grava nota |
| **ABAC** | Em que situação? | Só da **sua turma**, com o bimestre **aberto** |
| **ReBAC** | Qual a sua ligação com isto? | A **responsável** pela Lia vê as notas da Lia |

## Papel não chega

```py decide.py (trecho)
def abac(pessoa, acao, nota):
    if acao == "nota.gravar":
        return nota["bimestre_aberto"] and nota["turma"] in pessoa["turmas"]
    return True


LIGACOES = {("marta", "responsavel", "lia"), ("lia", "dona", "nota:1"), ("caio", "dona", "nota:2")}


def rebac(quem, nota):
    if (quem, "dona", nota) in LIGACOES:
        return True
    return any((filho, "dona", nota) in LIGACOES for (r, tipo, filho) in LIGACOES if r == quem and tipo == "responsavel")
```

As respostas:

```text
RBAC  professora grava nota: True
ABAC  turma 401, bimestre aberto=True: True
ABAC  turma 502, bimestre aberto=True: False
ABAC  turma 401, bimestre aberto=False: False
ReBAC lia vê nota:1: True
ReBAC marta vê nota:1: True
ReBAC marta vê nota:2: False
```

Só com o papel, a Bia gravaria nota em **qualquer** turma, em qualquer mês. O papel abriu a porta do prédio, e os atributos escolheram a sala.

A Marta não é dona da nota 1. Chega a ela em **dois passos**: é responsável pela Lia, e a Lia é dona da nota. Quando a guarda muda, apaga-se **uma ligação**, e todo o resto se ajusta.

## O sintoma do papel demais

```text papéis de uma escola real demais
professor
professor-401
professor-401-manha
professor-401-manha-substituto
professor-401-manha-substituto-2026
```

Cada linha dessas é um **atributo** disfarçado de papel. A turma, o turno e o ano são dados, e pertencem à tabela. O papel é só `professor`.

## Qual escolher

| Situação | Comece por |
| --- | --- |
| Poucos cargos, regras estáveis | RBAC |
| Regras com data, lugar, valor, estado | RBAC com alguns atributos |
| Pastas, equipes, famílias, compartilhamento | ReBAC |

Quase todo sistema acaba com uma mistura. Não é defeito. Defeito é a mistura **espalhada** por oitenta arquivos.

## Um lugar só para decidir

**Toda ação passa por aqui**

```fluxo
A rota pergunta: pode(pessoa, ação, coisa)?
A função junta papel, atributos e ligações
Nenhuma regra disse sim? Então não
A decisão vai para o log, com o motivo
```

Assim, “quem pode reabrir uma nota?” tem resposta em um arquivo, e a mudança acontece uma vez. Ferramentas como OPA, Cedar e OpenFGA fazem esse papel fora do código, quando há muitos sistemas.

## A tabela que vira teste

| Quem | Ação | Coisa | Esperado |
| --- | --- | --- | --- |
| Professora da 401 | gravar | nota da 401 | sim |
| Professora da 401 | gravar | nota da **502** | **não** |
| Aluna | ler | nota **de outro** | **não** |
| Responsável, após perder a guarda | ler | nota do filho | **não** |
| Sem login | qualquer | qualquer | **não** |

Mostre essa tabela à coordenação. Ela entende, corrige, e você ganha os testes prontos.

- [ ] A coisa entra na pergunta, e não só a ação
- [ ] Ação nova nasce negada para todos
- [ ] Há mais testes de “não” do que de “sim”

> [!nao] Esconder o botão e parar aí
>
> Tirar “Editar” da tela da aluna é gentileza com ela. Quem decide é o **servidor**, em cada pedido. A rota continua lá, com botão ou sem botão.

> [!atencao] Papel guardado no token envelhece
>
> Se o papel viaja dentro do token, a pessoa que perdeu o cargo às 14h continua com ele até o token vencer. Use tokens curtos, e consulte a fonte antes das ações graves.

> [!definicao]
>
> Algo é **seguro por padrão** quando, sem fazer nada especial, a pessoa fica protegida. Para se expor, ela precisa **decidir**. Vale para um produto, e aqui vale para as peças que o time usa ao programar: a função de consulta, o modelo de página, o cookie.

> [!analogia] A tomada de três pinos
>
> Ninguém faz curso para não ligar o fio terra errado. O formato **não deixa**. Antes, havia avisos, treinamento e choques. Depois, um pino. E, quando alguém corta o pino com alicate, todo mundo que passa **vê**.

```animacao
tomada-de-tres-pinos
```

## Por que avisos não bastam

Um sistema tem quinhentas consultas ao banco. Se cada pessoa acerta 99% das vezes, há **cinco** falhas. A revisão pega quatro. Sobra uma, e uma basta.

A pergunta melhor é: dá para fazer com que a consulta errada **nem funcione**?

## Uma consulta que se recusa

Aqui está uma função da casa. Ela exige que o texto da consulta e os valores venham **separados**, e reconhece quando alguém colou um valor no texto:

```py banco.py
import re
import sqlite3

_con = sqlite3.connect("escola.db")

class ConsultaPerigosa(Exception):
    pass

def consulta(sql, **valores):
    """Único jeito de consultar. Valores sempre por nome: consulta("... = :id", id=3)"""
    if re.search(r"['\"]|=\s*\d", sql):
        raise ConsultaPerigosa("há um valor dentro do texto; passe como parâmetro")
    usados = set(re.findall(r":(\w+)", sql))
    if usados != set(valores):
        raise ConsultaPerigosa(f"parâmetros não combinam: {usados ^ set(valores)}")
    return _con.execute(sql, valores).fetchall()
```

```py usa.py
from banco import ConsultaPerigosa, consulta

nome = "Joana D'Arc"
print(consulta("SELECT id, turma FROM alunos WHERE nome = :nome", nome=nome))

try:
    consulta(f"SELECT id FROM alunos WHERE nome = '{nome}'")
except ConsultaPerigosa as e:
    print("recusada:", e)
```

O resultado:

```text saída
[(2, '7B')]
recusada: há um valor dentro do texto; passe como parâmetro
```

A primeira funciona, até com apóstrofo no nome. A segunda, o erro clássico de [injeção de SQL](/conceitos/sql-injection), falha **no computador de quem escreveu**, no primeiro teste. Não chega à revisão.

A checagem do texto é simples e não pega todo caso. Quem protege de verdade são os parâmetros. Ela serve para avisar cedo. Em Python, o tipo `LiteralString` faz algo parecido antes mesmo de rodar.

## Três regras para criar a peça

**1. Sem configurar, é seguro.**

```py cookie.py
def cookie_de_sessao(valor, *, dias=0, perigo_permitir_http=False, perigo_visivel_ao_javascript=False):
    partes = [f"sessao={valor}", "Path=/", "SameSite=Lax"]
    if not perigo_permitir_http:
        partes.append("Secure")
    if not perigo_visivel_ao_javascript:
        partes.append("HttpOnly")
    if dias:
        partes.append(f"Max-Age={min(dias, 30) * 86400}")
    return "; ".join(partes)

print(cookie_de_sessao("abc"))
print(cookie_de_sessao("abc", dias=365))
```

O resultado:

```text saída
sessao=abc; Path=/; SameSite=Lax; Secure; HttpOnly
sessao=abc; Path=/; SameSite=Lax; Secure; HttpOnly; Max-Age=2592000
```

Quem não sabe nada sobre cookies recebe os três cuidados. Quem pediu um ano recebeu trinta dias.

**2. O inseguro tem nome que assusta.** `perigo_permitir_http=True` salta aos olhos em uma revisão, e dá para **procurar** no projeto inteiro. O React faz igual com `dangerouslySetInnerHTML`.

**3. O erro ensina.** A mensagem diz o que fazer, e não só que falhou.

## A estrada pavimentada

Empresas grandes chamam isso de *paved road*. O time central mantém um modelo de projeto com login, registro, cabeçalhos e esteira prontos. Ninguém é obrigado a usar. Mas quem sai da estrada cuida sozinho do que ela dava de graça. Costuma bastar.

| Falha que se repete | Peça |
| --- | --- |
| consulta montada por texto | a função `consulta` |
| rota sem checagem de quem pode | rota que **exige** declarar a permissão |
| cabeçalhos esquecidos | servidor com todos ligados |
| segredo no código | modelo que só lê do cofre |
| depósito aberto na nuvem | módulo do Terraform que já nasce fechado |

A segunda linha merece atenção. Em vez de lembrar de proteger, a rota **sem** permissão declarada nem sobe:

```py rotas.py
rotas = {}

def rota(caminho, *, quem=None):
    if quem is None:
        raise SystemExit(f"{caminho}: diga quem pode usar. Para todos, escreva quem='publico'")
    return lambda f: rotas.setdefault(caminho, (quem, f))

@rota("/", quem="publico")
def inicio(): ...

@rota("/boletim/<id>", quem="responsavel vinculado")
def boletim(id): ...

@rota("/exportar")
def exportar(): ...
```

O resultado:

```text saída
/exportar: diga quem pode usar. Para todos, escreva quem='publico'
```

O esquecimento virou um erro de cinco segundos.

## Adoção

- [ ] A peça é **mais curta** de usar que a alternativa
- [ ] Está no modelo de projeto novo
- [ ] A ferramenta de análise acusa quem usa o jeito antigo
- [ ] Há uma pessoa que responde dúvidas
- [ ] Alguém mede: quantas consultas ainda não usam?

> [!nao] Peça que ninguém consegue usar
>
> Se a biblioteca segura não faz o que o time precisa, eles a contornam, e agora você tem dois jeitos. Pergunte por que contornaram.

> [!atencao] Comece pela falha repetida
>
> Olhe as últimas dez falhas. A que aparece três vezes é a sua primeira peça.

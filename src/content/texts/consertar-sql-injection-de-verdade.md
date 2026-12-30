> [!definicao]
>
> **Consertar** SQL injection é fazer com que **nenhum** texto de fora participe da montagem do comando: valores vão como **parâmetros**, e o que não pode ser parâmetro é escolhido em uma **lista fixa**.

> [!analogia] Trocar o cano, e não o pano
>
> A cozinha alaga toda semana. Há panos ótimos no chão e um balde novo. Um dia, alguém desliga o registro, abre a parede e troca um metro de cano. Sujou a casa por uma tarde. Os panos voltaram para a gaveta.

```animacao
cano-e-nao-pano
```

## Achar todas

Uma busca por texto se perde em comentários e em linhas quebradas. Um programa que lê a **estrutura** do Python não se engana assim:

```py acha.py
import ast
from pathlib import Path

def montado(no):
    return isinstance(no, ast.JoinedStr) and any(isinstance(v, ast.FormattedValue) for v in no.values) \
        or isinstance(no, ast.BinOp) and isinstance(no.op, (ast.Add, ast.Mod)) \
        or isinstance(no, ast.Call) and getattr(no.func, "attr", "") == "format"

for arq in sorted(Path("portal").glob("*.py")):
    for f in ast.walk(ast.parse(arq.read_text())):
        if not isinstance(f, ast.FunctionDef):
            continue
        suspeitas = {t.id for n in ast.walk(f) if isinstance(n, ast.Assign) and montado(n.value)
                     for t in n.targets if isinstance(t, ast.Name)}
        for n in ast.walk(f):
            if isinstance(n, ast.Call) and getattr(n.func, "attr", "") == "execute" and n.args:
                a = n.args[0]
                if montado(a) or isinstance(a, ast.Name) and a.id in suspeitas:
                    print(f"{arq}:{n.lineno}  {f.name}()")
```

O resultado:

```text saída
portal/alunos.py:2  buscar()
portal/relatorio.py:3  por_coluna()
portal/relatorio.py:6  varios()
```

Três achados, e o comentário foi ignorado. Para outras linguagens e projetos grandes, use o [Semgrep](/conceitos/semgrep-e-codeql), que tem regras prontas.

## Os quatro casos “que não dá”

**1. Lista de valores.** Um ponto de interrogação para cada item:

```py casos.py
import sqlite3

b = sqlite3.connect(":memory:")
b.executescript("""CREATE TABLE alunos(id INT, nome TEXT, turma TEXT);
INSERT INTO alunos VALUES (1,'Ana','7A'),(2,'Caio','7A'),(3,'Sean O''Brien','7B'),(4,'100% Dedicada','7B');""")

def por_ids(ids):
    if not ids:
        return []
    marcas = ",".join("?" * len(ids))                       # só interrogações, nunca o valor
    return b.execute(f"SELECT nome FROM alunos WHERE id IN ({marcas})", list(ids)).fetchall()

def contem(trecho):
    t = trecho.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    return b.execute("SELECT nome FROM alunos WHERE nome LIKE ? ESCAPE '\\'", (f"%{t}%",)).fetchall()

COLUNAS = {"nome": "nome", "turma": "turma, nome"}

def ordenados(por, sentido="asc"):
    ordem = COLUNAS.get(por, "nome")                         # fora da lista cai no padrão
    return b.execute(f"SELECT nome FROM alunos ORDER BY {ordem} {'DESC' if sentido == 'desc' else 'ASC'}").fetchall()

print("lista:  ", por_ids([1, 3]))
print("contém: ", contem("%"))
print("ordem:  ", ordenados("coluna que não existe")[:2])
```

O resultado:

```text saída
lista:   [('Ana',), ("Sean O'Brien",)]
contém:  [('100% Dedicada',)]
ordem:   [('100% Dedicada',), ('Ana',)]
```

**2. Busca por trecho.** O `%` e o `_` têm significado no `LIKE`. Não é injeção, e atrapalha: sem o cuidado acima, buscar `%` traria todos.

**3. Nome de coluna, tabela ou sentido.** Não existe parâmetro para isso. O texto de fora **escolhe** em um dicionário, e nunca entra no comando.

**4. Filtros opcionais.** Monte a lista de condições com pedaços **fixos** e, ao lado, a lista de valores. Ou use o construtor de consultas do seu framework.

## O que não conserta

- **Escapar aspas à mão.** Esquece-se um lugar, ou o valor é numérico e nem tem aspas.
- **Proibir palavras.** Bloqueia a aluna *Selecta* e deixa passar o resto.
- **Só o WAF.** Ganha tempo, e a falha fica.
- **“Usamos ORM.”** Ajuda muito, até a primeira consulta crua com texto montado. Procure `raw`, `execute`, `DB::raw`, `$queryRawUnsafe`.
- **Procedimento no banco** que monta texto por dentro. O problema só mudou de endereço.

## O plano para um sistema antigo

**Duzentas consultas**

```fluxo
Rodar o buscador e contar
Baixar a permissão da conta do banco hoje
Consertar primeiro as telas sem login
Depois as que devolvem dado pessoal
Trava na esteira: nenhuma consulta nova montada
Baixar o número toda semana, à vista de todos
```

O quinto passo vem **antes** de terminar o resto. Sem ele, conserta-se de um lado e nasce do outro.

- [ ] Um teste com `O'Brien` em cada tela consertada.
- [ ] Revisão por outra pessoa.
- [ ] Zero exceções “porque vem de lugar confiável”. O nome salvo ontem volta hoje como texto.

A última linha tem nome: **segunda ordem**. O valor entra direitinho por uma tela e explode em outra, que o tirou do banco e concatenou.

> [!nao] Código de exemplo
>
> O buscador é didático: enxerga dentro de uma função, e não entre arquivos. Rodou sobre dois arquivos criados para isso.

> [!atencao] Conte hoje
>
> Rode uma busca e escreva o número em um lugar visível. Um número que desce toda semana motiva mais do que qualquer política.

## Fontes

- [OWASP: consultas parametrizadas](https://cheatsheetseries.owasp.org/cheatsheets/Query_Parameterization_Cheat_Sheet.html)
- [Python: `sqlite3`](https://docs.python.org/3/library/sqlite3.html)

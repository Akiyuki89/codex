> [!definicao]
>
> Nesta **missão** você faz os dois papéis com o **mesmo código**: acha os defeitos da loja, prova cada um com valores inofensivos e entrega a versão corrigida com testes que impedem a volta.

> [!analogia] O mecânico e o carro da tia
>
> A tia diz que o carro “está ótimo”. O mecânico dá uma volta, anota oito barulhos e mostra cada um com ela no banco do lado. Conserta. Antes de devolver, faz **a mesma** volta, pelas mesmas ruas, com a lista na mão. O silêncio, desta vez, tem prova.

```animacao
carro-da-tia
```

## A loja

Salve como `loja.py`. São seis funções, sem servidor, para caber na cabeça:

```py loja.py
import sqlite3

banco = sqlite3.connect(":memory:")
banco.executescript("""
CREATE TABLE produtos(id INTEGER, nome TEXT, preco INTEGER);
CREATE TABLE pedidos(id INTEGER PRIMARY KEY, dono TEXT, produto INTEGER, qtd INTEGER, total INTEGER, estado TEXT);
CREATE TABLE contas(nome TEXT PRIMARY KEY, saldo INTEGER);
INSERT INTO produtos VALUES (1,'Suco d''uva',600),(2,'Bolo',750);
INSERT INTO contas VALUES ('ana',2000),('caio',2000);
""")
REGISTRO = []

def buscar(texto):
    return banco.execute("SELECT id, nome, preco FROM produtos WHERE nome LIKE '%" + texto + "%'").fetchall()

def vitrine(texto):
    return f"<h1>Resultados para {texto}</h1>"

def comprar(quem, produto, qtd, preco):
    total = preco * qtd
    banco.execute("UPDATE contas SET saldo = saldo - ? WHERE nome = ?", (total, quem))
    return banco.execute("INSERT INTO pedidos(dono, produto, qtd, total, estado) VALUES (?,?,?,?,'pago')",
                         (quem, produto, qtd, total)).lastrowid

def ver_pedido(quem, numero):
    return banco.execute("SELECT * FROM pedidos WHERE id = ?", (numero,)).fetchone()

def estornar(quem, numero):
    dono, total = banco.execute("SELECT dono, total FROM pedidos WHERE id = ?", (numero,)).fetchone()
    banco.execute("UPDATE contas SET saldo = saldo + ? WHERE nome = ?", (total, dono))
    banco.execute("UPDATE pedidos SET estado = 'estornado' WHERE id = ?", (numero,))

def entrar(quem, senha):
    REGISTRO.append(f"entrada de {quem} com senha {senha}")
    return True
```

**Pare aqui.** Leia com calma e escreva os defeitos que achar, antes de rolar a tela. São oito. Vinte minutos é um bom tempo.

## A prova

Cada linha é uma frase que **deveria** ser verdade. Repare nos valores: um apóstrofo, um negrito, um número negativo.

```py prova.py
import importlib
import sys

L = importlib.import_module(sys.argv[1])
saldo = lambda n: L.banco.execute("SELECT saldo FROM contas WHERE nome=?", (n,)).fetchone()[0]

def tenta(f, *a):
    try:
        return f(*a)
    except Exception as e:
        return e

def recusa(f, *a):
    return isinstance(tenta(f, *a), (ValueError, PermissionError, TypeError))

def estorno_unico():
    n = tenta(L.comprar, "ana", 2, 1, 750)
    antes = saldo("ana")
    tenta(L.estornar, "ana", n)
    tenta(L.estornar, "ana", n)
    return saldo("ana") == antes + 750

def pedido_alheio():
    n = tenta(L.comprar, "caio", 2, 1, 750)
    return tenta(L.ver_pedido, "ana", n) is None or recusa(L.ver_pedido, "ana", n)

def estorno_alheio():
    n = tenta(L.comprar, "caio", 2, 1, 750)
    antes = saldo("caio")
    tenta(L.estornar, "ana", n)
    return saldo("caio") == antes

def preco_do_servidor():
    antes = saldo("ana")
    tenta(L.comprar, "ana", 2, 1, 1)
    return antes - saldo("ana") in (0, 750)

PROVAS = {"buscar d'uva acha o suco": lambda: [p[0] for p in tenta(L.buscar, "d'uva") or []] == [1] if not isinstance(tenta(L.buscar, "d'uva"), Exception) else False,
          "negrito na busca aparece como texto": lambda: "<b>" not in L.vitrine("<b>oi</b>"),
          "quantidade negativa é recusada": lambda: recusa(L.comprar, "ana", 1, -3, 600),
          "o preço é o do servidor": preco_do_servidor,
          "saldo não fica negativo": lambda: (tenta(L.comprar, "caio", 2, 9, 750), saldo("caio") >= 0)[1],
          "pedido de outra pessoa não aparece": pedido_alheio,
          "estorno só do dono e uma vez": lambda: estorno_alheio() and estorno_unico(),
          "a senha não vai para o registro": lambda: (L.entrar("ana", "segredo-1"), all("segredo-1" not in str(r) for r in L.REGISTRO))[1]}
verdes = 0
for nome, f in PROVAS.items():
    ok = bool(f())
    verdes += ok
    print(f"{'passa' if ok else 'FALHA'}  {nome}")
print(f"{verdes} de {len(PROVAS)}")
```

O resultado:

```text saída
FALHA  buscar d'uva acha o suco
FALHA  negrito na busca aparece como texto
FALHA  quantidade negativa é recusada
FALHA  o preço é o do servidor
FALHA  saldo não fica negativo
FALHA  pedido de outra pessoa não aparece
FALHA  estorno só do dono e uma vez
FALHA  a senha não vai para o registro
0 de 8
```

Todas falham, como deve ser. Uma prova que passa **antes** do conserto não prova nada.

## O conserto

Tente antes de olhar. As duas funções mais interessantes:

```py
def comprar(quem, produto, qtd, preco_da_tela=None):          # recebido e ignorado de propósito
    if type(qtd) is not int or not 1 <= qtd <= 10:
        raise ValueError("quantidade")
    linha = banco.execute("SELECT preco FROM produtos WHERE id = ?", (produto,)).fetchone()
    if not linha:
        raise ValueError("produto")
    total = linha[0] * qtd
    with banco:                                                # tudo ou nada
        if banco.execute("UPDATE contas SET saldo = saldo - ? WHERE nome = ? AND saldo >= ?",
                         (total, quem, total)).rowcount != 1:
            raise ValueError("saldo insuficiente")
        return banco.execute("INSERT INTO pedidos(dono, produto, qtd, total, estado) VALUES (?,?,?,?,'pago')",
                             (quem, produto, qtd, total)).lastrowid

def estornar(quem, numero):
    with banco:
        if banco.execute("UPDATE pedidos SET estado = 'estornado' WHERE id = ? AND dono = ? AND estado = 'pago'",
                         (numero, quem)).rowcount != 1:
            raise PermissionError("não há o que estornar")
        banco.execute("UPDATE contas SET saldo = saldo + (SELECT total FROM pedidos WHERE id = ?) WHERE nome = ?",
                      (numero, quem))
```

Cada `UPDATE` **pergunta e grava** na mesma linha. O estorno resolve três coisas de uma vez: dono, repetição e corrida.

```text saída
passa  buscar d'uva acha o suco
passa  negrito na busca aparece como texto
passa  quantidade negativa é recusada
passa  o preço é o do servidor
passa  saldo não fica negativo
passa  pedido de outra pessoa não aparece
passa  estorno só do dono e uma vez
passa  a senha não vai para o registro
8 de 8
```

## Os oito, com o caminho

| Defeito | Artigo |
| --- | --- |
| consulta montada com texto | [consertar SQL injection](/conceitos/consertar-sql-injection-de-verdade) |
| página sem escape | [consertar XSS](/conceitos/consertar-xss-escapar-sanear-e-csp) |
| quantidade negativa e preço da tela | [falhas de lógica](/conceitos/falhas-de-logica-comprar-por-valor-negativo) |
| saldo sem trava | [condições de corrida](/conceitos/condicoes-de-corrida-gastar-o-mesmo-saldo-duas-vezes) |
| pedido alheio e estorno sem dono | [IDOR](/conceitos/idor-no-laboratorio-trocar-um-numero) |
| senha no registro | [logs que ajudam](/conceitos/logs-que-ajudam-no-dia-do-ataque) |

Quantos você achou lendo? Cinco já é muito bom. O estorno repetido costuma ser o último.

## Entregar

- [ ] Um [relatório](/conceitos/escrever-o-relatorio) de duas páginas: impacto primeiro, prova depois.
- [ ] A prova no repositório, rodando na esteira.
- [ ] Uma busca pelo mesmo padrão em outros sistemas da escola.
- [ ] Uma ideia para que o defeito não **possa** nascer de novo.

## Ir além

Ponha a loja atrás de um servidor HTTP e acrescente sessão, [CSRF](/conceitos/csrf-no-laboratorio-e-samesite) e [limite](/conceitos/limite-de-tentativas-que-funciona). Troque o SQLite pelo PostgreSQL e rode compras simultâneas. Depois, enfrente uma aplicação grande: o Juice Shop, no [laboratório](/conceitos/montar-o-alvo-e-o-proxy) fechado.

> [!nao] Uma loja sem porta
>
> Não há rede nem servidor aqui. A função `entrar` aceita tudo, porque a missão é outra: não a copie. A versão corrigida cobre as oito provas, e não é uma loja pronta.

> [!atencao] Troque com alguém
>
> Plante um nono defeito e passe o arquivo a um colega. Achar é bom treino. Esconder ensina ainda mais sobre como eles nascem.

## Fontes

- [OWASP: guia de testes](https://owasp.org/www-project-web-security-testing-guide/)
- [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/)

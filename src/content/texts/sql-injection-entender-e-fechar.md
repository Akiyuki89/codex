> [!definicao]
>
> Há **SQL injection** quando um programa monta o comando do banco **colando** texto que veio de fora. O banco recebe uma frase só e não tem como saber que parte era dado. No catálogo é o **CWE-89**.

> [!analogia] O bolo que veio com a instrução escrita
>
> Pelo telefone: “escreve ‘Parabéns, Ana’, em azul”. O bolo chega com “Parabéns, Ana, em azul” no glacê. O confeiteiro ouviu tudo junto e não sabia onde acabava a frase e onde começava o pedido.

```animacao
bolo-com-instrucao
```

## A falha, sem ataque nenhum

Rosa procura pelo professor **D'Ávila**. É um sobrenome comum.

```py busca.py
import sqlite3

banco = sqlite3.connect(":memory:")
banco.executescript("""
CREATE TABLE professores (nome TEXT, sala TEXT);
INSERT INTO professores VALUES ('Lima', '12'), ('D''Ávila', '7');
""")

def colando(nome):
    return banco.execute(f"SELECT nome, sala FROM professores WHERE nome = '{nome}'").fetchall()

def com_parametro(nome):
    return banco.execute("SELECT nome, sala FROM professores WHERE nome = ?", (nome,)).fetchall()

for nome in ("Lima", "D'Ávila"):
    for f in (colando, com_parametro):
        try:
            r = f(nome)
        except sqlite3.Error as e:
            r = f"ERRO: {e}"
        print(f"{nome:<8} {f.__name__:<14} {r}")
```

O resultado:

```text saída
Lima     colando        [('Lima', '12')]
Lima     com_parametro  [('Lima', '12')]
D'Ávila  colando        ERRO: near "Ávila": syntax error
D'Ávila  com_parametro  [("D'Ávila", '7')]
```

O apóstrofo do sobrenome **fechou** o texto antes da hora. O resto, `Ávila'`, foi lido como comando, e o banco reclamou. Ninguém atacou nada. Só que, se um nome consegue quebrar a frase, alguém mal-intencionado consegue **reescrevê-la**. O defeito é o mesmo.

## Por que o parâmetro resolve

**Dois caminhos separados**

```fluxo
programa -> banco: comando com um lugar vazio (?)
banco -> banco: entende e prepara o comando
programa -> banco: o valor, à parte
banco -> programa: resultado
```

O comando já foi entendido quando o valor chega. Nada no valor muda o comando, seja apóstrofo, seja o que for. Por isso a correção não depende de adivinhar o que a pessoa vai digitar.

## O que o parâmetro não cobre

Ele serve para **valores**. Nome de tabela, de coluna e a direção da ordenação fazem parte do comando. Para esses, use uma **lista fixa**:

```py ordenar.py
COLUNAS = {"nome": "nome", "sala": "sala"}
DIRECAO = {"crescente": "ASC", "decrescente": "DESC"}

def ordenar(coluna, direcao):
    try:
        return f"SELECT nome, sala FROM professores ORDER BY {COLUNAS[coluna]} {DIRECAO[direcao]}"
    except KeyError as e:
        return f"recusado: {e} não está na lista"

print(ordenar("sala", "decrescente"))
print(ordenar("salario", "crescente"))
```

O resultado:

```text saída
SELECT nome, sala FROM professores ORDER BY sala DESC
recusado: 'salario' não está na lista
```

O que entra na frase são textos **seus**, escolhidos pela entrada da pessoa. Nunca o texto dela.

## Falsas correções

| Ideia | Por que não basta |
| --- | --- |
| trocar aspas por aspas duplas à mão | há codificações e contextos em que escapa |
| bloquear palavras como `SELECT` | barra textos legítimos e deixa passar outros |
| “usamos ORM” | ORM também aceita SQL cru montado com texto |
| validar só na tela | quem ataca não usa a sua tela |
| WAF | atrapalha e ganha tempo, sem consertar |

Valide a entrada mesmo assim, porque é boa prática. Só não conte com isso como a defesa principal.

## O estrago possível

Depende do que a **conta do banco** pode fazer. Com permissão demais, uma busca de professor alcança notas, senhas e pagamentos. A conta do portal deveria ler e escrever só nas tabelas dele, sem criar, sem apagar tabela e sem enxergar as da cantina. É o [menor privilégio](/conceitos/menor-privilegio) funcionando como segunda barreira.

## Reconhecer nos registros

| Onde | Sinal |
| --- | --- |
| aplicação | erros de sintaxe do banco, que em produção deveriam ser zero |
| servidor web | a mesma página pedida centenas de vezes com pequenas variações |
| banco | consulta muito mais lenta do que o normal, ou devolvendo linhas demais |
| WAF | regra de SQLi disparando de uma origem |

```text app.log
09:01:12 INFO  busca professor ok 12ms
09:03:40 ERROR sqlite3.OperationalError: near "Ávila": syntax error rota=/professores ip=10.20.1.8
14:22:01 ERROR sqlite3.OperationalError: near "x": syntax error rota=/professores ip=10.20.7.90
14:22:02 ERROR sqlite3.OperationalError: near "x": syntax error rota=/professores ip=10.20.7.90
14:22:03 ERROR sqlite3.OperationalError: unrecognized token rota=/professores ip=10.20.7.90
```

```bash
grep -E 'syntax error|unrecognized token' app.log | grep -oE 'ip=[0-9.]+' | sort | uniq -c | sort -rn
```

```text saída
      3 ip=10.20.7.90
      1 ip=10.20.1.8
```

Um erro isolado é alguém com apóstrofo no nome. Três por segundo é outra história. Os **dois** pedem a mesma correção, porque a mesma linha está errada.

## Achar no código

- [ ] Procurar por comandos SQL com `f"`, `+`, `%` ou `format`.
- [ ] Regra de [SAST](/conceitos/sast-sem-afogar-o-time) que barra novas ocorrências.
- [ ] Teste automático com `D'Ávila` em todos os campos de busca.
- [ ] Mensagem de erro genérica para a pessoa, detalhe só no registro.
- [ ] Conta do banco com o mínimo.

> [!nao] Sem texto de ataque
>
> A página mostra a causa com um sobrenome real. Para praticar o lado do teste em ambiente feito para isso, use os laboratórios gratuitos de SQL injection da PortSwigger Web Security Academy.

> [!atencao] Um campo por dia
>
> Coloque um apóstrofo no nome do seu cadastro de teste e navegue pelo sistema inteiro. Cada erro 500 é um lugar para olhar.

## Fontes

- [OWASP: prevenir SQL injection](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
- [CWE-89](https://cwe.mitre.org/data/definitions/89.html)

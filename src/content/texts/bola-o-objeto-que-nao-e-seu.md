> [!definicao]
>
> **BOLA** (*Broken Object Level Authorization*) é quando a API recebe o número de um objeto e entrega, muda ou apaga, sem conferir se quem pede **tem direito àquele objeto**. É o [IDOR](/conceitos/idor-no-laboratorio-trocar-um-numero) no vocabulário das APIs.

> [!analogia] O armário da piscina, chave 12
>
> O clube confere a carteirinha na entrada. Ótimo. Lá dentro, qualquer chave abre qualquer armário, desde que se saiba o número. “Mas só sócio entra!”, defende o gerente. Exato. E o armário 12 é de **outro** sócio.

```animacao
armario-da-piscina
```

## Os três que passam

O caso `/alunos/42` já tem teste em muita empresa. Estes não:

**1. A corrente.** Em `/turmas/7A/alunos/42/notas`, o programa confere que a turma 7A é da professora. E o aluno 42, é **da 7A**? Se ninguém pergunta, basta usar a turma certa com um aluno qualquer.

**2. A lista.** `/pedidos?dono=caio` filtra pelo que veio no endereço, em vez de filtrar por quem pergunta.

**3. O recado para depois.** A API confere a permissão e põe na fila: “gerar boletim 42”. O programa que atende a fila roda como administrador e entrega o arquivo em um endereço que qualquer um abre.

## A corrente, na prática

```py corrente.py
import sqlite3

b = sqlite3.connect(":memory:")
b.executescript("""
CREATE TABLE turmas(id TEXT, professora TEXT);
CREATE TABLE alunos(id INT, turma TEXT);
CREATE TABLE notas(aluno INT, valor INT);
INSERT INTO turmas VALUES ('7A','bia'),('7B','davi');
INSERT INTO alunos VALUES (41,'7A'),(42,'7B');
INSERT INTO notas VALUES (41,8),(42,6);
""")

def solta(quem, turma, aluno):
    if not b.execute("SELECT 1 FROM turmas WHERE id=? AND professora=?", (turma, quem)).fetchone():
        return 404
    return b.execute("SELECT valor FROM notas WHERE aluno=?", (aluno,)).fetchall()

def presa(quem, turma, aluno):
    linhas = b.execute("""SELECT n.valor FROM notas n
        JOIN alunos a ON a.id = n.aluno
        JOIN turmas t ON t.id = a.turma
        WHERE t.professora = ? AND t.id = ? AND a.id = ?""", (quem, turma, aluno)).fetchall()
    return linhas or 404

for f in (solta, presa):
    print(f"{f.__name__:<6} aluno da turma: {f('bia', '7A', 41)}   aluno de outra: {f('bia', '7A', 42)}")
```

O resultado:

```text saída
solta  aluno da turma: [(8,)]   aluno de outra: [(6,)]
presa  aluno da turma: [(8,)]   aluno de outra: 404
```

A versão presa faz **uma** pergunta, do dado até a pessoa, passando por todos os elos. Não há como esquecer um, porque sem ele a consulta nem funciona.

## UUID não resolve

Trocar `42` por um código sorteado de 36 letras impede que alguém **conte** de um em um. Só que o código vaza: aparece em endereços compartilhados, em registros, em outra resposta da própria API. Quem o tiver, entra.

Use UUID **e** confira. O primeiro atrasa, o segundo autoriza.

## Onde guardar a regra

| Onde | Vantagem | Cuidado |
| --- | --- | --- |
| na consulta | sem segunda ida ao banco | repetir em toda consulta |
| em uma função central | uma regra só | alguém pode não chamar |
| no [banco, por linha](/conceitos/autorizacao-que-nao-se-esquece) | vale para tudo | exige passar quem pergunta |
| no portão da API | tira o login do caminho | **não conhece** o dono do objeto |

A última linha surpreende gente experiente. O *gateway* sabe se o token vale. Não sabe se o boletim 42 é do Jorge.

## A fila

Leve a pessoa junto na mensagem, e confira de novo na hora de entregar:

```json
{ "tarefa": "gerar_boletim", "aluno": 42, "pedido_por": "u7", "em": "2026-12-30T10:00:00-03:00" }
```

O arquivo pronto sai por uma rota **com** conferência, ou por um endereço assinado que vence em minutos.

## Testar sozinho

Com um contrato OpenAPI e duas contas, dá para gerar o teste: para cada rota com `{id}`, criar um objeto com a conta A e pedir com a B. O [laboratório de IDOR](/conceitos/idor-no-laboratorio-trocar-um-numero) tem o programa. Para as correntes, acrescente um caso: **pai certo, filho de outro**.

- [ ] Ler, listar, mudar, apagar, baixar.
- [ ] Pai certo com filho alheio.
- [ ] Filtro com o dono de outra pessoa.
- [ ] Arquivo gerado por tarefa, aberto por outra conta.

Para o lado ofensivo, os [laboratórios de API](https://portswigger.net/web-security/api-testing) da Web Security Academy e as salas do TryHackMe usam alvos próprios.

## Perceber

- uma conta que toca **muitos objetos diferentes** em pouco tempo. Uma mãe vê uma ficha, ou três. Quarenta não é família;
- muitos 404 em números seguidos;
- respostas 200 em que o **dono** do objeto não é quem pediu. Exige gravar os dois, e é o melhor sinal de todos.

> [!nao] Banco de brinquedo
>
> O exemplo roda em SQLite, na memória, com seis linhas de dados.

> [!atencao] Uma pergunta na revisão
>
> Diante de qualquer rota com dois números no caminho, pergunte: “onde o código confere que o segundo pertence ao primeiro?” O silêncio é o achado.

## Fontes

- [OWASP: BOLA](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/)

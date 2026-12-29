> [!definicao]
>
> Ler código com olhar de **auditoria** é seguir o dado que vem **de fora** até o ponto em que ele **faz** algo. A entrada se chama **fonte** (*source*). O ponto perigoso, como uma consulta ou um comando, é o **destino** (*sink*). A pergunta é sempre a mesma: **quem conferiu no meio do caminho?**

> [!analogia] O caminho da água até o copo
>
> A água sai do **rio**, passa pela estação, pela caixa e chega ao **copo**. Para saber se é segura, ninguém prova todas as torneiras. Segue-se o **cano**: entrou por onde? Passou pelo **filtro**? Existe algum cano que vai **direto**, sem filtro? É esse cano, que ninguém desenhou na planta, que deixa a turma com dor de barriga.

```animacao
caminho-da-agua-cy
```

## Quatro trechos, antes e depois

O código é de um portal escolar fictício. Rodamos as duas versões com as mesmas entradas.

### 1. Consulta montada com texto

```py antes
def busca_aluno(db, nome):
    return db.execute("SELECT id, nome FROM alunos WHERE nome = '" + nome + "'").fetchall()
```

Repare no `+`: o nome entra **dentro** do comando. Na versão segura, ele vai à parte:

```py depois
def busca_aluno(db, nome):
    return db.execute("SELECT id, nome FROM alunos WHERE nome = ?", (nome,)).fetchall()
```

Procuramos um aluno de verdade, o **Caio D'Ávila**:

```text
antes   OperationalError: near "Ávila": syntax error
depois  [(2, "Caio D'Ávila")]
```

Um simples apóstrofo no nome quebrou a consulta. Se um nome comum muda o **comando**, alguém mal-intencionado também muda. É o [SQL injection](/conceitos/sql-injection).

### 2. Comando montado com texto

```py antes
def conta_linhas(arquivo):
    return subprocess.run("wc -l " + arquivo, shell=True, capture_output=True, text=True).stdout
```

O `shell=True` entrega o texto a um interpretador, que entende muito mais do que nomes. Com uma lista, não há interpretador:

```py depois
def conta_linhas(arquivo):
    r = subprocess.run(["wc", "-l", "--", arquivo], capture_output=True, text=True, check=True, timeout=5)
    return r.stdout
```

Com o arquivo `notas da lia.txt`, a primeira respondeu `0 total`, **errada e sem avisar**. A segunda, `2 anexos/notas da lia.txt`.

### 3. Caminho escolhido por quem pede

```py antes
def le_anexo(nome):
    return open("anexos/" + nome).read()
```

Um nome que **sobe de pasta** sai de `anexos`. Junte, resolva o caminho final, e só então confira:

```py depois
def le_anexo(nome):
    caminho = (ANEXOS / nome).resolve()
    if not caminho.is_relative_to(ANEXOS):
        raise PermissionError("anexo fora da pasta")
    return caminho.read_text(encoding="utf-8")
```

No teste, a primeira leu a configuração do sistema, que mora uma pasta acima. A segunda respondeu `PermissionError: anexo fora da pasta`. Melhor ainda é nem aceitar nomes: use um **número**, e busque o caminho no banco.

### 4. A linha que falta

```py antes
def ve_boletim(db, usuario, boletim_id):
    return db.execute("SELECT nota FROM boletins WHERE id = ?", (boletim_id,)).fetchone()
```

A consulta está bem escrita. Mas o `usuario` chega e **ninguém usa**. A Lia pediu o boletim do Caio e recebeu a nota:

```py depois
def ve_boletim(db, usuario, boletim_id):
    return db.execute(
        "SELECT nota FROM boletins WHERE id = ? AND aluno_id = ?", (boletim_id, usuario["id"])
    ).fetchone()
```

Agora o resultado é `None`. Um parâmetro que ninguém usa é uma das melhores pistas em uma revisão.

---

## O que a ferramenta vê, e o que não vê

O **Bandit** procura padrões perigosos em Python. Na versão “antes”:

```text bandit 1.9.4
2: B404 [LOW] Consider possible security implications associated with the subprocess module.
8: B608 [MEDIUM] Possible SQL injection vector through string-based query construction.
12: B602 [HIGH] subprocess call with shell=True identified, security issue.
```

Achou a consulta e o comando. **Não** achou o caminho do arquivo, a senha escrita no código (`SENHA_DO_BANCO = "aurora-2026"`) nem a permissão esquecida. Um `grep` simples achou os quatro que têm cara de padrão, inclusive a senha:

```bash
grep -niE "shell=True|execute\(.*\+|open\(.*\+|(senha|token|chave)[a-z_]* *= *[\"']" antes.py
```

A falta de permissão não apareceu em **nenhuma** ferramenta. Só quem sabe que “cada aluno vê o seu” percebe.

> [!atencao] Tela vazia não é aprovação
>
> O Bandit do repositório do Ubuntu, 1.7.10, não funciona com o Python 3.14. Ele saiu com código `0` e zero problemas na contagem. A verdade estava no fim do relatório: `Files skipped (1)`. Instalamos a versão atual em um [ambiente próprio](/conceitos/python-para-seguranca). Teste a ferramenta com um arquivo que você **sabe** que está ruim.

## Um roteiro para revisar

**Da entrada ao estrago**

```fluxo
Liste as entradas: formulário, URL, cabeçalho, arquivo, fila
Siga cada uma até o destino
Ache a conferência no caminho
Pergunte: este usuário pode fazer isto com este item?
Veja o que acontece quando dá erro
Escreva um teste que falha antes e passa depois
```

- [ ] Nenhum segredo no código, nem no histórico
- [ ] Erro não mostra detalhe interno ao visitante
- [ ] Dependência nova tem motivo
- [ ] A correção veio com teste

> [!nao] Apontar sem explicar
>
> “Isto está inseguro” não ajuda ninguém. Diga o que pode acontecer, mostre a linha e **sugira** a troca. Revisão boa ensina, e a pessoa escreve certo na próxima.

> [!atencao] Corrija o jeito, e não só a linha
>
> Achou uma consulta montada com `+`? Procure as outras. Se o erro se repete, o caminho fácil está errado: crie uma função segura e bloqueie o padrão antigo na verificação automática.

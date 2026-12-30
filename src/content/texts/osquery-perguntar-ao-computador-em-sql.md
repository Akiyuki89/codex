> [!definicao]
>
> O **osquery** é um programa livre que mostra o sistema operacional como **tabelas** e aceita perguntas em **SQL**. Em vez de decorar dez comandos diferentes, você escreve um `SELECT`.

> [!analogia] Levantar a mão na sala de aula
>
> “Quem veio de ônibus?” Cinco mãos. “Quem veio de ônibus **e** está sem casaco?” Duas. A professora não precisa ir de carteira em carteira. Faz a pergunta certa, e a sala se organiza sozinha.

```animacao
levantar-a-mao
```

## A primeira pergunta

```bash
osqueryi "SELECT name, version, platform FROM os_version;"
```

```text saída
+--------+----------------------------+----------+
| name   | version                    | platform |
+--------+----------------------------+----------+
| Ubuntu | 24.04.5 LTS (Noble Numbat) | ubuntu   |
+--------+----------------------------+----------+
```

São mais de duzentas tabelas: `processes`, `users`, `listening_ports`, `crontab`, `deb_packages`, `chrome_extensions`, `services`. O comando `.tables` mostra todas, e `.schema processes` mostra as colunas.

## Quem atende em que porta?

A informação está em **duas** tabelas. O número da porta em uma, o nome do programa em outra. O `JOIN` liga as duas:

```sql portas.sql
SELECT DISTINCT p.name, l.port, l.address,
       CASE l.address WHEN '127.0.0.1' THEN 'só esta máquina' ELSE 'TODA A REDE' END AS alcance
FROM listening_ports l JOIN processes p USING (pid)
WHERE l.port BETWEEN 8090 AND 8099
ORDER BY l.port;
```

O resultado:

```text saída
+---------+------+-----------+-----------------+
| name    | port | address   | alcance         |
+---------+------+-----------+-----------------+
| python3 | 8095 | 127.0.0.1 | só esta máquina |
| python3 | 8096 | 0.0.0.0   | TODA A REDE     |
+---------+------+-----------+-----------------+
```

Dois programas iguais, com alcances muito diferentes. A mesma consulta serve em Windows e macOS, sem mudar uma letra.

## Uma pergunta de defesa

*Existe programa rodando cujo arquivo já foi apagado do disco?* É um disfarce comum de [mineradores](/conceitos/mineradores-escondidos):

```sql apagados.sql
SELECT name, path, on_disk
FROM processes
WHERE on_disk = 0 AND path != '';
```

O resultado:

```text saída
+---------------+--------------------+---------+
| name          | path               | on_disk |
+---------------+--------------------+---------+
| atualizador-x | /tmp/atualizador-x | 0       |
+---------------+--------------------+---------+
```

## Outras que valem guardar

| Pergunta | Consulta |
| --- | --- |
| quem tem poder total? | `SELECT username FROM users WHERE uid = 0;` |
| o que está agendado? | `SELECT command, path FROM crontab;` |
| que chaves abrem o SSH? | `SELECT username, key_file FROM users JOIN authorized_keys USING (uid);` |
| extensões do navegador | `SELECT name, permissions FROM users JOIN chrome_extensions USING (uid);` |
| tem a biblioteca do aviso? | `SELECT version FROM deb_packages WHERE name = 'liblzma5';` |

A última, feita a cem máquinas, responde em segundos “estamos na notícia de hoje?”.

## De uma para cem máquinas

O `osqueryi` é a versão de conversa. O **`osqueryd`** fica instalado, roda perguntas agendadas e registra só **o que mudou**. Um gerenciador, como o **Fleet**, distribui as perguntas e junta as respostas.

```json
{
  "schedule": {
    "contas_com_poder": {
      "query": "SELECT username FROM users WHERE uid = 0;",
      "interval": 3600
    }
  }
}
```

Se em três meses essa pergunta nunca muda, ótimo. No dia em que aparecer uma linha `added`, alguém precisa saber.

## Cuidados

- [ ] Consulta que percorre o disco (`file`, `hash`) sempre com caminho no `WHERE`. Sem ele, a máquina para.
- [ ] Teste em uma máquina antes de mandar a todas. O próprio osquery tem um vigia que interrompe a consulta pesada.
- [ ] As respostas mostram a vida das pessoas. Pergunte só o necessário, e combine antes.
- [ ] Quem controla o Fleet enxerga todas as máquinas. MFA e registro de quem perguntou o quê.

Ele **não** bloqueia nem remove. É para ver. E em um sistema com [*rootkit*](/conceitos/rootkit-e-bootkit), a tabela mente junto com o sistema.

> [!nao] Rodado em contêiner
>
> As saídas são do osquery 5.19 em Ubuntu 24.04. O Fleet e o modo agendado não foram executados. O “programa apagado” é o `sleep`, copiado com outro nome.

> [!atencao] Troque um comando por mês
>
> Pegue algo que você sempre faz com `ps` ou `ss` e escreva em SQL. Em seis meses você tem um caderno de perguntas que serve a qualquer sistema.

## Fontes

- [osquery: tabelas](https://github.com/osquery/osquery/tree/master/specs)
- [osquery: documentação](https://osquery.readthedocs.io/)

> [!definicao]
>
> A **LGPD** (Lei 13.709/2018) diz como dados de pessoas podem ser usados no Brasil. Os conceitos (titular, controlador, bases legais) estão em [LGPD](/conceitos/lgpd). Aqui, a tradução para quem escreve o sistema: o que vira **coluna, regra, tela e tarefa agendada**.

> [!analogia] A mala que o amigo pediu para guardar
>
> Você guarda só o que ele deixou, não abre, não empresta e sabe **até quando** fica. Se ele pedir, devolve. Se alguém arrombar o armário, você liga na hora. Ninguém precisa de um advogado para entender isso. A lei escreveu essas regras para milhões de malas.

```animacao
mala-do-amigo
```

## Antes de criar a coluna

Quatro perguntas, no próprio pedido de mudança:

| Pergunta | Exemplo bom | Sinal de alerta |
| --- | --- | --- |
| **para quê?** | avisar a família em emergência | “pode ser útil um dia” |
| **com que motivo legal?** | contrato de matrícula | “eles aceitaram os termos” |
| **quem vê?** | secretaria | “todo mundo que tem login” |
| **até quando?** | um ano após a saída | “para sempre” |

Religião, saúde, biometria, origem racial e opinião política são dados **sensíveis**: a régua sobe. Dados de crianças pedem o **melhor interesse** delas, sempre.

## O consentimento não é um `true`

Quando a base **for** o consentimento, ele precisa provar quem aceitou, o quê, quando e qual texto. E precisa dar para voltar atrás:

```sql consentimento.sql
CREATE TABLE consentimento (
  pessoa      INTEGER NOT NULL,
  finalidade  TEXT    NOT NULL,          -- uma linha por finalidade
  versao      TEXT    NOT NULL,          -- qual texto a pessoa leu
  dado_em     TEXT    NOT NULL,
  retirado_em TEXT,
  PRIMARY KEY (pessoa, finalidade, dado_em)
);
CREATE VIEW vale_hoje AS
  SELECT pessoa, finalidade FROM consentimento WHERE retirado_em IS NULL;

INSERT INTO consentimento VALUES
  (7, 'foto no mural',     'v2', '2026-02-10', NULL),
  (7, 'boletim por SMS',   'v1', '2026-02-10', '2026-09-01'),
  (9, 'foto no mural',     'v2', '2026-03-02', NULL);
```

```bash
sqlite3 escola.db < consentimento.sql
sqlite3 -box escola.db "SELECT * FROM vale_hoje"
```

```text saída
┌────────┬───────────────┐
│ pessoa │  finalidade   │
├────────┼───────────────┤
│ 7      │ foto no mural │
│ 9      │ foto no mural │
└────────┴───────────────┘
```

A retirada **não apaga** a linha: ela é a prova de que, até setembro, havia permissão. E nada de caixa já marcada, nem “aceito tudo” para poder entrar.

Muito do que a escola faz **não** depende de consentimento. Lançar notas cumpre o contrato e a lei. Pedir permissão para isso confunde: e se a mãe disser não?

## Dado com data de saída

Cada tabela ganha um prazo e uma tarefa que o cumpre:

```sql prazo.sql
CREATE TABLE visita (nome TEXT, documento TEXT, em TEXT);
INSERT INTO visita VALUES ('Caio', '***', '2026-12-20'), ('Bia', '***', '2026-08-01'), ('Nino', '***', '2026-09-15');
```

```bash
sqlite3 escola.db "DELETE FROM visita WHERE em < date('2026-12-30', '-90 days') RETURNING nome, em"
```

```text saída
Bia|2026-08-01
Nino|2026-09-15
```

Rode toda noite, registre **quantas** linhas saíram e avise se for zero por muito tempo. Alguns dados têm prazo mínimo por outra lei (fiscal, trabalhista, histórico escolar): pergunte antes.

As [cópias de segurança](/conceitos/backup-que-resiste-a-ransomware) também envelhecem e somem, no prazo delas. Ao restaurar uma antiga, rode a limpeza de novo.

## As nove tarefas

- [ ] Coluna nova com as quatro respostas
- [ ] Consentimento com versão, data e retirada
- [ ] Limpeza automática por prazo
- [ ] [Baixar, corrigir e apagar](/conceitos/direitos-do-titular-na-pratica), por tela
- [ ] [Registros sem dados pessoais](/conceitos/dados-pessoais-em-metricas-e-logs)
- [ ] Ambiente de teste com dados **inventados**
- [ ] Permissão por necessidade, e registro de quem viu
- [ ] Dados sensíveis cifrados, com chave separada
- [ ] Lista de para onde o dado **sai**: e-mail, análise, IA, fornecedor

A sexta e a nona são as mais descumpridas. Copiar o banco de produção para “testar rapidinho” é um vazamento interno. E colar a lista de alunos em um assistente de IA é um **compartilhamento**.

## Decisões automáticas

Se um programa decide algo que afeta a pessoa (negar bolsa, por exemplo), ela pode pedir **revisão** e saber os critérios. Guarde o que foi usado na decisão, e a versão da regra. “O modelo disse não” não é resposta.

## Com quem falar

Toda dúvida tem dono: o **encarregado** (DPO). Você não precisa interpretar a lei sozinho. Precisa levantar a mão **antes**, com a finalidade escrita.

A fiscalização é da **ANPD**, que desde a Lei 15.352/2026 é uma agência reguladora. A multa pode chegar a 2% do faturamento, com teto de R$ 50 milhões por infração, e há também a ordem de **parar** de usar os dados. Para um sistema, esta costuma doer mais.

> [!nao] “Está na política de privacidade”
>
> Escrever que os dados “poderão ser usados para diversos fins” não autoriza nada. A lei pede finalidade **específica** e informada.

> [!atencao] O melhor dado é o que não se pede
>
> Antes de proteger uma coluna, tente apagá-la. Idade em vez de data de nascimento, “sim ou não” em vez do documento escaneado.

## Fontes

- [LGPD, Lei 13.709/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)
- [ANPD](https://www.gov.br/anpd/pt-br)

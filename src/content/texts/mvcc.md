> [!definicao]
>
> **MVCC** (*controle de concorrência por múltiplas versões*) é o jeito do PostgreSQL de atender muita gente junta: em vez de alterar a linha, ele cria uma **versão nova** e deixa a antiga para quem ainda precisa dela.

> [!analogia] O mural do condomínio
>
> O síndico quer mudar um aviso. Em vez de rabiscar por cima enquanto há gente lendo, ele prega um aviso **novo** ao lado. Quem estava lendo termina o antigo em paz. Quem chega lê o novo. Quando ninguém mais olha o velho, o zelador o arranca.

```animacao
mural-do-condominio
```

## Ver as versões

Toda linha tem colunas escondidas. `ctid` é o **endereço** dela: página e posição.

```sql
CREATE TABLE avisos (id INTEGER, texto TEXT);
INSERT INTO avisos VALUES (1, 'Reunião às 19h');
SELECT ctid, texto FROM avisos;
```

| ctid | texto |
| --- | --- |
| (0,1) | Reunião às 19h |

```sql
UPDATE avisos SET texto = 'Reunião às 20h' WHERE id = 1;
SELECT ctid, texto FROM avisos;
```

| ctid | texto |
| --- | --- |
| (0,2) | Reunião às 20h |

O endereço mudou. O `UPDATE` escreveu **outra** linha na posição 2. A da posição 1 continua lá, morta.

## Como cada um sabe o que ver

Cada versão guarda dois números:

- **`xmin`** — a transação que a **criou**.
- **`xmax`** — a transação que a **aposentou**.

Ao ler, você enxerga as versões criadas por quem já tinha confirmado quando a sua foto foi tirada, e ainda não aposentadas nela.

## A consequência boa

| Um está | Outro quer | Espera? |
| --- | --- | --- |
| Lendo | Ler | Não |
| Lendo | Gravar | **Não** |
| Gravando | Ler | **Não** |
| Gravando a linha 1 | Gravar a linha 1 | Sim |

O relatório de uma hora não impede a loja de vender.

## A consequência que dá trabalho

O lixo. Cada `UPDATE` deixa uma versão morta, e cada `DELETE` também: a linha não some, só ganha `xmax`. Quem limpa é o [vacuum](/conceitos/vacuum).

> [!nao] A transação esquecida
>
> Alguém abriu `BEGIN`, leu uma linha e foi almoçar. Enquanto ela existir, o banco guarda **todas** as versões que ela poderia querer ver. Uma transação parada por horas incha o banco inteiro.

> [!atencao] UPDATE que não muda nada
>
> `SET status = 'pago'` numa linha já paga cria uma versão nova do mesmo jeito. Acrescente `AND status IS DISTINCT FROM 'pago'`.

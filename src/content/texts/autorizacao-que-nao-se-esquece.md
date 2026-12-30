> [!definicao]
>
> **Autorização por construção** é o desenho em que a conferência acontece **sem ninguém lembrar**: tudo começa fechado, cada rota declara quem pode, e o banco só devolve linhas de quem perguntou.

> [!analogia] O cinto que apita
>
> Durante anos, o cartaz pediu: *use o cinto*. Funcionava quando alguém lia. Depois, o carro passou a apitar. O modelo seguinte nem sai do lugar com a porta aberta. Ninguém ficou mais atento. O carro é que parou de confiar na atenção.

```animacao
cinto-que-apita
```

## A conta do esquecimento

Suponha que cada rota tenha 98% de chance de alguém lembrar da conferência. Com cem rotas:

```bash
awk 'BEGIN { printf "chance de nenhuma ficar aberta: %.0f%%\n", 100 * 0.98 ^ 100 }'
```

```text saída
chance de nenhuma ficar aberta: 13%
```

Capricho não escala. O desenho precisa fazer o trabalho.

## 1. Rota sem regra não sobe

```py rotas.py
ROTAS = {}
DECISAO = {"publico": lambda q, o: True,
           "dono": lambda q, o: q and o and o["dono"] == q["nome"],
           "direcao": lambda q, o: q and q["papel"] == "direcao"}

def rota(caminho, regra=None):
    def registra(f):
        ROTAS[caminho] = (f, regra)
        return f
    return registra

def conferir_tudo():
    sem = [c for c, (_, r) in ROTAS.items() if r not in DECISAO]
    if sem:
        raise SystemExit(f"não vou subir: rota sem regra {sem}")

@rota("/avisos", regra="publico")
def avisos():
    return "avisos"

@rota("/boletim", regra="dono")
def boletim():
    return "nota 8"

@rota("/boletim/imprimir")
def imprimir():
    return "nota 8 no papel"

conferir_tudo()
```

O resultado:

```text saída
não vou subir: rota sem regra ['/boletim/imprimir']
```

A pessoa que criou “imprimir” esqueceu, e soube em **segundos**, na própria máquina. Muitos frameworks têm isso: exigir autenticação em tudo e marcar as exceções (`permitAll`, `AllowAny`, `@Public`). A lista de exceções fica curta e revisável.

## 2. Uma função decide

Espalhar `if usuario.papel == "direcao"` por oitenta arquivos garante oitenta versões da regra. Prefira uma pergunta só: **pode(quem, ação, objeto)**. Mudar a regra é mudar um lugar, e testar é uma [tabela](/conceitos/quebra-de-controle-de-acesso-e-idor).

## 3. O banco confere de novo

O PostgreSQL tem **segurança por linha** (*row level security*). A tabela só mostra o que a política permite, para qualquer consulta:

```sql
ALTER TABLE boletins ENABLE ROW LEVEL SECURITY;
ALTER TABLE boletins FORCE  ROW LEVEL SECURITY;      -- vale até para o dono da tabela

CREATE POLICY so_o_dono ON boletins
  USING (dono = current_setting('app.quem', true));
```

Em cada pedido, a aplicação abre a transação e diz quem está falando. Depois, de propósito, a consulta “esquece” o filtro:

```sql quem.sql
BEGIN;
SELECT set_config('app.quem', 'duda', true) AS quem_fala;
SELECT id, dono, nota FROM boletins;                  -- sem WHERE nenhum
UPDATE boletins SET nota = 10 WHERE id = 42 RETURNING id;
COMMIT;
SELECT count(*) AS sem_dizer_quem FROM boletins;
```

O resultado:

```text saída
duda
41 | duda | 8
0
```

Leia assim: a primeira linha diz quem fala. A segunda é **o único boletim** que a consulta sem filtro devolveu. A mudança na nota do 42 não achou linha nenhuma. E, quando ninguém disse quem era, o resultado foi **zero**: fechado por padrão.

Três armadilhas:

- superusuário e contas com `BYPASSRLS` **ignoram** a política. A aplicação não pode usar uma delas;
- use `set_config(..., true)`, que vale só na transação. Com conexões reaproveitadas, um valor que sobra pertence à **próxima** pessoa;
- visões podem contornar a regra. Crie com `security_invoker = true`.

## O que registrar

Cada **negação** com quem, ação e objeto. Em um sistema em que a tela esconde o que a pessoa não pode, negação é rara. Dez em um minuto contam uma história.

## Conferência

- [ ] Uma rota sem regra impede o sistema de subir.
- [ ] A lista de rotas públicas cabe em uma tela, e alguém a revisa.
- [ ] Decisão em um lugar só, com testes.
- [ ] Segunda conferência no banco para o que é sensível.
- [ ] A conta da aplicação não é dona nem superusuária.

> [!nao] O que rodou
>
> As políticas rodaram em PostgreSQL 17, com um esquema criado e apagado no fim. O `rotas.py` imita, em poucas linhas, o que um framework faz.

> [!atencao] Conte as exceções
>
> Liste hoje as rotas públicas do portal. Quem abre a lista pela primeira vez quase sempre encontra uma que ninguém sabe explicar.

## Fontes

- [OWASP: autorização](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [PostgreSQL: segurança por linha](https://www.postgresql.org/docs/17/ddl-rowsecurity.html)

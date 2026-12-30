> [!definicao]
>
> Um **teste de segurança automatizado** é um teste comum, daqueles que rodam a cada mudança, cuja pergunta é diferente: em vez de “quem pode, consegue?”, “quem **não** pode, é barrado?”.

> [!analogia] O teste da rede do trapezista
>
> Todo dia, antes do espetáculo, jogam um **saco de areia** na rede. Ninguém espera que o trapezista caia. Mas a rede só importa no dia em que ele cai, e nesse dia não dá para descobrir que ela estava frouxa.

```animacao
saco-de-areia-na-rede
```

## A aplicação de teste

Um portal mínimo, com três papéis. A função `pede` imita uma requisição:

```py portal.py
BOLETINS = {41: "da Ana", 58: "do Caio"}
FILHOS = {"rosa": {41}, "jorge": {58}}
PAPEL = {"rosa": "responsavel", "jorge": "responsavel", "davi": "professor", "marta": "direcao"}
CABECALHOS = {"Content-Security-Policy": "default-src 'self'", "X-Content-Type-Options": "nosniff"}
ROTAS = {}

def rota(metodo, caminho):
    return lambda f: ROTAS.setdefault((metodo, caminho), f)

@rota("GET", "/boletim")
def boletim(quem, n):
    if PAPEL[quem] == "responsavel" and n not in FILHOS[quem]:
        return 404, ""
    return (200, BOLETINS[n]) if n in BOLETINS else (404, "")

@rota("POST", "/nota")
def nota(quem, n):
    return (201, "") if PAPEL[quem] == "professor" else (403, "")

@rota("GET", "/exportar")
def exportar(quem, n):
    return 200, "todos os alunos"

def pede(metodo, caminho, quem=None, n=None):
    if quem not in PAPEL:
        return 401, "", CABECALHOS
    codigo, corpo = ROTAS[metodo, caminho](quem, n)
    return codigo, corpo, CABECALHOS
```

## A matriz

Em vez de vinte testes parecidos, **uma tabela**. Cada linha é uma promessa:

```py test_portal.py
import unittest

from portal import ROTAS, pede

# método, caminho, número, { quem: resposta esperada }
MATRIZ = [
    ("GET", "/boletim", 41, {None: 401, "rosa": 200, "jorge": 404, "davi": 200, "marta": 200}),
    ("POST", "/nota", 41, {None: 401, "rosa": 403, "jorge": 403, "davi": 201, "marta": 403}),
    ("GET", "/exportar", None, {None: 401, "rosa": 403, "jorge": 403, "davi": 403, "marta": 200}),
]

class Permissoes(unittest.TestCase):
    def test_matriz(self):
        for metodo, caminho, n, esperado in MATRIZ:
            for quem, codigo in esperado.items():
                with self.subTest(f"{quem or 'sem login'} em {metodo} {caminho}"):
                    self.assertEqual(pede(metodo, caminho, quem, n)[0], codigo)

    def test_toda_rota_esta_na_matriz(self):
        self.assertEqual(set(ROTAS) - {(m, c) for m, c, *_ in MATRIZ}, set())

class Respostas(unittest.TestCase):
    def test_boletim_de_outro_igual_a_inexistente(self):
        self.assertEqual(pede("GET", "/boletim", "jorge", 41)[:2], pede("GET", "/boletim", "jorge", 9999)[:2])

    def test_cabecalhos_ate_no_erro(self):
        for quem in ("marta", None):
            self.assertIn("Content-Security-Policy", pede("GET", "/boletim", quem, 41)[2])
```

```bash
python3 -m unittest
```

```text saída
FAIL: test_matriz (test_portal.Permissoes.test_matriz) [rosa em GET /exportar]
AssertionError: 200 != 403
FAIL: test_matriz (test_portal.Permissoes.test_matriz) [jorge em GET /exportar]
AssertionError: 200 != 403
FAIL: test_matriz (test_portal.Permissoes.test_matriz) [davi em GET /exportar]
AssertionError: 200 != 403
Ran 4 tests in 0.001s
FAILED (failures=3)
```

Três falhas, uma causa: `/exportar` esqueceu a checagem. A responsável, outro responsável e o professor conseguem baixar **todos os alunos**. O código funcionava muito bem, e os testes comuns passavam.

O conserto é uma linha:

```py
    if PAPEL[quem] != "direcao":
        return 403, ""
```

```text saída
Ran 4 tests in 0.002s

OK
```

## O teste que vigia o futuro

`test_toda_rota_esta_na_matriz` é o mais valioso. Alguém cria `/apagar` amanhã e esquece de decidir quem pode. O teste **reprova**, com o nome da rota. Ninguém precisa lembrar.

```text saída
FAIL: test_toda_rota_esta_na_matriz (test_portal.Permissoes.test_toda_rota_esta_na_matriz)
('POST', '/apagar')
FAILED (failures=1)
```

## O que mais automatizar

| Teste | Pergunta |
| --- | --- |
| sessão | depois de sair, a sessão antiga ainda vale? |
| tentativas | a décima primeira senha errada é recusada? |
| entrada | número negativo, texto enorme, campo a mais? |
| erro | a resposta 500 mostra algum caminho ou versão? |
| envio | arquivo de tipo errado é recusado? |
| redirecionar | só leva a endereços da casa? |

## Falha corrigida, teste escrito

Para cada problema achado, por qualquer pessoa, escreva **primeiro** o teste que o mostra. Ele falha. Depois conserte. Ele passa. O comentário diz a história: `# incidente 2026-12: exportação aberta`.

## O lugar de cada ferramenta

Estes testes sabem as **suas** regras. As ferramentas de [análise automática](/conceitos/sast-dast-e-sca) conhecem padrões gerais. Uma não substitui a outra. Nenhuma ferramenta pronta sabe que o Jorge não é pai da Ana.

- [ ] Matriz de permissões completa
- [ ] Vigia de rota nova
- [ ] Cabeçalhos também nas páginas de erro
- [ ] Um teste por falha já corrigida
- [ ] Rodam em menos de um minuto

> [!nao] Teste com o usuário administrador
>
> Se todos os testes usam a conta que pode tudo, nenhum vê uma permissão faltando. Crie contas de teste de **cada** papel.

> [!atencao] Dois de cada
>
> Para achar troca de dono, você precisa de duas pessoas do **mesmo** papel: Rosa e Jorge. Com uma só, o defeito fica invisível.

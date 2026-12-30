> [!definicao]
>
> Há **dados demais** quando a API devolve campos que a pessoa não precisa ou não pode ver, contando que a **tela** vá escondê-los. Quem abre a aba de rede do navegador lê tudo.

> [!analogia] O garçom que trouxe a geladeira
>
> Pediram um copo de leite. O garçom, prático, empurrou a geladeira até a mesa: *está tudo aí, é só pegar o leite*. Estava mesmo. Também estavam o bolo surpresa do aniversário da mesa 4 e o remédio do cozinheiro.

```animacao
garcom-e-a-geladeira
```

## Como nasce

O jeito mais rápido de escrever uma rota é devolver o objeto do banco:

```py
return banco.buscar_aluno(numero)          # todos os campos, inclusive os de amanhã
```

Funciona, a tela fica linda, e a revisão aprova. Seis meses depois, alguém acrescenta a coluna `laudo` por outro motivo. A rota passa a entregá-la **no mesmo dia**, sem ninguém ter mexido nela.

## Escolher na saída

```py saida.py
ALUNO = {"id": 42, "nome": "Caio Reis", "turma": "7A", "cpf": "000.000.000-00", "telefone": "(00) 0000-0000",
         "bolsa": 50, "laudo": "texto reservado", "senha_resumo": "scrypt$..."}

VISAO = {"colega": ("nome", "turma"),
         "responsavel": ("id", "nome", "turma", "telefone", "bolsa"),
         "secretaria": ("id", "nome", "turma", "cpf", "telefone", "bolsa")}

def mostrar(aluno, papel):
    return {c: aluno[c] for c in VISAO[papel]}

for papel in VISAO:
    print(f"{papel:<12}", list(mostrar(ALUNO, papel)))
print("ficou de fora de todas:", sorted(set(ALUNO) - {c for v in VISAO.values() for c in v}))
```

O resultado:

```text saída
colega       ['nome', 'turma']
responsavel  ['id', 'nome', 'turma', 'telefone', 'bolsa']
secretaria   ['id', 'nome', 'turma', 'cpf', 'telefone', 'bolsa']
ficou de fora de todas: ['laudo', 'senha_resumo']
```

É uma lista do que **entra**. O contrário, “tudo menos a senha”, volta a vazar na próxima coluna.

A última linha é boa de guardar: o laudo não sai por **nenhuma** visão desta rota. Quem precisa dele usa outra, com registro próprio.

Muitas linguagens têm o nome *DTO* ou *serializer* para isso. O nome importa menos que a regra: **o objeto do banco nunca vai direto para a resposta**.

## O teste que olha a resposta inteira

A pessoa que testa pela tela não vê o excesso. Um programa vê. Ele procura nomes e **formatos** sensíveis, em qualquer profundidade:

```py fiscal.py
import json
import re

NOMES = re.compile(r"senha|token|segredo|laudo|resumo|interno", re.I)
FORMATOS = {"CPF": re.compile(r"\b\d{3}\.\d{3}\.\d{3}-\d{2}\b"), "e-mail": re.compile(r"[\w.]+@[\w.]+\.\w+")}

def procura(valor, caminho="$"):
    if isinstance(valor, dict):
        for k, v in valor.items():
            if NOMES.search(k):
                yield f"{caminho}.{k}", "nome sensível"
            yield from procura(v, f"{caminho}.{k}")
    elif isinstance(valor, list):
        for i, v in enumerate(valor):
            yield from procura(v, f"{caminho}[{i}]")
    elif isinstance(valor, str):
        for nome, f in FORMATOS.items():
            if f.search(valor):
                yield caminho, nome

resposta = json.loads("""{"turma": "7A", "alunos": [
  {"nome": "Ana", "contato": {"obs": "falar com mae@exemplo.example"}},
  {"nome": "Caio", "doc": "000.000.000-00", "token_app": "abc"}]}""")
for onde, o_que in procura(resposta):
    print(f"{onde:<28}{o_que}")
```

O resultado:

```text saída
$.alunos[0].contato.obs     e-mail
$.alunos[1].doc             CPF
$.alunos[1].token_app       nome sensível
```

O e-mail estava dentro de um campo chamado `obs`. Nome de campo não teria achado.

Ligue esse fiscal aos testes que você já tem: **toda** resposta que passar pelos testes passa por ele. As exceções ficam em uma lista curta, com motivo.

## Outros lugares por onde sai

| Lugar | Exemplo |
| --- | --- |
| erro | a mensagem traz a consulta e o caminho do arquivo |
| contagem | “3 alunos com restrição” em turma de 4 |
| ordenação | ordenar por um campo que não se mostra revela a ordem |
| cabeçalho | versão do servidor, nome da máquina interna |
| página sem fim | `?limite=100000` entrega a escola em um pedido |
| exportação | a planilha tem mais colunas que a tela |

O terceiro é sutil. Se a lista aceita `ordenar=bolsa`, a pessoa não vê o valor e descobre quem tem mais. Aceite só colunas visíveis para aquele papel.

## Pela lei

A LGPD tem o princípio da **necessidade**: tratar o mínimo para a finalidade. Uma resposta com campos sobrando é tratamento sem necessidade, e aumenta o tamanho de qualquer incidente. Dados de saúde e de crianças pedem ainda mais cuidado.

## Perceber

- tamanho médio da resposta por rota. Um salto depois de uma publicação é um campo novo, ou uma lista sem limite;
- a mesma conta puxando páginas em sequência;
- respostas que o fiscal reprovaria, por amostragem, em homologação.

- [ ] Nenhuma rota devolve o objeto do banco.
- [ ] Forma de resposta por papel, escrita no contrato.
- [ ] Limite de itens por página, com máximo imposto pelo servidor.
- [ ] Fiscal rodando nos testes.
- [ ] Erro com código, e detalhe só no registro.

> [!nao] Dados inventados
>
> CPF e telefone são zeros. O fiscal procura dois formatos, e o seu pode ter mais: cartão do SUS, matrícula, endereço.

> [!atencao] Abra a aba de rede
>
> Entre no portal com uma conta de responsável, abra as ferramentas do navegador e leia **uma** resposta inteira. Conte os campos que a tela não mostra. O número costuma surpreender quem fez o sistema.

## Fontes

- [OWASP: autorização por propriedade](https://owasp.org/API-Security/editions/2023/en/0xa3-broken-object-property-level-authorization/)
- [LGPD, artigo 6º](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)

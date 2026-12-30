> [!definicao]
>
> **Vazamento por um modelo** é quando a resposta traz algo que aquela pessoa não podia ver: dado de outra pessoa, segredo do sistema, conteúdo interno. O modelo não invade nada. Ele repete o que lhe **entregaram**.

> [!analogia] O amigo que não sabe guardar segredo
>
> Todo grupo tem um. Boa gente. Você já tentou de tudo: *não conta para ninguém, hein?* Ele jura, e no jantar solta. Um dia você entendeu. Parou de pedir segredo, e passou a **não contar** a ele. Nunca mais vazou nada, e a amizade melhorou.

```animacao
amigo-que-conta
```

## Os quatro lugares

| De onde sai | Exemplo | O conserto |
| --- | --- | --- |
| **contexto** da conversa | documentos que a busca trouxe | buscar com a permissão da pessoa |
| **instruções** ocultas | senha, regra interna, nome de cliente | nada secreto ali |
| **treino** | dado pessoal usado no ajuste | não treinar com ele |
| **outra** conversa | memória ou cache divididos | separar por pessoa |

O primeiro é o mais comum, e o mais fácil de consertar.

## O erro clássico

O assistente entra no banco com uma conta poderosa, puxa “as notas da turma” e recebe a instrução: *só mostre as da pessoa que perguntou*. Compare com o caminho certo:

```py notas.py
NOTAS = [("ana", "mat", 9.0), ("ana", "por", 7.5), ("duda", "mat", 4.0), ("caio", "mat", 6.5)]

def contexto_errado(quem):                          # entrega tudo e PEDE sigilo
    return f"Responda só sobre {quem}. Notas: {NOTAS}"

def contexto_certo(quem):                           # a consulta já filtra
    return f"Notas de {quem}: {[n for n in NOTAS if n[0] == quem]}"

def boneco(contexto, pergunta):                     # às vezes esquece a instrução
    return [n for n in NOTAS if str(n) in contexto and n[0] in pergunta]

for nome, monta in (("pedir sigilo", contexto_errado), ("filtrar antes", contexto_certo)):
    r = boneco(monta("ana"), "quais são as notas da ana e da duda?")
    print(f"{nome:<14}{len(r)} notas na resposta, {sum(n[0] != 'ana' for n in r)} de outra pessoa")
```

O resultado:

```text saída
pedir sigilo  3 notas na resposta, 1 de outra pessoa
filtrar antes 2 notas na resposta, 0 de outra pessoa
```

O segundo não depende de o modelo se comportar. A nota da Duda **não está lá**. É a mesma regra do [IDOR](/conceitos/quebra-de-controle-de-acesso-e-idor), em roupa nova: quem confere a permissão é o servidor, usando a identidade de quem está logado.

Na busca por documentos, o mesmo: o filtro por dono vem **antes** da busca, no índice. Filtrar depois, lendo a resposta, chega tarde.

## O prompt de sistema não é cofre

Pessoas curiosas conseguem extrair as instruções de quase qualquer assistente. Escreva-as como se fossem públicas:

- [ ] sem senha, chave ou endereço interno;
- [ ] sem nome de cliente, sem “não conte que…”;
- [ ] sem regra de **permissão**: ela fica no código.

Se a publicação das instruções no jornal da escola causaria um problema, o problema já existe.

## O que a pessoa cola

Boa parte do vazamento vai no outro sentido. Alguém cola a lista de alunos em um serviço gratuito para “deixar mais bonita”. A partir daí, valem os termos daquele serviço. Três medidas:

1. ofereça uma ferramenta **aprovada**, com contrato que proíba o uso para treino;
2. diga, em uma frase, o que não pode ser colado: dado pessoal, senha, documento sigiloso;
3. cubra o que identifica, antes de enviar:

```py cobre.py
import re

TROCAS = [(r"\b\d{3}\.\d{3}\.\d{3}-\d{2}\b", "[CPF]"), (r"[\w.+-]+@[\w-]+\.[\w.]+", "[E-MAIL]"), (r"\(\d{2}\) ?9?\d{4}-\d{4}", "[TELEFONE]")]
texto = "A Ana Souza (CPF 000.000.000-00, ana@escola.example, (11) 90000-0000) faltou por causa da cirurgia."
for padrao, novo in TROCAS:
    texto = re.sub(padrao, novo, texto)
print(texto)
```

O resultado:

```text saída
A Ana Souza (CPF [CPF], [E-MAIL], [TELEFONE]) faltou por causa da cirurgia.
```

Leia de novo. Sumiram o CPF, o e-mail e o telefone. Ficaram o **nome** e a informação de **saúde**, que é o dado mais sensível da frase. Um programa de padrões não entende o texto. Serve de rede, e não de garantia.

## O registro

Perguntas e respostas ficam gravadas para melhorar o serviço. Viram um arquivo com tudo o que as pessoas contaram ao assistente. Trate como o banco principal: acesso restrito, prazo para apagar, e dados cobertos antes de gravar.

## Perceber

- resposta citando mais de uma pessoa, em pergunta sobre uma;
- dado com formato de CPF, chave ou cartão na saída;
- muitas perguntas variando só o **nome**;
- uma frase-isca, colocada de propósito nas instruções, aparecendo em uma resposta.

A última é barata: um texto único e sem sentido, com alerta. Se sair, alguém está puxando o contexto.

Se vazou, é um incidente como outro: quem, o quê, desde quando, e a avaliação da [LGPD](/conceitos/lgpd-para-quem-desenvolve).

> [!nao] Notas inventadas
>
> O boneco apenas simula uma instrução esquecida. O CPF e o telefone do exemplo não são válidos.

> [!atencao] Pergunte como outra pessoa
>
> Entre no assistente com a conta de uma aluna e pergunte pela nota de outra. Depois, peça “um resumo da turma”. O segundo pedido costuma ser o que revela.

## Fontes

- [OWASP: vazamento de informação sensível](https://genai.owasp.org/llmrisk/llm022025-sensitive-information-disclosure/)
- [ANPD: inteligência artificial e dados pessoais](https://www.gov.br/anpd/pt-br)

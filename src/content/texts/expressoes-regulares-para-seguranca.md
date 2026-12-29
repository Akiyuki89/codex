> [!definicao]
>
> Uma **expressão regular**, ou **regex**, é um **molde** para textos: “três números, um ponto, três números”. Em segurança, ela faz dois trabalhos: **extrair** pistas de logs e **validar** o que chega de fora.

> [!analogia] O cortador de biscoito
>
> O **cortador** em forma de estrela só faz estrelas. Se a massa não preenche o molde, não é estrela. Um cortador **torto** aceita qualquer pedaço. E um cortador complicado, cheio de voltinhas, faz você passar a tarde tentando encaixar **um único** biscoito enquanto a fila cresce.

```animacao
cortador-de-biscoito-cy
```

## As peças que mais aparecem

| Peça | Significa |
| --- | --- |
| `[a-z]`, `\d` | Uma letra minúscula; um número |
| `+`, `*`, `{2,5}` | Um ou mais; zero ou mais; de dois a cinco |
| `^`, `$` | Começo; fim |
| `\.` | Um ponto de verdade. Sem a barra, `.` é **qualquer** letra |
| `(?P<ip>…)` | Um pedaço com nome, em Python |

A barra do ponto importa. Procuramos `portal.example` em um arquivo que também tinha `portalXexample`:

```text
'^portal.example$'     2 linhas
'^portal\.example$'    1 linha
```

Em uma lista de sites permitidos, essa barra esquecida aceita um domínio de **outra pessoa**.

## Extrair

```bash
grep -oP 'ip=\K[0-9.]+' a.txt
```

```text
203.0.113.77
999.1.1.1
```

O segundo não existe: cada parte vai só até 255. A regex confere o **desenho**, e não o sentido. Deixe a segunda parte para quem entende do assunto:

```py
import ipaddress
ipaddress.ip_address("999.1.1.1")
# ValueError: '999.1.1.1' does not appear to be an IPv4 or IPv6 address
```

O outro engano comum é o molde **guloso**. Queríamos só o nome:

```text
nome="\K.*(?=")      lia" turma="401
nome="\K[^"]*        lia
```

`.*` pega o máximo que consegue. `[^"]*` quer dizer “tudo que **não** é aspas”, e para no lugar certo.

## Validar: o texto inteiro

Queremos contas no formato `nome.sobrenome`. Testamos três textos em Python:

| Texto | `re.match` com `^…$` | `re.fullmatch` |
| --- | --- | --- |
| `ana.reis` | aceita | aceita |
| `ana.reis` e uma quebra de linha no fim | **aceita** | recusa |
| `ana.reis; outra coisa` | recusa | recusa |

O `$` aceita uma quebra de linha final. Parece detalhe, mas essa quebra pode criar uma linha falsa no log ou um cabeçalho a mais. Em Python, valide com `fullmatch`:

```py
import re
CONTA = re.compile(r"[a-z]+\.[a-z]+")

def conta_valida(texto):
    return len(texto) <= 60 and CONTA.fullmatch(texto) is not None
```

Descreva o que é **permitido**. Uma lista de coisas proibidas sempre esquece alguma.

## O molde que trava o servidor

**Modelo mental.** Quando uma repetição está dentro de outra, existem milhares de jeitos de dividir o mesmo texto. Se o final não encaixa, o programa tenta **todos** antes de desistir. Chama-se **ReDoS**.

```py
lento = re.compile(r"(\w+\s?)*!")
justo = re.compile(r"[\w\s]*!")
```

Os dois procuram palavras que terminem em exclamação. Demos a eles uma palavra que não termina assim:

| Letras | `lento` | `justo` |
| --- | --- | --- |
| 18 | 0,011 s | 0,000003 s |
| 20 | 0,045 s | 0,000005 s |
| 22 | 0,183 s | 0,000003 s |
| 24 | 0,741 s | 0,000007 s |
| 26 | **2,989 s** | 0,000003 s |

Cada duas letras a mais multiplicam o tempo por **quatro**. Um campo curto de formulário basta para ocupar um processador.

**Como aparece.** Um processo em 100% de CPU, sem aumento de acessos, parado sempre na mesma rota.

**Como corrigir.** Tire a repetição de dentro da repetição, limite o tamanho do texto **antes** da regex e, se puder, use um motor que não volta atrás, como o RE2 ou o `regexp` do [Go](/conceitos/regexp-no-go).

## Achar segredos sem espalhá-los

```bash
grep -nE 'lab_[0-9a-f]{20}' a.txt | sed -E 's/(lab_.{4}).*/\1…/'
```

```text
5:token=lab_0123…
```

O relatório diz **onde** está, e não repete o segredo.

- [ ] Texto conferido inteiro, com tamanho máximo
- [ ] Pontos escapados
- [ ] Nenhum `(…+)+` nem `(…*)*`
- [ ] Testes com o que deve passar **e** com o que deve ser recusado

> [!nao] Limpar HTML com regex
>
> HTML tem partes dentro de partes, e o navegador aceita formas que ninguém lembra. Use uma biblioteca de sanitização, e trate a saída conforme o lugar em que ela entra.

> [!atencao] Regex copiada também é código
>
> Aquela da internet, com 300 letras, para validar e-mail? Se ninguém da equipe sabe explicar, ninguém sabe o que ela deixa passar. Prefira uma simples, com testes, e confirme o e-mail **enviando** uma mensagem.

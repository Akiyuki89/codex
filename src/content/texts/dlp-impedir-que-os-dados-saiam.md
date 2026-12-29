> [!definicao]
>
> **DLP** é o conjunto de regras e ferramentas que **reconhece** dados sensíveis e **reage** quando eles vão para onde não deviam: um anexo, um pen drive, um site.

> [!analogia] O livro que apita na biblioteca
>
> Na saída da **biblioteca**, um portal apita quando um livro não foi registrado. Quase sempre, a pessoa **esqueceu** de passar no balcão: volta, sorri, registra e vai embora. O portal não acusa ninguém. Mas quem quer mesmo levar escondido arranca a etiqueta. Por isso, os livros **raros** nem ficam na estante: ficam em uma sala onde se lê, e de onde **não saem**.

```animacao
livro-que-apita-cy
```

## Reconhecer sem se enganar

Onze números seguidos podem ser um CPF, um pedido ou um telefone. O CPF tem dois **dígitos verificadores**, e dá para conferir a conta:

```py procura_cpf.py
import re
import sys
from pathlib import Path

CPF = re.compile(r"(?<!\d)\d{3}\.?\d{3}\.?\d{3}-?\d{2}(?!\d)")


def valido(texto):
    n = [int(c) for c in texto if c.isdigit()]
    if len(set(n)) == 1:
        return False
    for k in (9, 10):
        soma = sum(d * p for d, p in zip(n[:k], range(k + 1, 1, -1)))
        if (soma * 10 % 11) % 10 != n[k]:
            return False
    return True


for nome in sys.argv[1:]:
    achados = CPF.findall(Path(nome).read_text(encoding="utf-8"))
    certos = {a for a in achados if valido(a)}
    acao = "SEGURAR" if len(certos) >= 3 else "avisar" if certos else "liberar"
    print(f"{nome:14} parecem CPF: {len(achados):2}  válidos: {len(certos):2}  -> {acao}")
```

Rodamos em três arquivos com números inventados:

```text saída
alunos.csv     parecem CPF: 12  válidos: 12  -> SEGURAR
pedidos.csv    parecem CPF: 40  válidos:  0  -> liberar
recado.txt     parecem CPF:  1  válidos:  1  -> avisar
```

Só pelo formato, a lista de **pedidos** seria a mais suspeita, com 40 achados. A conta mostrou que nenhum era CPF. Em média, um número qualquer passa por acaso uma vez em cem, então a **quantidade** também conta.

## Três reações

| Reação | Quando | O que a pessoa vê |
| --- | --- | --- |
| **Avisar** | Um dado, destino comum | “Há um CPF aqui. Quer mesmo enviar?” |
| **Segurar** | Muitos dados, destino externo | “Alguém vai liberar em instantes” |
| **Impedir** | Caso claro e grave | “Isto não pode sair. Use a pasta segura” |

O primeiro resolve a maior parte. Quem ia mandar a planilha errada **agradece**.

## Onde colocar o olho

- **E-mail:** o caminho mais comum do engano
- **Nuvem:** o link “qualquer pessoa com o endereço”
- **Navegador:** texto colado em sites e em **assistentes de IA**
- **Pen drive:** bloqueio, com exceção registrada
- **Impressora:** esquecida, e muito usada

## Antes da ferramenta

**Menos dados, menos vazamento**

```fluxo
Onde estão os dados sensíveis?
Precisamos mesmo deles?
Quem acessa, e precisa?
Por onde saem no trabalho normal?
Só agora: a regra
```

- [ ] Três tipos de dado escolhidos para começar, e não trinta
- [ ] Duas semanas só avisando, antes de segurar
- [ ] Existe um caminho **fácil e seguro** para enviar o que precisa sair
- [ ] As pessoas sabem o que é analisado, e por quê
- [ ] Os alertas não copiam o dado sensível para o log

> [!nao] Usar DLP para vigiar funcionários
>
> O objetivo é o **dado**, e não a pessoa. Ler conversas particulares quebra a confiança e pode violar direitos. Defina o alcance com o jurídico e o RH, por escrito.

> [!atencao] Quem quer muito, consegue
>
> Uma foto da tela com o celular passa por qualquer DLP. Contra má intenção, valem mais o [menor privilégio](/conceitos/menor-privilegio), o registro de quem leu e o alerta de quem baixou **mil fichas** em um dia.

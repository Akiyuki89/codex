> [!definicao]
>
> Um **laudo** é o documento em que um perito descreve o que examinou, como examinou, o que encontrou e o que dá para concluir. **Quesitos** são as perguntas que ele precisa responder. Um laudo **se sustenta** quando outro perito refaz os passos e chega ao mesmo lugar.

> [!analogia] A receita que a vizinha consegue repetir
>
> “Um pouco de farinha, forno até ficar bom.” O bolo da tia é ótimo, e ninguém mais acerta. A vizinha escreve 240 gramas, 180 graus, 35 minutos, fôrma de 20 centímetros. Qualquer um faz igual. Se o seu ficar diferente, dá para achar **em que passo**.

```animacao
receita-da-vizinha
```

## Quem escreve

No processo penal, o laudo é do **perito oficial**, e as partes podem indicar **assistentes técnicos**, que fazem **pareceres**. Dentro de uma empresa, o seu documento é um **relatório técnico**. Ele pode virar prova, e por isso segue o mesmo rigor. Não chame de laudo pericial o que não é.

## A estrutura

```arvore
laudo/
  1-identificacao      # número, data, quem pediu, quem fez
  2-o-que-foi-pedido   # os quesitos, copiados palavra por palavra
  3-material           # cada item, com hash e lacre
  4-metodo             # ferramentas, versões, passos
  5-achados            # só o que foi visto, numerado
  6-analise            # o que os achados significam juntos
  7-limites            # o que não deu para verificar
  8-respostas          # uma para cada quesito
  anexos/              # tabelas, telas, registros, hashes
```

Quem decide lê o item 8. Quem contesta lê o 4 e o 7.

## Fato, interpretação, conclusão

| Nível | Exemplo |
| --- | --- |
| **Fato** | “O arquivo `gabarito.docx` está marcado como apagado no pendrive. Data de gravação: 10/12/2026, 22h14.” |
| **Interpretação** | “A data indica que foi gravado oito dias antes da prova, se o relógio do computador estava certo.” |
| **Conclusão** | “O pendrive conteve o gabarito antes da prova.” |
| **Além do que se sabe** | “O aluno roubou o gabarito.” |

A última linha não é sua. Quem diz se houve culpa é o juiz, ou a direção.

## Frases que afundam

| Fraca | Firme |
| --- | --- |
| “O usuário acessou o site” | “No perfil `lia` há registro de visita ao endereço, às 08h41” |
| “Com certeza foi invadido” | “Os achados 3, 5 e 7 são compatíveis com acesso por terceiro” |
| “Não há vírus na máquina” | “As ferramentas X e Y, nas versões citadas, nada acusaram” |
| “Obviamente” | (corte) |
| “Usei um programa” | “Sleuth Kit 4.12.1, comando `fls -r copia.dd`” |

“Não encontrei” e “não existe” são afirmações muito diferentes.

## Quanta certeza?

Use poucas palavras, **definidas** no próprio laudo, e sempre as mesmas:

```text escala.md
CONFIRMADO    duas fontes independentes mostram o mesmo
COMPATÍVEL    os dados combinam com esta explicação; há outras possíveis
INDETERMINADO os dados não permitem escolher
AFASTADO      os dados contradizem esta explicação
```

## As outras explicações

Um laudo forte faz as perguntas do adversário **antes** dele:

- O relógio estava certo? Como você sabe?
- Outra pessoa usava essa conta?
- Um programa automático poderia ter feito isso?
- O arquivo poderia ter vindo de um backup?

Escreva cada uma e o que os dados dizem sobre ela. Se não dizem nada, escreva isso.

## Conferir antes de entregar

Boa parte dos erros é de digitação. Um programa curto confere se os hashes citados no texto são mesmo os dos arquivos:

```py confere_laudo.py
import hashlib
import re
from pathlib import Path

texto = Path("laudo.txt").read_text(encoding="utf-8")
for nome, citado in re.findall(r"Item \d+: (\S+)\nSHA-256: (\w{64})", texto):
    real = hashlib.sha256((Path("material") / nome).read_bytes()).hexdigest()
    print(f"{nome:<12} {'confere' if real == citado else 'NÃO CONFERE'}")
```

O resultado:

```text saída
copia.dd     confere
acessos.log  NÃO CONFERE
```

Um caractere trocado no segundo item. Em uma audiência, isso custaria muito caro.

## A revisão

- [ ] Todo quesito tem resposta, mesmo que seja “não foi possível”
- [ ] Toda conclusão aponta para achados numerados
- [ ] Ferramentas com versão, horários com fuso
- [ ] Termos técnicos explicados na primeira vez
- [ ] Dados de terceiros cobertos ou fora do texto
- [ ] Alguém que não participou leu e entendeu

## Na frente do juiz

Responda só o que foi perguntado. “Não sei” e “isso está fora do que examinei” são respostas corretas. Leve o laudo impresso. Se notar um erro **seu**, diga na hora: um perito que corrige a si mesmo é mais confiável, e não menos.

> [!nao] Escrever para vencer
>
> Quem omite um achado que atrapalha perde tudo quando ele aparece. O perito trabalha para os **fatos**, mesmo quando quem paga é uma das partes.

> [!atencao] Escreva enquanto trabalha
>
> Copie cada comando e cada saída no dia. Reconstruir o método três meses depois é o jeito mais certo de errar.

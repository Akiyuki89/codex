> [!definicao]
>
> **Escopo** é o combinado do que será feito e do que ficará de fora. Em machine learning, ele começa por uma pergunta incômoda: **precisa mesmo de um modelo?**

> [!analogia] A maçaneta e o robô porteiro
>
> Para abrir uma porta, existe a maçaneta. Dá para construir um robô com câmera que reconhece você, calcula a força e gira a porta. Ele vai precisar de energia, de conserto e, um dia, vai confundir você com o vizinho. O robô só compensa quando a **maçaneta não resolve**.

```animacao
macaneta-ou-robo-ml
```

## Regra determinística e baseline

Uma **regra determinística** é um `se… então…` escrito por gente. Para a mesma entrada, dá **sempre** a mesma saída.

```py
def urgente(texto):
    palavras = ["fora do ar", "não consigo entrar", "parou"]
    return any(p in texto.lower() for p in palavras)

print(urgente("O sistema está FORA DO AR desde cedo"))
print(urgente("Como troco a cor do relatório?"))
print(urgente("Ninguém da loja consegue vender nada"))
```

```text
True
False
False
```

A terceira frase é urgente, e a regra não viu. É aí que um modelo pode ajudar: ele aprende com milhares de frases o que ninguém conseguiria listar.

Mesmo assim, a regra fica. Ela vira o seu ***baseline***, a **linha de partida**: o resultado que qualquer modelo precisa **vencer**. Sem baseline, “acertei 90%” não quer dizer nada. Se 90% dos chamados são normais, responder sempre “normal” também acerta 90%.

| Fique com a regra | Pense num modelo |
| --- | --- |
| Cabe em poucas linhas | Seriam centenas de exceções |
| A lei ou o contrato define a resposta | A resposta depende de muitos sinais fracos |
| Errar é proibido | Algum erro é aceitável, e dá para medir |
| O padrão não muda | O padrão muda, e há dados novos chegando |

## Dados disponíveis e rótulos

Um **rótulo** (*label*) é a **resposta certa** de um exemplo do passado: “este chamado **era** urgente”. É com ele que o modelo aprende. Faça quatro perguntas:

1. **Existe?** Alguém anotou, em algum lugar, o que era urgente?
2. **É confiável?** Se cada pessoa marca de um jeito, o modelo aprende a confusão.
3. **Há dos dois lados?** Mil chamados com três urgentes ensinam pouco sobre urgência.
4. **Posso usar?** Ter o dado no banco é diferente de ter permissão para esse fim.

Quantos exemplos bastam? Não existe número mágico. Depende da dificuldade e do ruído. O jeito honesto de saber é treinar com metade dos dados, depois com todos, e ver se ainda melhora. Isso se chama [curva de aprendizado](/conceitos/curvas-de-aprendizado-e-ablacao).

## Critério para abandonar a ideia

Combine a saída **antes** de entrar. Depois de um mês de trabalho, todo mundo encontra um motivo para insistir.

```text ficha-do-projeto.txt
Decisão:       quais chamados atender primeiro
Baseline:      regra das palavras, medida em chamados antigos
Meta:          achar ao menos 10 urgências a mais a cada 100
Prazo:         3 semanas até a primeira comparação
Abandonar se:  empatar com a regra, ou
               faltar rótulo em mais da metade dos casos, ou
               ninguém puder agir com a resposta
```

Os números são de exemplo. O que importa é que sejam **seus** e estejam escritos.

> [!sim] Abandonar é um resultado
>
> “Testamos em três semanas, e a regra empatou” é uma ótima entrega. Você economizou a manutenção de um sistema para sempre.

> [!nao] Insistir porque já gastou
>
> O tempo gasto não volta, qualquer que seja a escolha. Decida olhando só para a frente.

> [!atencao] O custo que ninguém coloca na conta
>
> Uma regra escrita hoje funciona igual daqui a um ano. Um modelo envelhece: o mundo muda, e ele continua respondendo como se fosse o ano do treino. Alguém terá de vigiar, treinar de novo e responder quando ele errar. Inclua essa pessoa no orçamento.

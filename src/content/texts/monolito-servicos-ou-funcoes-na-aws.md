> [!definicao]
>
> O mesmo sistema pode ser **um programa** só, um **monólito**. Pode ser um punhado de **serviços** que conversam pela rede. Ou dezenas de **funções** pequenas. Nenhum é mais moderno que o outro: cada um troca um problema por outro.

> [!analogia] A cozinha de uma pessoa e a de dez
>
> Sozinho na cozinha, você não precisa de bilhete: pega o sal e pronto. Com dez cozinheiros na mesma bancada, um derruba a panela do outro, e vale separar em **estações**. Aí surgem os bilhetes, e bilhete se perde. Separar a cozinha de quem cozinha sozinho só acrescenta os bilhetes.

```animacao
cozinha-de-um-e-de-dez-aws
```

## O que cada divisão custa

| | Um programa | Serviços | Funções |
|---|---|---|---|
| Publicar | tudo junto | cada um no seu tempo | cada uma no seu tempo |
| Chamar outra parte | uma linha de código | uma chamada de rede | uma mensagem ou chamada |
| Mudar os dados de dois lugares | uma transação | um processo com desfazer | um processo com desfazer |
| Achar um defeito | um registro | seguir um número por vários | seguir um número por muitos |
| Um time só | confortável | lento | aceitável |
| Cinco times | fila para publicar | confortável | depende da organização |

## A conta da rede

Cada pedaço fica no ar 99,9% do tempo. Parece ótimo. Mas uma página que precisa de vários ao mesmo tempo só funciona se **todos** estiverem bem:

```py serie.py
MES = 30 * 24 * 60
print("chamadas em fila   no ar       fora do ar por mês")
for n in (1, 3, 6, 12):
    t = 0.999 ** n
    print(f"{n:>16}   {t * 100:.2f} %   {(1 - t) * MES:>5.0f} minutos".replace(".", ","))
```

```text aritmética, supondo falhas independentes
chamadas em fila   no ar       fora do ar por mês
               1   99,90 %      43 minutos
               3   99,70 %     129 minutos
               6   99,40 %     259 minutos
              12   98,81 %     516 minutos
```

Doze serviços em fila, cada um excelente, somam oito horas e meia fora do ar por mês. Por isso, quem divide precisa também de cópias locais dos dados, filas e respostas de reserva. Sem isso, dividir **piora**.

## Quando separar um pedaço

```ramos
Por que separar?
Dois times se atrapalham para publicar -> separe na fronteira entre eles
Uma parte precisa de vinte cópias, e o resto, de duas -> separe essa parte
Uma parte mexe com cartão ou saúde -> separe, para encolher o que é auditado
Uma parte pode cair sem derrubar o resto -> separe o relatório da venda
"Porque é o jeito certo" -> não separe
```

## O monólito bem dividido

Um programa só não precisa ser bagunçado. Por dentro, ele tem **módulos** com regras: pedidos não lê a tabela do estoque, pede a ele por uma função. Na AWS, fica assim:

**Um programa, três jeitos de rodar**

```fluxo
Mesma imagem | um repositório, um teste, uma publicação
Serviço da API | cópias que atendem gente
Serviço da fila | a mesma imagem, com outro comando, para o trabalho demorado
Tarefa agendada | a mesma imagem, de madrugada
```

Isso já dá escala separada e isola o relatório pesado, sem dividir o código. Se um dia um módulo precisar sair, a fronteira está pronta.

## Funções: cuidado com o novelo

Lambda chamando Lambda, que chama Lambda, é um monólito espalhado, e você paga duas vezes pelo mesmo segundo: a de fora espera parada. Prefira que as funções conversem por fila ou evento, e que um fluxo longo seja conduzido pelo Step Functions.

Juntar também vale: uma função com dez rotas da mesma API é mais fácil de manter que dez funções quase iguais. Separe quando a **permissão** ou a **memória** forem muito diferentes.

## Sinais de que dividiu demais

- mudar uma tela exige publicar quatro serviços, em ordem;
- ninguém consegue rodar o sistema no próprio computador;
- dois serviços leem a mesma tabela;
- o time passa mais tempo no encanamento que no produto.

Juntar de volta não é vergonha. Times conhecidos já fizeram, e contaram que a conta caiu.

> [!atencao] O banco dividido é o que dói
>
> Separar o código em dois serviços e deixar os dois na mesma tabela não separou nada: uma mudança na tabela quebra ambos. Se o banco não vai ser dividido, o programa ainda é um só, com mais atraso no meio.

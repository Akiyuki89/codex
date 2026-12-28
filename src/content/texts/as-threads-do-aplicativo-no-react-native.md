> [!definicao]
>
> Uma **thread** é uma fila de trabalho: faz uma tarefa, termina, pega a próxima. Um aplicativo React Native tem **duas principais**. A **do JavaScript** roda o seu código. A **principal** (*main* ou *UI thread*) é do sistema: desenha e sente o dedo.

> [!analogia] O cozinheiro e o garçom
>
> No restaurante pequeno há **um cozinheiro** e **um garçom**. O garçom circula, serve água, recebe os pedidos. O cozinheiro faz os pratos, um de cada vez. Se alguém pede um prato que leva meia hora, o garçom continua servindo água, e o salão parece normal. Mas nenhum pedido novo sai da cozinha. Se for **o garçom** quem para, o salão inteiro congela.

```animacao
cozinheiro-e-garcom-rn
```

## Quem faz o quê

| | Thread do JavaScript | Thread principal |
| --- | --- | --- |
| Roda | Seus componentes, contas, `onPress`, resposta da API | Desenho, rolagem, toque, teclado |
| Quem escreveu | Você e as bibliotecas | O Android ou o iOS |
| Mexe na tela | Pede | É a única que pode |
| Quando trava | O botão demora a responder | Tudo para |

Há outras em volta: rede, banco de dados e imagens trabalham em threads próprias e só voltam com o resultado. O [Reanimated](/conceitos/reanimated-e-worklets-no-react-native) leva um pedaço do seu JavaScript para rodar na principal.

## Uma coisa de cada vez

A thread do JavaScript **nunca faz duas coisas juntas**. Este programa marca um “toque” para daqui a 50 milissegundos e começa uma conta de 400:

```js fila.mjs
const inicio = performance.now();
const passou = () => Math.round(performance.now() - inicio);

setTimeout(() => console.log('toque atendido em', passou(), 'ms'), 50);

while (passou() < 400) Math.sqrt(2);
console.log('conta pronta em', passou(), 'ms');
```

```text Saída no Node
conta pronta em 400 ms
toque atendido em 403 ms
```

O toque chegou aos 50 e só foi atendido aos 403. Ele não se perdeu: **esperou na fila**. No celular é igual, porque o [laço de eventos](/conceitos/event-loop) é o mesmo.

> [!nao] Achar que `async` resolve
>
> `await` faz a thread largar o que está **esperando**, como a rede. Uma conta não espera nada: ela ocupa. Pôr `async` na frente de um laço de 400 milissegundos não muda um milissegundo.

## Descobrir qual travou

Faça este teste com o dedo, enquanto o aplicativo está lento:

```ramos
A tela está lenta. A lista rola?
Rola, mas os botões demoram: travou a do JavaScript
Rola, mas aparecem espaços em branco: a do JavaScript não entrega as linhas a tempo
Não rola, nada responde: travou a principal
Só a animação engasga: descubra em qual thread ela roda
```

A rolagem é o melhor termômetro porque é **toda da thread principal**. Uma lista continua deslizando com o JavaScript parado.

No [menu de desenvolvimento](/conceitos/fast-refresh-e-o-menu-de-desenvolvimento-no-react-native), o monitor de desempenho mostra quadros por segundo das duas, lado a lado. Para achar o culpado, use o [React Native DevTools](/conceitos/medir-com-o-react-native-devtools).

## O que costuma travar cada uma

**A do JavaScript:**

- ler ou escrever um JSON de alguns megabytes;
- filtrar milhares de itens a cada letra digitada;
- redesenhar a tela inteira por causa de [um item](/conceitos/renderizacoes-desnecessarias-no-react-native);
- carregar muitos módulos na abertura.

**A principal:**

- criar centenas de peças nativas de uma vez;
- decodificar uma [imagem enorme](/conceitos/imagens-no-tamanho-certo-no-react-native);
- uma biblioteca nativa que trabalha no lugar errado.

## O React não fica preso a uma

Com a [arquitetura nova](/conceitos/da-ponte-antiga-a-nova-arquitetura-no-react-native), a divisão ganhou exceções. O React calcula a tela na thread do JavaScript, quase sempre. Mas um evento urgente pode ser tratado **na hora, na thread principal**, sem esperar a fila. Isso só é seguro porque a árvore da tela [nunca é alterada](/conceitos/fabric-no-react-native): cada mudança cria uma cópia, e duas threads podem ler sem se atrapalhar.

Você não escolhe isso. O que você pode fazer é dizer o que **não** é urgente, com uma [transição](/conceitos/adiar-o-que-nao-e-urgente-no-react-native).

> [!sim] Partir o trabalho
>
> Processe 200 itens, devolva a vez, processe mais 200. O toque entra no meio. Quando nem isso basta, leve a conta [para fora](/conceitos/trabalho-pesado-fora-da-thread-do-javascript-no-react-native).

> [!atencao] O travamento que só o usuário vê
>
> Seu celular é bom e a lista de teste tem doze itens. O da pessoa custou um terço do preço e tem 900 pedidos no histórico. A conta que leva 5 milissegundos aí leva 200 lá. Teste com dados de verdade, em [aparelho fraco](/conceitos/medir-em-aparelho-fraco-e-em-modo-de-producao-no-react-native).

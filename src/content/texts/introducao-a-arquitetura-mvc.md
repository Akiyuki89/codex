## O que é

> [!definicao]
>
> **MVC** significa **Model–View–Controller**. É uma forma de organizar a aplicação em três papéis, para que os dados, a apresentação e o tratamento das entradas não fiquem misturados no mesmo lugar.

> [!analogia] A analogia do restaurante
>
> Você faz o pedido ao garçom, e não ao cozinheiro. O garçom (Controller) leva o pedido para a cozinha (Model), que conhece as receitas e os ingredientes. O prato montado (View) é a forma como o resultado chega à mesa.
>
> Dá para mudar a apresentação do prato sem mudar a receita, e trocar o garçom sem reformar a cozinha.

---

O MVC surgiu no fim dos anos 1970, no Xerox PARC, criado por Trygve Reenskaug para interfaces gráficas em Smalltalk. Depois foi adaptado para a web, e é essa versão que aparece na maioria dos frameworks de hoje.

## Qual problema ele resolve

> [!nao] Tudo no mesmo lugar
>
> Uma única função lê a requisição, consulta o banco, aplica as regras e monta a resposta. Trocar um texto da tela obriga a mexer no mesmo código que calcula o desconto.

> [!sim] Cada papel no seu lugar
>
> A regra muda no Model, a apresentação muda na View, e a forma de receber o pedido muda no Controller. Cada mudança tem um endereço.

## Os três papéis

- **Model:** os dados, o estado e as regras da aplicação. Não sabe como o resultado será mostrado.
- **View:** a apresentação do resultado, como uma página HTML ou um JSON. Não decide regras de negócio.
- **Controller:** recebe a entrada, aciona o Model e escolhe a resposta. Coordena, mas não faz o trabalho dos outros dois.

## Como funciona na web

```animacao
mvc
```

## E em uma API sem telas?

Em uma API REST, o cliente recebe JSON, e a tela costuma ficar em outro projeto. A View não desaparece: ela passa a ser a **representação** devolvida ao cliente, ou seja, quais campos saem e em que formato.

O Model também cresce. Em vez de uma única classe, ele se divide em camadas: o **service** guarda as regras, o **repository** busca os dados, e o **model** do banco descreve o formato gravado. É essa versão que você vai ver na [Estrutura base do MVC](/conceitos/estrutura-base-do-mvc).

## Quando usar

> [!sim] Faz sentido quando
>
> - a aplicação recebe requisições, consulta dados e devolve respostas;
> - a equipe quer uma organização conhecida, fácil de explicar para quem chega;
> - as regras de negócio existem, mas ainda cabem bem em services.

> [!nao] Pode não ser a melhor escolha quando
>
> - é um script ou uma função pequena, em que três papéis só criam arquivos;
> - as regras são muitas e complexas, e o domínio precisa ficar isolado da tecnologia;
> - o sistema reage mais a eventos do que a requisições.

---

> [!atencao] O erro mais comum: o controller que faz tudo
>
> Separar as pastas não basta. Se o controller consulta o banco, calcula e formata a resposta, o código continua misturado, só que com nomes mais bonitos.

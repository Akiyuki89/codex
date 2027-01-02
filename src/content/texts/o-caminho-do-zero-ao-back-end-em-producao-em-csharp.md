> [!definicao]
>
> Esta página é o **mapa** da trilha. Ela mostra a ordem dos assuntos, por que essa ordem existe e como saber se já dá para avançar. O destino é uma **API em produção**: um programa na internet, atendendo pedidos de verdade.

> [!analogia] Do balde ao balcão
>
> Ninguém entrega a loja para o funcionário novo no primeiro dia. Ele começa **dobrando toalhas**. Depois opera **uma máquina**. Depois atende **um cliente**. Um dia fica com a **chave** e cuida de tudo, inclusive do cano que estoura às sete da noite. Cada etapa usa a anterior. Quem pula a dobra passa vergonha no balcão.

```animacao
do-balde-a-chave-da-loja-cs
```

## As quatro partes

**A subida**

```fluxo
1. A linguagem | Módulos 1 a 11: escrever programas que rodam no terminal
2. A API | Módulos 12 a 17: responder pedidos da internet e guardar no banco
3. A API séria | Módulos 18 a 26: login, testes, arquitetura, filas e desempenho
4. A produção | Módulos 27 a 30: publicar, operar e fechar com um projeto grande
```

## Parte 1: a linguagem

| Módulo | O que você passa a conseguir |
| --- | --- |
| Primeiros passos | Instalar tudo e rodar um programa |
| A base da linguagem | Guardar dados, fazer contas, tratar texto |
| Decisões, laços e métodos | Escolher, repetir e dar nome a pedaços de código |
| Coleções | Trabalhar com muitos itens |
| Orientação a objetos e tipos modernos | Modelar `Pedido`, `Cliente`, `Maquina` |
| Funções e LINQ | Filtrar e resumir dados em poucas linhas |
| Erros, arquivos e async | Lidar com falhas e com espera |
| Por dentro do .NET e ferramentas | Entender memória, pacotes e projetos |

É a parte mais comprida, e a que mais gente tenta pular. Uma API de ASP.NET Core é um programa de C#. Sem a base, cada linha dela parece mágica, e mágica não se conserta.

## Partes 2, 3 e 4: o servidor

A partir do módulo 12 a Lavanderia da Rute ganha uma API. Ela cresce assim:

- recebe e devolve pedidos em JSON, um formato de texto para trocar dados;
- guarda tudo em um banco com o Entity Framework Core;
- exige login e separa o que cada pessoa pode fazer;
- ganha testes, avisos por fila e relatórios;
- vai para um servidor, com logs e alarmes.

O último módulo é o [projeto integrador](/conceitos/lavanderia-em-rede-o-desafio): a rede de lavanderias inteira, com arquitetura limpa e desempenho medido.

## Um gostinho do começo e do fim

Este é o tipo de programa que você faz no módulo 2:

```csharp comeco.cs
decimal preco = 9.50m;
int pecas = 3;

Console.WriteLine($"Total: R$ {preco * pecas}");
```

```bash
dotnet run comeco.cs
```

```text saída
Total: R$ 28,50
```

E este é o mesmo cálculo no módulo 12, atendendo pela internet:

```csharp api.cs
#:sdk Microsoft.NET.Sdk.Web

var app = WebApplication.Create(args);

app.MapGet("/total/{pecas}", (int pecas) => $"Total: R$ {9.50m * pecas}");

app.Run();
```

Com a API no ar, outro programa pergunta o total de 3 peças:

```bash
curl -s localhost:5000/total/3
```

```text saída
Total: R$ 28,50
```

A conta é a mesma. O que mudou foi **quem pergunta** e **por onde**.

## Quando avançar

```ramos
Consigo refazer o exemplo sem copiar e colar?
Sim, mesmo olhando o texto de vez em quando -> Avance
Só copiando linha por linha -> Mude um detalhe e veja o que acontece
Nem entendi a saída -> Volte um artigo; quase sempre falta uma palavra de lá
```

Um bom ritmo é um ou dois artigos por dia, **digitando** os exemplos. Digitar errado e consertar ensina mais do que ler certo.

> [!nao] E o front-end?
>
> As telas ficam com outra trilha. Aqui há um módulo de páginas com o próprio ASP.NET Core, com Razor e Blazor, para você saber que existe e quando vale a pena.

> [!atencao] Colecionar cursos não é estudar
>
> Trocar de material toda semana dá a sensação de andar, mas você vê o capítulo um várias vezes. Escolha um caminho, termine a parte e construa algo seu com ela, nem que seja feio.

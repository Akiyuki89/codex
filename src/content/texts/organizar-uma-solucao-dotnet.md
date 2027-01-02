> [!definicao]
>
> Uma [solução](/conceitos/projeto-solucao-e-o-arquivo-csproj-em-csharp) junta vários projetos. **Organizar** é decidir três coisas: em que pasta cada um fica, como se chama, e **quem pode usar quem**. O .NET quase não obriga nada, e por isso existe um costume que a maioria segue.

> [!analogia] Os corredores do supermercado
>
> Em um supermercado que você nunca visitou, você acha o arroz em dois minutos. Há **placas**, e os corredores seguem o costume de todos os outros. O **depósito** fica atrás, e o freguês não entra lá. O caixa depende das prateleiras, mas as prateleiras não precisam saber quantos caixas há. E um mercadinho de bairro não tem doze corredores: com vinte produtos, **uma estante** resolve melhor.

```animacao
corredores-do-supermercado-cs
```

## O desenho comum

```arvore
lavanderia/
├── Lavanderia.slnx # a lista de projetos
├── global.json # qual SDK usar
├── Directory.Build.props # configuração de todos
├── .editorconfig # estilo do código
├── .gitignore
├── src/
│   ├── Lavanderia.Api/ # a porta: HTTP
│   ├── Lavanderia.Regras/ # o que é da lavanderia
│   └── Lavanderia.Dados/ # banco de dados
└── tests/
    └── Lavanderia.Regras.Testes/
```

Quem abre a pasta já sabe onde procurar. Cada arquivo solto na raiz tem artigo neste módulo.

## Montar pelo terminal

```bash
dotnet new sln -n Lavanderia
dotnet new classlib -o src/Lavanderia.Regras
dotnet new console -o src/Lavanderia.Balcao
dotnet sln add src/Lavanderia.Regras src/Lavanderia.Balcao
dotnet reference add src/Lavanderia.Regras --project src/Lavanderia.Balcao
```

```text saída
Project `src/Lavanderia.Regras/Lavanderia.Regras.csproj` added to the solution.
Project `src/Lavanderia.Balcao/Lavanderia.Balcao.csproj` added to the solution.
Reference `../Lavanderia.Regras/Lavanderia.Regras.csproj` added to the project.
```

```bash
cat Lavanderia.slnx
```

```xml resposta
<Solution>
  <Folder Name="/src/">
    <Project Path="src/Lavanderia.Balcao/Lavanderia.Balcao.csproj" />
    <Project Path="src/Lavanderia.Regras/Lavanderia.Regras.csproj" />
  </Folder>
</Solution>
```

O `sln add` criou sozinho a pasta `/src/` dentro da solução, igual à do disco. Com a solução na raiz, um `dotnet build` ali monta tudo, na ordem certa.

## Nomes

| Coisa | Costume | Exemplo |
| --- | --- | --- |
| Projeto | Empresa ou produto, ponto, papel | `Lavanderia.Regras` |
| Pasta | Igual ao projeto | `src/Lavanderia.Regras` |
| Namespace | Igual ao projeto, mais a pasta de dentro | `Lavanderia.Regras.Precos` |
| Testes | O nome do testado e um sufixo | `Lavanderia.Regras.Testes` |

Evite projetos chamados `Comum`, `Util` ou `Helpers`. Eles viram a gaveta da bagunça, e todos acabam dependendo deles.

## A seta da dependência

A pergunta que mais importa é **quem conhece quem**:

**Quem aponta para quem**

```fluxo
Lavanderia.Api | Conhece Regras e Dados
Lavanderia.Dados | Conhece Regras
Lavanderia.Regras | Não conhece ninguém
```

As regras são a parte que menos muda por motivo técnico. Trocar o banco ou a tela não deveria mexer nelas. Por isso ficam no fim da seta. A ideia completa está em [arquitetura em camadas](/conceitos/arquitetura-em-camadas-no-dotnet).

E o .NET não deixa a seta dar a volta. Vamos tentar fazer as regras dependerem do balcão, que já depende delas:

```bash
dotnet reference add src/Lavanderia.Balcao --project src/Lavanderia.Regras
dotnet build
```

```text saída
error MSB4006: There is a circular dependency in the target dependency graph involving target "_GenerateRestoreProjectPathWalk". 
```

Dependência em **círculo** não compila. Quando isso aparece, há algo no lugar errado. Quase sempre a parte que os dois querem pertence a um terceiro projeto, ou às regras.

## Quantos projetos

Cada projeto a mais custa tempo de compilação e uma decisão a cada classe nova.

```ramos
Crio outro projeto?
Um programa pequeno ou um estudo -> Um só, com pastas
Uma API com regras e testes -> Dois ou três: a API, as regras e os testes
Duas aplicações usam o mesmo código -> Sim, uma biblioteca
Quero impedir que a tela acesse o banco direto -> Sim. A falta de referência impede
"Fica mais organizado" -> Pasta resolve. Espere um motivo
```

Um projeto é uma **parede**: o que está atrás dele só se vê por porta aberta. Uma pasta é só uma placa.

## Dois arquivos para nunca esquecer

O `.gitignore` mantém fora do Git o que o compilador gera. Há um pronto:

```bash
dotnet new gitignore
```

E o `global.json` fixa o SDK, para todos compilarem com o mesmo. Sem ele, cada pessoa usa o mais novo que tiver:

```json
{
  "sdk": {
    "version": "10.0.400",
    "rollForward": "latestFeature"
  }
}
```

`rollForward` diz o que aceitar se a versão exata não estiver na máquina: aqui, qualquer correção ou geração mais nova do 10.0.

> [!nao] Solução com filtro
>
> Em uma solução com dezenas de projetos, um arquivo `.slnf` abre só alguns deles no editor. O modelo `dotnet new slnf` cria um. Com menos de uns vinte projetos, não faz falta.

> [!atencao] Copiar a estrutura de um sistema grande
>
> Há modelos na internet com oito projetos para uma lista de tarefas. Quem começa por ali passa o dia decidindo onde pôr cada arquivo. Dividir depois é mecânico: cria-se o projeto, movem-se as pastas, e o compilador aponta o que faltou.

> [!definicao]
>
> **Integração contínua** é um robô que, a cada mudança enviada, compila e testa o projeto inteiro. **Entrega contínua** é ele também preparar a versão nova e pô-la no ar. No GitHub, esse robô se chama **Actions**, e segue um arquivo de texto no seu repositório.

> [!analogia] A esteira da fábrica
>
> Cada brinquedo passa pela esteira: um aparelho pesa, outro puxa as rodas, outro confere a tinta. Falhou? A esteira **para ali**, e ninguém embala. Não depende de alguém lembrar de conferir na sexta às seis da tarde.

```animacao
esteira-da-fabrica-cs
```

## Conferir a cada mudança

```yaml .github/workflows/conferir.yml
name: conferir
on:
  pull_request:
  push: { branches: [main] }

permissions: { contents: read }               # o robô só lê

jobs:
  testes:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-dotnet@v6
        with:
          global-json-file: global.json       # a mesma versão da equipe
          cache: true
          cache-dependency-path: '**/packages.lock.json'
      - run: dotnet restore --locked-mode
      - run: dotnet format --verify-no-changes --no-restore
      - run: dotnet build --no-restore -c Release -warnaserror
      - run: dotnet test --no-build -c Release
```

## Rodar na sua máquina antes

O robô não faz mágica: são os mesmos comandos. Veja o que acontece com um espaço fora do lugar e um erro escondido:

```csharp Preco.cs
namespace Loja;

public static class Preco
{
    public static decimal Total(decimal valor,int pecas)
    {
        int sobra = 0;
        return valor * pecas;
    }
}
```

```bash
dotnet format --verify-no-changes
dotnet build -c Release -warnaserror
```

```text saída
Preco.cs(5,47): error WHITESPACE: Corrigir a formatação de espaço em branco. Inserir "\s". 
Preco.cs(7,13): error CS0219: The variable 'sobra' is assigned but its value is never used 
```

Os dois param a esteira. Consertar aqui leva dez segundos. Descobrir pelo robô leva cinco minutos.

## Entregar

Depois que a mudança entra na `main`, monte a imagem e guarde:

```yaml .github/workflows/entregar.yml
name: entregar
on: { push: { branches: [main] } }

permissions: { contents: read, packages: write }

jobs:
  imagem:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-dotnet@v6
        with: { global-json-file: global.json }
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - run: >
          dotnet publish src/Api -t:PublishContainer
          -p:ContainerRegistry=ghcr.io
          -p:ContainerRepository=${{ github.repository }}
          -p:ContainerImageTag=${{ github.sha }}
```

A etiqueta é o **código do commit**. Olhando a produção, você sabe exatamente qual código está lá.

## Testes com banco

As máquinas `ubuntu-latest` já trazem Docker. Os testes com [Testcontainers](/conceitos/testar-com-banco-real-usando-testcontainers-no-dotnet) funcionam sem configurar nada.

## Travar as bibliotecas

```xml trecho de Directory.Build.props
<RestorePackagesWithLockFile>true</RestorePackagesWithLockFile>
```

Nasce um `packages.lock.json`, que vai para o Git. O `--locked-mode` **falha** se alguém mudou um pacote sem atualizar o arquivo. Ninguém é surpreendido por uma versão nova em uma sexta.

## Publicar com segurança

```ramos
Como o robô entra na nuvem?
Senha guardada nos segredos -> Funciona, e vaza um dia
OIDC: a nuvem confia no GitHub por alguns minutos -> Prefira este
```

Com OIDC, não há senha guardada. `azure/login` e `aws-actions/configure-aws-credentials` aceitam esse jeito, com `permissions: id-token: write`. E proteja a produção com um **environment** que pede a aprovação de uma pessoa.

> [!nao] Ações de terceiros
>
> Uma ação roda com acesso ao seu código. Para as que não são do GitHub, prenda no **código do commit** em vez da versão: uma etiqueta pode ser trocada por quem invadir aquele projeto.

> [!atencao] Esteira lenta ninguém respeita
>
> Mire em menos de dez minutos. Guarde os pacotes em cache, e separe os testes demorados para rodar só na `main`. Passou de vinte minutos, e as pessoas começam a juntar mudanças grandes para "aproveitar".

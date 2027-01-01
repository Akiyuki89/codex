> [!definicao]
>
> No **.NET**, o scanner não lê o código sozinho. Ele **entra no compilador**: o comando `begin` prepara o terreno, o seu `dotnet build` compila e analisa ao mesmo tempo, e o `end` junta tudo e envia.

> [!analogia] O termômetro no forno
>
> Para saber como o bolo assou, o termômetro entra **antes** de fechar o forno, fica **durante** e é lido **no fim**. Enfiar o termômetro no bolo pronto mede só a temperatura da mesa.

```animacao
termometro-no-forno-sonar
```

## Os três passos

```bash
dotnet tool install --global dotnet-sonarscanner

dotnet sonarscanner begin /k:"oficina-api" \
  /d:sonar.host.url="http://localhost:9000" \
  /d:sonar.token="$SONAR_TOKEN"

dotnet build --no-incremental

dotnet sonarscanner end /d:sonar.token="$SONAR_TOKEN"
```

**O que cada um faz**

```fluxo
begin baixa as regras do seu perfil e avisa o compilador
build compila, e as regras rodam junto
end recolhe os resultados e manda para o servidor
```

`--no-incremental` obriga a compilar **tudo**. Se o build pular um projeto porque nada mudou, a análise pula junto, e ele some do painel.

## O arquivo que não vale aqui

Quem vem de outra linguagem cria o `sonar-project.properties`. No .NET ele **atrapalha**: o scanner para e avisa. Toda opção vai no `begin`, com `/d:`.

| Em outras linguagens | No .NET |
| --- | --- |
| `sonar.projectKey=x` | `/k:"x"` |
| `sonar.exclusions=**/Migrations/**` | `/d:sonar.exclusions="**/Migrations/**"` |
| `sonar.sources=src` | Não existe: vem dos `.csproj` |

## Com cobertura

```bash
dotnet sonarscanner begin /k:"oficina-api" \
  /d:sonar.token="$SONAR_TOKEN" \
  /d:sonar.cs.opencover.reportsPaths="**/coverage.opencover.xml"
dotnet build --no-incremental
dotnet test --no-build --collect:"XPlat Code Coverage;Format=opencover"
dotnet sonarscanner end /d:sonar.token="$SONAR_TOKEN"
```

O formato importa. O `XPlat Code Coverage` gera **Cobertura** se você não pedir outro, e é o erro mais comum de quem vê 0%.

## Um defeito típico

```csharp Pedido.cs
public async void Salvar(Pedido pedido)
{
    await _banco.GravarAsync(pedido);
}
```

`async void` não devolve nada que se possa esperar. Se a gravação falhar, ninguém consegue capturar o erro, e ele pode derrubar o programa. O certo é `async Task`.

```ramos
Nada apareceu no painel
O build rodou antes do begin -> Troque a ordem
O build disse "up to date" -> Use --no-incremental
Rodou em pastas diferentes -> Os três comandos precisam partir da mesma pasta
```

Este artigo segue a documentação da Sonar. Não havia .NET no laboratório, e os comandos não foram executados aqui.

> [!atencao] Termômetro antes de fechar
>
> begin, build, end. Quem começa pelo build mede a mesa, e não o bolo.

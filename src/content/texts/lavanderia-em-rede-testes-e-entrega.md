> [!definicao]
>
> O projeto só termina quando **outra pessoa** consegue mudá-lo sem medo e colocá-lo no ar sem você. Para isso servem os testes, a imagem e um roteiro.

> [!analogia] O alarme de incêndio
>
> Ninguém confia em um alarme que **nunca tocou**. Uma vez por ano, alguém acende uma fumacinha embaixo dele. Se ficar quieto, descobriu-se na terça à tarde, e não na noite do fogo.

```animacao
fumacinha-no-alarme-cs
```

## A API inteira, na memória

```csharp Testes/Casa.cs (parte)
protected override void ConfigureWebHost(IWebHostBuilder b) => b
    .UseSetting("ConnectionStrings:Rede", Banco)
    .UseSetting("Token:Chave", Convert.ToBase64String(RandomNumberGenerator.GetBytes(32)))
    .ConfigureTestServices(s =>
    {
        s.RemoveAll<IHostedService>();                       // o teste decide quando o mensageiro passa
        s.RemoveAll<IFila>().AddSingleton<IFila>(Fila);
    });
```

Tudo é de verdade, menos a fila. Cada rodada cria um banco com nome próprio, aplica as migrações e apaga no fim. Banco falso em memória não serviria: ele não tem `SKIP LOCKED`, nem transação disputada, que é **justo** o que queremos conferir.

## Duzentas pessoas

```csharp Testes/RedeTestes.cs (parte)
public async Task Duzentos_clientes_para_dez_maquinas()
{
    var respostas = await Task.WhenAll(Enumerable.Range(0, 200).Select(i => Reservar(casa.Como($"c{i}@x.com"), 10, "chave-unica")));

    Assert.Equal(10, respostas.Count(r => r.StatusCode == HttpStatusCode.Created));
    Assert.Equal(190, respostas.Count(r => r.StatusCode == HttpStatusCode.Conflict));
    // … e confere no banco: 10 ocupadas, 10 pedidos
}
```

```text dotnet test
Test run summary: Passed!
  total: 17
  failed: 0
  succeeded: 17
  skipped: 0
  duration: 2s 448ms
```

## Acender a fumacinha

Dezessete verdes podem querer dizer "tudo certo" ou "ninguém está olhando". Para saber, fizemos **seis estragos**, um por vez, e rodamos tudo:

```text na primeira vez
tirar a conferência de lotação    falhou: Duzentos_clientes_para_dez_maquinas
tirar o filtro por dono           falhou: O_pedido_dos_outros_nao_existe
aceitar o aviso repetido          falhou: A_rede_cai_no_meio_e_ninguem_recebe_dois_avisos
arredondar as duas partes         passou em tudo
esquecer de devolver a vaga       falhou: Cancelar_devolve_a_maquina
usar EF Core na aplicação         falhou: A_aplicacao_so_conhece_o_dominio
```

O quarto estrago **passou**. O teste do dinheiro conferia cem mil valores, e só com 6,5%, uma porcentagem em que o erro se esconde. Acrescentamos 10% e 33,3%:

```text depois de melhorar o teste
tirar a conferência de lotação    falhou: Duzentos_clientes_para_dez_maquinas
tirar o filtro por dono           falhou: O_pedido_dos_outros_nao_existe
aceitar o aviso repetido          falhou: A_rede_cai_no_meio_e_ninguem_recebe_dois_avisos
arredondar as duas partes         falhou: As_duas_partes_somam_o_total_em_cem_mil_valores
esquecer de devolver a vaga       falhou: Cancelar_devolve_a_maquina
usar EF Core na aplicação         falhou: A_aplicacao_so_conhece_o_dominio
```

Ferramentas como o [Stryker](/conceitos/cobertura-e-testes-de-mutacao-em-dotnet) fazem isso sozinhas, às centenas.

## A imagem que quase enganou

O caminho curto, sem Dockerfile, com a base Alpine:

```bash
dotnet publish Api -c Release -t:PublishContainer -p:ContainerBaseImage=mcr.microsoft.com/dotnet/aspnet:10.0-alpine
```

Compilou, gerou a imagem, e ao subir:

```text o registro do contêiner
System.TimeZoneNotFoundException: The time zone ID 'America/Sao_Paulo' was not found on the local computer.
```

A base Alpine vem **sem a lista de fusos horários**. Na máquina de quem programa, ela existe, e todos os testes passavam. A cura são duas linhas:

```dockerfile Dockerfile
FROM mcr.microsoft.com/dotnet/aspnet:10.0-alpine
RUN apk add --no-cache tzdata icu-libs
ENV DOTNET_SYSTEM_GLOBALIZATION_INVARIANT=false
WORKDIR /app
COPY pub .
USER $APP_UID
ENTRYPOINT ["dotnet", "Api.dll"]
```

E o pacote `pub` é o resultado de:

```bash
dotnet publish Api -c Release -r linux-musl-x64 --no-self-contained -p:PublishReadyToRun=true -o pub
```

Agora, com 256 MB de limite, disco somente leitura e um usuário sem poderes:

```text o mesmo teste, na imagem nova
saúde: Healthy
vagas: [{"unidade":1,"nome":"Centro","horarios":[{"hora":8,"livres":2},{"hora":9,"livres":2},{"hora":10,"livres":1},{"hora":11,"livres":2
memória: 50.01MiB / 256MiB
usuário: 1654
saiu com 0
```

"Saiu com 0" quer dizer que ela terminou o que fazia antes de desligar.

## Menos bagagem

A pasta publicada tinha 75 MB. Dentro dela estava o **compilador do C#**, trazido pelo pacote que cria migrações. Uma palavra resolveu, `PrivateAssets="all"`, e ficou com 21 MB. Olhe a sua: `ls -S pub | head`.

## O roteiro da entrega

**Do commit ao ar**

```fluxo
Testes com banco real -> Imagem -> Sobe a imagem e pede /saude -> Migração -> Uma cópia nova -> As outras
```

As migrações rodam **antes**, por um comando, `dotnet Api.dll preparar`. Se três cópias tentassem migrar ao ligar, disputariam o mesmo banco. E toda migração precisa servir à versão **antiga** e à nova, que convivem por alguns minutos.

## Para continuar sozinho

1. Ligar [logs, métricas e rastros](/conceitos/rastreamento-com-opentelemetry-no-dotnet), com alarme na idade do recado mais velho.
2. Pagamento, com a [loja](/conceitos/projeto-loja-com-pagamento-e-estoque-em-csharp) como modelo.
3. Lista de espera: cancelou, o próximo é avisado. Os fatos já existem.
4. Uma [tela](/conceitos/signalr-no-aspnet) que mostra a vaga sumindo na hora.
5. Rodar na própria esteira os seis estragos.

> [!nao] O que você leva
>
> Regras que se defendem, um banco que decide, avisos que não se perdem, números medidos e testes que já tocaram. Troque lavanderia por clínica, cinema ou quadra de futebol: o desenho é o **mesmo**.

> [!atencao] Feito por partes
>
> Ninguém escreve isto de uma vez. A ordem que funcionou aqui: domínio com testes, reserva no banco, teste com 200 pessoas, API, outbox, avisador, medições e, por fim, a imagem.

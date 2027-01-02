> [!definicao]
>
> O **IIS** é o servidor web que vem no Windows Server. Muitas empresas já o têm, e ele hospeda ASP.NET Core bem. Um módulo, instalado pelo **Hosting Bundle**, faz a ponte: o IIS recebe a internet, liga a sua API e a acompanha.

> [!analogia] O prédio antigo com síndico
>
> O prédio já tem portaria, síndico e regras. O novo morador não traz porteiro próprio: entrega a **ficha** na portaria, e segue a casa. A ficha é o `web.config`. Se ela tem um erro, ninguém sobe, e o porteiro só diz "não pode", sem explicar.

```animacao
predio-com-sindico-cs
```

## O passo a passo

**Uma vez por servidor**

```fluxo
Ative o IIS -> Instale o Hosting Bundle do .NET 10 -> Reinicie o IIS com "net stop was /y" e "net start w3svc"
```

**Uma vez por site**

```fluxo
Crie a pasta -> Crie o pool, Sem código gerenciado -> Dê leitura da pasta ao pool -> Crie o site, com HTTPS -> Copie a pasta publicada
```

"Sem código gerenciado" assusta, e está certo: essa opção fala do **.NET Framework**, o antigo. O ASP.NET Core traz o próprio .NET.

## O web.config

O `dotnet publish` já o cria:

```xml web.config
<configuration>
  <system.webServer>
    <handlers>
      <add name="aspNetCore" path="*" verb="*" modules="AspNetCoreModuleV2" resourceType="Unspecified" />
    </handlers>
    <aspNetCore processPath="dotnet" arguments=".\Lavanderia.dll"
                stdoutLogEnabled="false" stdoutLogFile=".\logs\stdout"
                hostingModel="inprocess" />
  </system.webServer>
</configuration>
```

Com **`inprocess`**, a API roda **dentro** do processo do IIS: mais rápido, e é o padrão. Com `outofprocess`, ele liga o Kestrel ao lado e repassa os pedidos.

## Variáveis e segredos

No Gerenciador do IIS, em **Editor de Configuração**, ou no servidor:

```text terminal do Windows
appcmd set config "Lavanderia" /section:system.webServer/aspNetCore ^
  /+"environmentVariables.[name='Loja__LimiteDePecas',value='50']" /commit:apphost
```

O `/commit:apphost` guarda a variável **fora da pasta do site**, e a próxima publicação não a apaga.

## Trocar a versão

O Windows trava os arquivos em uso, e a cópia falha. Ponha um arquivo chamado **`app_offline.htm`** na pasta: o IIS desliga a API e mostra essa página. Copie a versão nova, apague o arquivo, e ela volta. Ferramentas como o Web Deploy fazem isso sozinhas.

## Os erros clássicos

| Erro | Quase sempre é |
| --- | --- |
| **500.19** | O `web.config` não foi entendido: falta o Hosting Bundle |
| **500.30** | A API **caiu ao ligar**: segredo que falta, banco fora do ar |
| **500.31** | O servidor não tem a versão certa do .NET |
| **502.5** | O mesmo que o 500.30, no modo `outofprocess` |
| **403.14** | A pasta está vazia, ou o site aponta para o lugar errado |
| **413** | Arquivo enviado grande demais: há um limite no IIS **e** um na API |

Para ver o motivo: **Visualizador de Eventos**, Logs do Windows, Aplicativo. Ou rode na pasta do site, à mão, `dotnet Lavanderia.dll`. O erro aparece na tela.

## Tarefas em segundo plano

O pool **dorme** depois de 20 minutos sem visitas, e leva junto as suas tarefas agendadas. Para evitar: no pool, **Modo de Início** em `AlwaysRunning` e tempo ocioso em zero; no site, **Pré-carregamento** ligado. Melhor ainda: faça um **serviço do Windows** à parte, com o pacote `Microsoft.Extensions.Hosting.WindowsServices`.

## Vale começar um projeto novo aqui?

Se a empresa já tem servidores Windows e quem cuide deles, sim. O login integrado com a rede da empresa funciona quase sem esforço. Começando do zero, um container Linux custa menos e roda em qualquer lugar.

> [!nao] Não testamos aqui
>
> Os exemplos desta página vêm da documentação da Microsoft. O ambiente em que os outros artigos rodam é Linux, e não tem IIS.

> [!atencao] Ative o registro por um minuto
>
> `stdoutLogEnabled="true"` mostra o que a API escreve ao ligar. Crie a pasta `logs` antes, e **desligue depois**: o arquivo cresce sem limite e enche o disco.

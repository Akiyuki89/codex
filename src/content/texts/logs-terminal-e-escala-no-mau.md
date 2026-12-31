> [!definicao]
>
> Depois que a API está no ar, você precisa de três coisas: **ver** o que acontece, **entrar** para investigar e **crescer** quando a visita aumenta.

> [!analogia] O posto de pedágio
>
> A **câmera** mostra a fila. O **supervisor** entra na cabine quando algo trava. E, no feriado, abrem **mais cabines**. Abrir cabine não resolve se todas dependem de um único troco.

```animacao
cabines-do-pedagio-mau
```

## Logs

No painel, abra a aplicação e a parte de logs. Para o Nest escrever em JSON:

```ts src/main.ts
import { ConsoleLogger } from '@nestjs/common';

const app = await NestFactory.create(AppModule, {
  logger: new ConsoleLogger({ json: true }),
});
```

Cada linha vira um objeto com nível, hora e mensagem, e a busca consegue filtrar por campo.

## Entrar no contêiner

```bash
mau ssh
mau ssh --cmd "ls dist"
```

Serve para olhar, e não para consertar. O que você mudar ali some na próxima versão.

## Relatório de acessos

```bash
mau access-logs -f acessos.json
```

## A rota de saúde

Informe no painel o caminho `/saude`. A plataforma pergunta de tempos em tempos; a cópia que não responde é trocada.

| Faça | Evite |
| --- | --- |
| Responder rápido, sem depender de outros | Consultar cinco serviços: um lento derruba todas as cópias |

## Mais cópias

Antes de aumentar para duas:

1. Os dados estão no banco? Lista em memória fica diferente em cada cópia.
2. A sessão do usuário está em token ou no Redis?
3. As tarefas com horário rodam em um lugar só?
4. `cópias × max` do pool cabe no limite do banco?

> [!sim] Primeiro meça, depois aumente
>
> Se a consulta demora dois segundos, dez cópias demoram dois segundos também.

> [!nao] Deixar log de depuração ligado em produção
>
> Guardar log na AWS custa por GB.

> [!atencao] Voltar versão
>
> Guarde qual commit está no ar (veja `GIT_HASH` em [o que o mau deploy faz](/conceitos/o-que-o-mau-deploy-faz)). O caminho que sempre funciona é publicar de novo o commit anterior.
